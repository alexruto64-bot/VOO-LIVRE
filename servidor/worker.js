// As salas do Voo Livre online na Cloudflare. Cada sala é um "Durable Object": um programinha só dela, que fica ligado enquanto há gente
// e desliga quando todos saem. A regra do jogo está em salas.js, a mesma que roda num computador com local.js. Como publicar: LEIA-ME.md.
import { DurableObject } from 'cloudflare:workers';
import { Sala, REGRAS, novoCodigo } from './salas.js';

// só o site do jogo usa as salas (e um computador, nos testes)
const SITES = ['https://alexruto64-bot.github.io'];
const doJogo = (origem) => SITES.includes(origem) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origem || '');
const LUGAR = { locationHint: 'sam' };     // América do Sul. Hoje a Cloudflare põe essas salas no leste dos Estados Unidos, o lugar mais perto que ela tem
const ABERTAS = 40;                        // no máximo isto de salas abertas ao mesmo tempo (no plano grátis, um pedido só pode consultar 50 salas)
const OCUPADA = 409;                       // resposta de uma sala que não pode receber: tenta outra
const UMA_HORA = 3600000;

// Recusa dizendo por quê: o navegador não deixa o jogo ler a resposta de uma conexão recusada, então ela é aceita, recebe o motivo e fecha.
function recusar(motivo) {
  const [cliente, ws] = Object.values(new WebSocketPair());
  ws.accept();
  ws.send(JSON.stringify({ t: 'erro', c: motivo }));
  ws.close(4000, motivo);
  return new Response(null, { status: 101, webSocket: cliente });
}

export default {
  async fetch(req, env) {
    const rota = new URL(req.url).pathname.split('/').filter(Boolean);
    if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('Salas do Voo Livre', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    if (!doJogo(req.headers.get('Origin'))) return new Response('Só o jogo entra aqui.', { status: 403 });
    const pedir = (codigo, como) => env.SALAS.get(env.SALAS.idFromName(codigo), LUGAR).fetch(new Request('https://sala/' + como + '/' + codigo, req));
    try {
      if (rota[0] === 'criar') {
        for (let k = 0; k < 6; k++) { const r = await pedir(novoCodigo(), 'criar'); if (r.status !== OCUPADA) return r; }
        return recusar('servidor');
      }
      if (rota[0] === 'aberta') {
        // /aberta/3: quem perdeu a conexão volta para a mesma, se ela ainda existe; senão, a primeira com lugar
        if (/^[1-9]\d?$/.test(rota[1] || '')) { const r = await pedir('aberta-' + rota[1], 'voltar'); if (r.status !== OCUPADA) return r; }
        for (let k = 1; k <= ABERTAS; k++) { const r = await pedir('aberta-' + k, 'aberta'); if (r.status !== OCUPADA) return r; }
        return recusar('cheia');
      }
      if (rota[0] === 'sala' && /^[A-Za-z]{4}$/.test(rota[1] || '')) return await pedir(rota[1].toUpperCase(), 'sala');
    } catch (e) {
      console.error(e);
      return recusar(/free tier|exceeded/i.test(String(e)) ? 'cota' : 'servidor');      // cota: acabou o que é grátis hoje (zera às 21h de Brasília)
    }
    return new Response('Não achei.', { status: 404 });
  },
};

export class SalaViva extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    Object.assign(this, { sala: null, antes: null, relogio: null, mudou: false, gravou: false, guardadoEm: 0 });
    // a sala que ficou desligada (ou caiu) volta como estava
    ctx.blockConcurrencyWhile(async () => { this.antes = await ctx.storage.get('sala') || null; this.gravou = !!this.antes; });
  }
  acordar(codigo) {
    if (!this.sala) {
      this.sala = new Sala(codigo, { aberta: codigo.startsWith('aberta-'), aoMudar: () => { this.mudou = true; } });
      this.sala.restaurar(this.antes);
      this.antes = null;
    }
    if (!this.relogio) this.sala.tique();  // o relógio estava parado: põe a sala em dia
    return this.sala;
  }
  async fetch(req) {
    const [como, codigo] = new URL(req.url).pathname.split('/').filter(Boolean), s = this.acordar(codigo);
    const ocupada = como === 'criar' ? s.emUso() || s.conexoes.size > 0 : como === 'aberta' ? s.lotada() : como === 'voltar' ? !s.emUso() || s.lotada() : false;
    if (ocupada) return new Response(null, { status: OCUPADA });
    const [cliente, ws] = Object.values(new WebSocketPair());
    ws.accept();
    this.ligar(ws, como !== 'sala');
    return new Response(null, { status: 101, webSocket: cliente });
  }
  ligar(ws, podeCriar) {
    const s = this.sala;
    const acabou = () => { if (s.conexoes.has(con)) s.fechou(con); };
    const con = {
      ws,
      enviar(d) { try { ws.send(d); } catch (e) { queueMicrotask(acabou); } },      // (depois: a sala pode estar no meio de um aviso a todos)
      fechar(cod, motivo) { try { ws.close(cod, motivo); } catch (e) { /* já estava fechada */ } },
    };
    try { ws.binaryType = 'arraybuffer'; } catch (e) { /* já é assim */ }
    ws.addEventListener('message', (e) => {
      try { s.recebeu(con, typeof e.data === 'string' ? e.data : new Uint8Array(e.data)); } catch (erro) { console.error('mensagem na sala ' + s.codigo + ':', erro); }
    });
    ws.addEventListener('close', () => { acabou(); con.fechar(1000, ''); });
    ws.addEventListener('error', acabou);
    s.abriu(con, podeCriar);
    if (!this.relogio) this.relogio = setInterval(() => this.tique(), 250);
  }
  // 4 vezes por segundo enquanto há alguém conectado
  tique() {
    const s = this.sala, agora = Date.now();
    try { s.tique(); } catch (e) { console.error('sala ' + s.codigo + ':', e); }
    if (s.estado === 'partida' && agora - this.guardadoEm > 5000) this.mudou = true;       // os pontos
    if (!s.conexoes.size) {
      // ninguém: para o relógio (parada, a sala não gasta nada) e, se ninguém voltar, ela é apagada
      clearInterval(this.relogio);
      this.relogio = null;
      if (s.criada) this.guardar((REGRAS.guardaVaga + REGRAS.salaVazia) * 1000);
      else if (this.gravou) this.apagar();
    } else if (this.mudou && s.criada && agora - this.guardadoEm > 2000) this.guardar(this.gravou ? 0 : UMA_HORA);      // (se o programa cair e ninguém voltar, o alarme de 1 hora limpa)
  }
  guardar(apagarEm) {
    const { ctx, sala: s } = this, erro = (e) => console.error('guardar ' + s.codigo + ':', e);
    this.mudou = false;
    this.gravou = true;
    this.guardadoEm = Date.now();
    // (allowUnconfirmed: as mensagens do jogo não esperam a gravação terminar)
    ctx.storage.put('sala', s.resumo(), { allowUnconfirmed: true }).catch(erro);
    if (apagarEm) ctx.storage.setAlarm(Date.now() + apagarEm, { allowUnconfirmed: true }).catch(erro);
  }
  apagar() {
    this.gravou = false;
    return this.ctx.storage.deleteAll().catch((e) => console.error('apagar:', e));
  }
  async alarm() {
    if (this.sala && this.sala.conexoes.size) { await this.ctx.storage.setAlarm(Date.now() + UMA_HORA); return; }
    this.sala = this.antes = null;
    await this.apagar();
  }
}
