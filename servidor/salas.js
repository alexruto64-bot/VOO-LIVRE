// As salas do Voo Livre online. Aqui fica só a regra: quem entra, a espera, a partida e os pontos. Quem roda por fora (local.js, neste
// computador, ou worker.js, na Cloudflare) entrega as mensagens e avisa quando uma conexão abre ou fecha. O mesmo programa serve nos dois.
//
// Como funciona: cada aparelho manda onde está o caça dele, mais ou menos 10 vezes por segundo, e o servidor repassa a todos da sala. Cada
// caça tem um aparelho dono, que decide a vida dele. Os caças do computador são movidos pelo aparelho de um dos jogadores (o "mestre");
// se ele sai, outro assume. Os pontos são somados aqui, para todos verem o mesmo placar.
//
// Quem abre a pausa continua movendo o próprio caça, que segue reto. Quem sai do jogo (outro aplicativo, a tela apagada) não consegue: o
// aparelho para tudo. Ele avisa ("fora", com ar: 1), e o caça continua no ar com o mestre ("auto") até a pessoa voltar ou ser derrubada.

export const PROTOCOLO = 3;                // muda quando a conversa entre o jogo e o servidor muda: quem está com outro número precisa atualizar
export const REGRAS = {
  maximo: 16,                              // pessoas por sala; deu isso, a sala aberta seguinte é outra
  esperaSozinho: 60,                       // s: na sala aberta, sem ninguém para jogar junto, a partida começa contra o computador
  esperaAberta: 10,                        // s: na sala aberta, a partir da segunda pessoa
  entrePartidas: 20,                       // s: na sala aberta, até a partida seguinte
  largada: 3,                              // s: do começo até o relógio andar (o tempo de todos carregarem)
  sumiu: 3,                                // s sem notícia durante a partida: o caça sai do ar até a pessoa voltar (quem avisa que saiu do jogo deixa o caça no ar: ver "auto")
  guardaVaga: 150,                         // s: quem perdeu a conexão ainda volta para o mesmo lugar, com os pontos
  donoFora: 45,                            // s: o dono da sala sumiu, outro passa a mandar
  salaVazia: 300,                          // s sem ninguém: a sala acaba
  salaParada: 900,                         // s na espera sem ninguém entrar, sair ou mudar nada: a sala fecha (uma sala esquecida gasta a cota grátis)
  semConversa: 50,                         // s sem nenhuma mensagem: a conexão morreu
  // na sala com código, quem a criou escolhe quantos caças do computador entram (pcs). Sem essa escolha (na sala aberta), valem estes:
  cacasTodos: 8,                           // todos contra todos: os caças do computador completam até isto
  equipe: 5,                               // juntos: a equipe das pessoas é completada até isto, contra pelo menos isto do outro lado
  inimigosMax: 8,                          // juntos: no máximo isto de caças do outro lado
  bonusSozinho: 30,                        // pontos a mais por derrubar um caça que ninguém mais acertou
  minutosAberta: 5,                        // min: a partida da sala aberta (a da sala por código dura o mesmo que a do mata-mata; quem diz é o aparelho do dono)
};
// de quanto em quanto tempo cada aparelho manda a posição (ms). Com mais gente na sala, um pouco menos vezes: economiza a cota grátis
export const ritmoDe = (n) => (n <= 4 ? 100 : n <= 8 ? 120 : n <= 12 ? 140 : 160);

export const TAM_ESTADO = 28;              // bytes de cada caça num pacote (ver "pacotes", no código do jogo)
const MODOS = ['todos', 'juntos'], CACAS = ['f16', 'f5', 'f4', 'viper', 'gripen', 'f18', 'f14', 'rafale', 'typhoon', 'f15', 'su35', 'f22', 'su57'], CENARIOS = ['floresta', 'cidade', 'acores', 'litoral'];
const CEUS = ['dia', 'amanhecer', 'entardecer', 'noite', 'nublado', 'neblina', 'tempestade'];
const ARMAS = ['tiro', 'guiado', 'foguete', 'trombada', 'chao', 'agua'];
const NOMES = ['Falcão', 'Tigre', 'Lobo', 'Raio', 'Cobra', 'Águia', 'Trovão', 'Fantasma', 'Vulcão', 'Tufão', 'Corisco', 'Gavião', 'Pantera', 'Sombra'];
// a sala aberta sorteia o lugar e o céu de cada partida (até a 12.1 era uma lista em ordem, que começava sempre pela floresta)
const CEUS_ABERTA = ['dia', 'amanhecer', 'entardecer', 'nublado'];      // (os que deixam enxergar bem de longe)
const BOT0 = 40, BOT1 = 249;               // os números dos caças do computador; os das pessoas vão de 1 a 16
const PACOTE_MAX = 4096, TEXTO_MAX = 6144;

// o código de uma sala: 4 letras, sem as que se confundem (I, L, O)
export const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
export const novoCodigo = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => LETRAS[b % LETRAS.length]).join('');

const numero = (x, a, b, senao) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : senao);
const umDe = (x, lista, senao) => (lista.includes(x) ? x : senao);
// só letras (com acento), números, espaço, ponto, hífen e sublinhado: o nome aparece na tela dos outros
export function limparNome(x) {
  const n = String(x == null ? '' : x).normalize('NFC').slice(0, 60).replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim();
  return [...n].slice(0, 12).join('').trim() || 'Piloto';
}
function limparConfig(c, antes) {
  c = c && typeof c === 'object' ? c : {};
  antes = antes || {};
  return {
    modo: umDe(c.modo, MODOS, antes.modo || 'todos'),
    cenario: umDe(c.cenario, CENARIOS, antes.cenario || 'floresta'),
    ceu: umDe(c.ceu, CEUS, antes.ceu || 'dia'),
    duracao: numero(c.duracao, 1, 30, antes.duracao || 5),
    pcs: Math.round(numero(c.pcs, -1, REGRAS.maximo - 1, antes.pcs === undefined || antes.pcs === null ? -1 : antes.pcs)),      // caças do computador que o dono escolheu (-1: sem escolha)
  };
}

const lerTexto = new TextDecoder(), porTexto = new TextEncoder();

export class Sala {
  // hora: devolve os milissegundos de agora; agendar: chama uma função depois de um tempo; aoMudar: algo que vale guardar mudou
  constructor(codigo, { aberta = false, hora = () => Date.now(), agendar = (f, ms) => setTimeout(f, ms), aoMudar = () => {}, sorte = Math.random } = {}) {
    Object.assign(this, { codigo, aberta, hora, agendar, aoMudar, sorte });
    this.conexoes = new Set();
    this.zerar();
  }
  zerar() {
    this.criada = false;
    this.cfg = limparConfig(null);
    this.gente = new Map();                // número -> pessoa
    this.bots = new Map();                 // número -> caça do computador
    this.dono = 0;
    this.estado = 'espera';                // espera | partida
    this.partida = 0;                      // quantas partidas a sala já teve
    this.sorteada = -1;                    // na sala aberta: para qual partida o lugar já foi sorteado
    this.inicio = this.fim = 0;
    this.comeca = 0;                       // quando a partida começa sozinha (0 = só quando o dono mandar)
    this.porque = '';                      // sozinho | junta | proxima
    this.acabouEm = 0;
    this.mestre = 0;
    this.equipes = [0, 0];
    this.proximoBot = BOT0;
    this.vaziaDesde = this.mudouEm = this.hora();
    this.paradaDesde = 0;                  // a partida para quando não há ninguém no ar
    this.fila = [];                        // pacotes à espera de serem repassados
    this.ultimoRepasse = 0;
    this.repasseMarcado = false;
    this.mudouPlacar = false;
    this.ultimoPlacar = 0;
  }

  // ---------- quem está na sala ----------
  ligados() { return [...this.gente.values()].filter((j) => j.con); }
  presentes() { return [...this.gente.values()].filter((j) => j.con && !j.fora); }
  // cheia: conta também quem acabou de conectar e ainda não disse o nome
  lotada() {
    let n = this.gente.size;
    for (const c of this.conexoes) if (!c.jogador) n++;
    return n >= REGRAS.maximo && ![...this.gente.values()].some((j) => !j.con);
  }
  emUso() { return this.criada && (this.gente.size > 0 || this.hora() - this.vaziaDesde < REGRAS.salaVazia * 1000); }

  abriu(con, podeCriar) {
    const agora = this.hora();
    Object.assign(con, { jogador: null, podeCriar: !!podeCriar, desde: agora, ultima: agora, saldo: 60, excesso: 0 });
    this.conexoes.add(con);
  }
  fechou(con) {
    if (!this.conexoes.delete(con)) return;
    const j = con.jogador;
    con.jogador = null;
    if (!j || j.con !== con) return;
    // a conexão caiu: o lugar fica guardado por um tempo
    j.con = null;
    j.caiuEm = this.hora();
    j.fora = true;
    this.mudou();
  }
  recebeu(con, dado) {
    if (!this.conexoes.has(con)) return;
    const agora = this.hora();
    // no máximo umas 40 mensagens por segundo de cada um
    con.saldo = Math.min(60, con.saldo + (agora - con.ultima) * 0.04) - 1;
    con.ultima = agora;
    if (con.saldo < 0) { con.saldo = 0; if (++con.excesso > 300) this.largar(con, 'excesso'); return; }
    if (typeof dado !== 'string') { if (dado.length <= PACOTE_MAX) this.pacote(con, dado, agora); return; }
    if (dado.length > TEXTO_MAX) return;
    let d = null;
    try { d = JSON.parse(dado); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    if (d.t === 'hora') { this.mandar(con, { t: 'hora', c: numero(d.c, 0, 1e15, 0), s: agora }); return; }
    if (d.t === 'entrar') { if (!con.jogador) this.entrar(con, d, agora); return; }
    const j = con.jogador;
    if (!j) return;
    if (d.t === 'sair') this.sair(j);
    else if (d.t === 'fora') { if (!j.fora) { Object.assign(j, { fora: true, foraEm: agora, auto: d.ar === 1 && this.estado === 'partida' && j.voou === this.partida && !!j.voo, caiu: false }); this.mudou(); } }
    else if (d.t === 'voltei') {
      if (Number.isInteger(d.k)) this.devolver(j, d.k, agora);
      if (j.fora) { Object.assign(j, { fora: false, auto: false, caiu: false, visto: agora }); this.mudou(); }
    }
    else if (d.t === 'caca') { j.caca = umDe(d.id, CACAS, j.caca); this.mudou(); }
    else if (d.t === 'nome') { j.nome = this.nomeLivre(d.nome, j); this.mudou(); }
    else if (d.t === 'cfg') { if (j.id === this.dono && !this.aberta && this.estado === 'espera') { this.cfg = limparConfig(d.cfg, this.cfg); this.mudou(); } }
    else if (d.t === 'comecar') { if (j.id === this.dono && !this.aberta && this.estado === 'espera' && this.temComQuem()) this.comecar(); }
  }
  mandar(con, d) { if (con) con.enviar(typeof d === 'string' || d instanceof Uint8Array ? d : JSON.stringify(d)); }
  aTodos(d) { const s = JSON.stringify(d); for (const j of this.ligados()) this.mandar(j.con, s); }
  // manda embora, dizendo por quê
  largar(con, motivo) {
    this.mandar(con, { t: 'erro', c: motivo });
    this.fechou(con);
    con.fechar(4000, motivo);
  }

  nomeLivre(nome, eu) {
    const n = limparNome(nome), usado = (x) => [...this.gente.values()].some((j) => j !== eu && j.nome.toLowerCase() === x.toLowerCase());
    if (!usado(n)) return n;
    for (let k = 2; ; k++) { const x = [...n].slice(0, 12 - String(k).length - 1).join('').trim() + ' ' + k; if (!usado(x)) return x; }
  }
  entrar(con, d, agora) {
    if (d.v !== PROTOCOLO) { this.largar(con, 'versao'); return; }
    if (typeof d.chave !== 'string' || !/^[\w-]{16,64}$/.test(d.chave)) { this.largar(con, 'pedido'); return; }
    if (this.criada && !this.emUso()) this.zerar();
    let j = [...this.gente.values()].find((x) => x.chave === d.chave);
    if (j) {
      // voltou: a conexão tinha caído, ou a página foi aberta de novo
      const velha = j.con;
      j.con = null;
      if (velha && velha !== con) { velha.jogador = null; this.largar(velha, 'outra'); }
      if (d.nome) j.nome = this.nomeLivre(d.nome, j);
    } else {
      if (!this.criada) {
        if (!con.podeCriar) { this.largar(con, 'nao-existe'); return; }
        this.criada = true;
        this.cfg = this.aberta ? this.proximaAberta() : limparConfig(d.cfg);
      }
      if (this.gente.size >= REGRAS.maximo) {
        // cheia: quem perdeu a conexão há mais tempo dá o lugar
        const caidos = [...this.gente.values()].filter((x) => !x.con).sort((a, b) => a.caiuEm - b.caiuEm);
        if (!caidos.length) { this.largar(con, 'cheia'); return; }
        this.tirar(caidos[0]);
      }
      let id = 1;
      while (this.gente.has(id)) id++;
      j = { id, chave: d.chave, nome: this.nomeLivre(d.nome), pontos: 0, abates: 0, mortes: 0, time: 0, vaga: 0, pessoa: true, entrou: agora };
      this.gente.set(id, j);
      if (this.estado === 'partida') this.lugar(j);
    }
    // (quem deixou o caça no ar e perdeu a conexão continua assim até dizer que voltou)
    Object.assign(j, { con, fora: !!j.auto || !!j.caiu, caiuEm: 0, foraEm: 0, visto: agora + (this.estado === 'partida' ? 12000 : 0), caca: umDe(d.caca, CACAS, j.caca || 'f16') });
    con.jogador = j;
    this.mandar(con, { t: 'oi', eu: j.id, codigo: this.codigo, aberta: this.aberta, s: agora });
    if (this.estado === 'partida') { this.arrumarBots(); this.mandarPartida(j); }
    this.mudou();
  }
  tirar(j) {
    this.gente.delete(j.id);
    if (j.con) { j.con.jogador = null; j.con = null; }
  }
  sair(j) {
    const con = j.con;
    this.tirar(j);
    this.mudou();
    if (con) { this.conexoes.delete(con); con.fechar(1000, 'saiu'); }
  }

  // a pessoa voltou ao jogo: onde está o caça dela, se outro aparelho o levava, ou se ele foi derrubado enquanto isso
  devolver(j, k, agora) {
    const r = { t: 'voo', k, ar: 0, caiu: j.caiu ? 1 : 0 };
    if (j.auto && j.voo) {
      const d = new DataView(j.voo.buffer, j.voo.byteOffset);
      Object.assign(r, {
        ar: 1, ha: agora - j.vooEm, vida: d.getUint8(2) / 2, vel: d.getUint16(26, true) / 20,
        pos: [6, 10, 14].map((i) => d.getFloat32(i, true)), quat: [18, 20, 22, 24].map((i) => d.getInt16(i, true) / 32767),
      });
    }
    this.mandar(j.con, r);
  }

  // ---------- a espera ----------
  // alguém entrou, saiu ou mudou algo: refaz o dono, o mestre, os caças do computador e a contagem, e avisa todos
  mudou() {
    const agora = this.hora(), aqui = this.presentes();
    if (this.aberta && !this.gente.size) this.zerar();               // a sala aberta que esvaziou começa do zero
    this.mudouEm = agora;
    if (!this.gente.size) { if (!this.vaziaDesde) this.vaziaDesde = agora; } else this.vaziaDesde = 0;
    if (this.aberta) this.dono = 0;
    else if (!this.gente.has(this.dono)) this.dono = (aqui[0] || [...this.gente.values()][0] || { id: 0 }).id;
    if (this.estado === 'espera') this.contar(agora);
    else {
      this.arrumarBots();
      this.escolherMestre();
      // ninguém no ar: o relógio espera
      if (!aqui.length) { if (!this.paradaDesde) this.paradaDesde = agora; }
      else if (this.paradaDesde) { this.fim += agora - this.paradaDesde; this.paradaDesde = 0; }
      this.mandarPilotos();
    }
    this.mandarSala();
    this.aoMudar();
  }
  // na sala com código não há contagem: a partida começa quando o dono mandar
  contar(agora) {
    const n = this.aberta ? this.presentes().length : 0;
    const marcar = (porque, s, base = agora) => { if (this.porque !== porque) { this.porque = porque; this.comeca = base + s * 1000; } };
    if (!n) { this.porque = ''; this.comeca = 0; }
    else if (this.partida) marcar('proxima', REGRAS.entrePartidas, Math.max(this.acabouEm, agora - REGRAS.entrePartidas * 500));
    else if (n > 1) marcar('junta', REGRAS.esperaAberta);
    else if (this.gente.size === 1) marcar('sozinho', REGRAS.esperaSozinho);
    else { this.porque = ''; this.comeca = 0; }
  }
  // quantos caças do computador entram agora: os que o dono escolheu, até completar 16 com as pessoas. Juntos, pelo menos 1, para ter contra quem
  quantosPcs() {
    const cabem = REGRAS.maximo - this.gente.size;
    return this.cfg.modo === 'todos' ? Math.min(this.cfg.pcs, cabem) : Math.max(1, Math.min(this.cfg.pcs, cabem));
  }
  temComQuem() { return this.gente.size > 1 || this.cfg.pcs < 0 || this.quantosPcs() > 0; }
  // a próxima partida da sala aberta: um lugar sorteado, que nunca é o da anterior. O sorteio de cada partida é um só: o que a sala mostrou na
  // espera (e os celulares já foram carregando) é o que vale
  proximaAberta() {
    if (this.sorteada === this.partida) return this.cfg;
    const antes = this.sorteada < 0 ? null : this.cfg.cenario, l = CENARIOS.filter((c) => c !== antes);
    const sorteia = (x) => x[Math.floor(this.sorte() * x.length)];
    this.sorteada = this.partida;
    return limparConfig({ modo: 'todos', cenario: sorteia(l), ceu: sorteia(CEUS_ABERTA), duracao: REGRAS.minutosAberta });
  }
  mandarSala() {
    const s = {
      t: 'sala', codigo: this.codigo, aberta: this.aberta, dono: this.dono, estado: this.estado, partida: this.partida, s: this.hora(),
      comeca: this.comeca, porque: this.porque, cfg: { modo: this.cfg.modo, cenario: this.cfg.cenario, ceu: this.cfg.ceu, duracao: this.cfg.duracao, pcs: this.cfg.pcs },
      gente: [...this.gente.values()].map((j) => ({ id: j.id, nome: j.nome, caca: j.caca, fora: !j.con || j.fora ? 1 : 0 })),
    };
    this.aTodos(s);
  }

  // ---------- a partida ----------
  comecar() {
    const agora = this.hora();
    // quem perdeu a conexão e não voltou não entra na partida nova
    for (const j of [...this.gente.values()]) if (!j.con && agora - j.caiuEm > 20000) this.tirar(j);
    if (!this.gente.size) return;
    if (this.aberta) this.cfg = this.proximaAberta();
    this.estado = 'partida';
    this.partida++;
    this.porque = '';
    this.comeca = 0;
    this.inicio = agora + REGRAS.largada * 1000;
    this.fim = this.inicio + this.cfg.duracao * 60000;
    this.paradaDesde = 0;
    this.equipes = [0, 0];
    this.bots.clear();
    this.fila.length = 0;
    this.mestre = 0;
    for (const j of this.gente.values()) { Object.assign(j, { pontos: 0, abates: 0, mortes: 0, vaga: -1, visto: agora + 12000, auto: false, caiu: false, voo: null }); }      // (12 s a mais para carregar)
    for (const j of this.gente.values()) this.lugar(j);
    this.arrumarBots();
    this.escolherMestre();
    for (const j of this.ligados()) this.mandarPartida(j);
    this.mudou();
  }
  // a equipe e o lugar de onde sai: a menor vaga livre da equipe dele
  lugar(p, time) {
    p.time = this.cfg.modo === 'todos' ? p.id : time || 0;
    const usadas = new Set();
    for (const o of [...this.gente.values(), ...this.bots.values()]) if (o !== p && (this.cfg.modo === 'todos' || o.time === p.time)) usadas.add(o.vaga);
    p.vaga = 0;
    while (usadas.has(p.vaga)) p.vaga++;
  }
  // os caças do computador: os que o dono escolheu (juntos, todos do outro lado) ou, na sala aberta, os que completam a partida
  arrumarBots() {
    const n = this.gente.size, porTime = (t) => [...this.bots.values()].filter((b) => this.cfg.modo === 'todos' || b.time === t);
    const acertar = (time, quantos) => {
      const tem = porTime(time);
      while (tem.length > quantos) this.bots.delete(tem.pop().id);
      while (tem.length < quantos) {
        while (this.bots.has(this.proximoBot)) this.proximoBot = this.proximoBot >= BOT1 ? BOT0 : this.proximoBot + 1;
        const usados = new Set([...this.bots.values(), ...this.gente.values()].map((x) => x.nome)), livres = NOMES.filter((x) => !usados.has(x));
        const b = { id: this.proximoBot, nome: livres[Math.floor(this.sorte() * livres.length)] || 'Piloto ' + this.proximoBot, pontos: 0, abates: 0, mortes: 0, time, vaga: -1, pessoa: false, caca: CACAS[Math.floor(this.sorte() * CACAS.length)] };
        this.proximoBot = this.proximoBot >= BOT1 ? BOT0 : this.proximoBot + 1;
        this.lugar(b, time);
        this.bots.set(b.id, b);
        tem.push(b);
      }
    };
    if (this.cfg.pcs >= 0) {
      acertar(0, this.cfg.modo === 'todos' ? this.quantosPcs() : 0);
      if (this.cfg.modo !== 'todos') acertar(1, this.quantosPcs());
    } else if (this.cfg.modo === 'todos') acertar(0, Math.max(0, REGRAS.cacasTodos - n));
    else {
      acertar(0, Math.max(0, REGRAS.equipe - n));
      acertar(1, Math.max(REGRAS.equipe, Math.min(REGRAS.inimigosMax, n)));
    }
  }
  // o aparelho que move os caças do computador: fica o mesmo enquanto puder; senão, quem está há mais tempo na sala, entre os que já
  // estão voando (quem ainda carrega o cenário não serve)
  escolherMestre() {
    const aqui = this.presentes().filter((j) => j.voou === this.partida);
    if (aqui.some((j) => j.id === this.mestre)) return;
    this.mestre = aqui.length ? aqui.reduce((a, b) => (b.entrou < a.entrou ? b : a)).id : 0;
  }
  listaPilotos() {
    // (o último: 0, está jogando; 1, fora do ar; 2, a pessoa saiu do jogo e o caça continua no ar, com o mestre)
    const linha = (p) => [p.id, p.nome, p.time, p.vaga, p.pessoa ? 1 : 0, p.caca, Math.round(p.pontos), p.abates, p.mortes, p.pessoa && (!p.con || p.fora) ? (p.auto ? 2 : 1) : 0];
    return [...this.gente.values()].map(linha).concat([...this.bots.values()].map(linha));
  }
  mandarPartida(j) {
    this.mandar(j.con, { t: 'partida', n: this.partida, eu: j.id, modo: this.cfg.modo, cenario: this.cfg.cenario, ceu: this.cfg.ceu, duracao: this.cfg.duracao,
      s: this.hora(), inicio: this.inicio, fim: this.fim, mestre: this.mestre, ritmo: ritmoDe(this.gente.size), pilotos: this.listaPilotos(), equipes: this.equipes.map(Math.round) });
  }
  mandarPilotos() {
    this.repassar();                                               // (pelo mesmo motivo do placar)
    this.mudouPlacar = false;
    this.ultimoPlacar = this.hora();
    this.aTodos({ t: 'pilotos', n: this.partida, s: this.hora(), fim: this.fim, mestre: this.mestre, ritmo: ritmoDe(this.gente.size), pilotos: this.listaPilotos(), equipes: this.equipes.map(Math.round) });
  }
  terminar() {
    const agora = this.hora();
    this.repassar();
    this.aTodos({ t: 'fim', n: this.partida, modo: this.cfg.modo, s: agora, pilotos: this.listaPilotos(), equipes: this.equipes.map(Math.round) });
    this.estado = 'espera';
    this.acabouEm = agora;
    this.bots.clear();
    this.mestre = 0;
    this.paradaDesde = 0;
    for (const j of this.gente.values()) Object.assign(j, { auto: false, caiu: false, voo: null });
    if (this.aberta) this.cfg = this.proximaAberta();
    this.mudou();
  }

  // ---------- pacotes ----------
  // Do aparelho: 1, quantos caças, a hora (2 bytes), 28 bytes por caça e, no fim, os acontecimentos (texto JSON; pode não ter).
  // Para os aparelhos: 2 e, para cada pacote, de quem é, o tamanho (2 bytes) e o pacote sem o primeiro byte.
  pacote(con, dado, agora) {
    const j = con.jogador;
    if (!j || this.estado !== 'partida' || dado.length < 4 || dado[0] !== 1) return;
    const n = dado[1], corte = 4 + n * TAM_ESTADO;
    if (n > 24 || dado.length < corte) return;
    const dele = (id) => id === j.id || (j.id === this.mestre && (this.bots.has(id) || !!(this.gente.get(id) || {}).auto));
    // só passam os caças que são dele agora: um mestre antigo, que ainda não soube da troca, manda também os que já mudaram de mãos
    let mostra = false;
    const passam = [];
    for (let i = 4; i < corte; i += TAM_ESTADO) {
      const id = dado[i], p = this.gente.get(id);
      if (!dele(id)) continue;
      passam.push(i);
      if (id === j.id) mostra = true;
      if (p) { p.voo = dado.slice(i, i + TAM_ESTADO); p.vooEm = agora; }
    }
    if (mostra || agora > j.visto) j.visto = agora;
    if (mostra && (j.fora || j.voou !== this.partida || !this.mestre)) { Object.assign(j, { fora: false, auto: false, caiu: false, voou: this.partida }); this.mudou(); }
    const fica = 4 + passam.length * TAM_ESTADO;
    let sai = dado.slice(0, fica);
    sai[1] = passam.length;
    if (passam.length < n) passam.forEach((i, k) => sai.set(dado.subarray(i, i + TAM_ESTADO), 4 + k * TAM_ESTADO));
    if (dado.length > corte) {
      let lista = null;
      try { lista = JSON.parse(lerTexto.decode(dado.subarray(corte))); } catch (e) { /* veio quebrado: fica sem os acontecimentos */ }
      const bons = Array.isArray(lista) ? lista.slice(0, 60).map((e) => this.acontecimento(e, dele)).filter(Boolean) : [];
      const texto = bons.length ? porTexto.encode(JSON.stringify(bons)) : new Uint8Array(0);
      const tudo = new Uint8Array(fica + texto.length);
      tudo.set(sai);
      tudo.set(texto, fica);
      sai = tudo;
    }
    if (sai.length <= 4) return;                                  // só para dizer que está aqui
    this.fila.push([j.id, sai]);
    const falta = 45 - (agora - this.ultimoRepasse);
    if (falta <= 0) this.repassar();
    else if (!this.repasseMarcado) { this.repasseMarcado = true; this.agendar(() => { this.repasseMarcado = false; this.repassar(); }, falta); }
  }
  repassar() {
    this.ultimoRepasse = this.hora();
    if (!this.fila.length) return;
    let tam = 1;
    for (const [, p] of this.fila) tam += 2 + p.length;
    const b = new Uint8Array(tam);
    b[0] = 2;
    let i = 1;
    for (const [id, p] of this.fila) {
      const l = p.length - 1;
      b[i++] = id;
      b[i++] = l & 255;
      b[i++] = l >> 8;
      b.set(p.subarray(1), i);
      i += l;
    }
    const deQuem = new Set(this.fila.map(([id]) => id));
    this.fila.length = 0;
    // (quem só receberia o que ele mesmo mandou não precisa)
    for (const j of this.ligados()) if (deQuem.size > 1 || !deQuem.has(j.id)) this.mandar(j.con, b);
  }
  piloto(id) { return this.gente.get(id) || this.bots.get(id); }
  // confere um acontecimento e soma os pontos. Devolve o que vai para os outros, ou null se não vale
  acontecimento(e, dele) {
    if (!Array.isArray(e)) return null;
    const [t, a, b, c, d] = e;
    if (t === 'd') {                       // tiro ou foguete acertou alguém de outro aparelho: atacante, alvo, quanto e arma
      const q = numero(c, 0, 400, 0);
      return dele(a) && this.piloto(b) && q > 0 && ARMAS.includes(d) ? ['d', a, b, Math.round(q * 100) / 100, d] : null;
    }
    if (t === 'l') {                       // levou dano: alvo, de quem e quanto saiu da vida dele. 1% de vida = 1 ponto
      const q = numero(c, 0, 100, 0);
      if (!dele(a) || q <= 0) return null;
      this.somar(b, q);
      return ['l', a, b, Math.round(q * 100) / 100];
    }
    if (t === 'c') {                       // caiu: alvo, quem derrubou (0 = ninguém), com que arma e se foi sozinho
      const p = this.piloto(a), quem = this.piloto(b);
      if (!dele(a) || !p || !ARMAS.includes(c)) return null;
      p.mortes++;
      if (p.auto) { p.auto = false; p.caiu = true; }      // derrubaram quem tinha saído do jogo: ele fica sabendo quando voltar
      if (quem && quem !== p) { quem.abates++; if (d) this.somar(b, REGRAS.bonusSozinho); }
      this.mudouPlacar = true;
      return ['c', a, quem ? b : 0, c, d ? 1 : 0];
    }
    if (t === 'm') {                       // lançou: número do míssil, de quem, guiado ou não, em quem, lugar, giro e velocidade
      const r = e.slice(5, 13).map((x) => numero(x, -1e6, 1e6, null));
      return Number.isInteger(a) && dele(b) && r.length === 8 && !r.includes(null) ? ['m', a, b, c ? 1 : 0, numero(d, 0, 255, 0), ...r] : null;
    }
    if (t === 'x') return Number.isInteger(a) ? ['x', a, numero(b, 0, 255, 0)] : null;      // o míssil estourou (em quem)
    if (t === 'p') return Number.isInteger(a) ? ['p', a, numero(b, 0, 255, 0)] : null;      // o míssil perdeu o alvo (e foi atrás dos flares de quem)
    if (t === 'f') return dele(a) ? ['f', a] : null;                                        // soltou flares
    return null;
  }
  somar(id, pontos) {
    const p = this.piloto(id);
    if (!p) return;
    p.pontos += pontos;
    if (this.cfg.modo === 'juntos') this.equipes[p.time ? 1 : 0] += pontos;
    this.mudouPlacar = true;
  }

  // ---------- o relógio da sala: chamado umas 4 vezes por segundo ----------
  tique() {
    const agora = this.hora();
    let mexeu = false;
    for (const c of [...this.conexoes]) {
      if (!c.jogador ? agora - c.desde > 8000 : agora - c.ultima > REGRAS.semConversa * 1000) { this.fechou(c); c.fechar(4002, 'sem conversa'); }
    }
    for (const j of [...this.gente.values()]) {
      if (!j.con) { if (agora - j.caiuEm > REGRAS.guardaVaga * 1000) { this.tirar(j); mexeu = true; } }
      else if (this.estado === 'partida' && !j.fora && agora - j.visto > REGRAS.sumiu * 1000) { j.fora = true; j.foraEm = agora; mexeu = true; }
    }
    // o dono sumiu e há mais gente: outro passa a mandar
    const dono = this.gente.get(this.dono);
    if (dono && (dono.fora || !dono.con) && agora - (dono.con ? dono.foraEm : dono.caiuEm) > REGRAS.donoFora * 1000) {
      const outro = this.presentes()[0];
      if (outro) { this.dono = outro.id; mexeu = true; }
    }
    if (this.estado === 'espera') {
      if (this.comeca && agora >= this.comeca) { this.comecar(); return; }
      if (!this.comeca && agora - this.mudouEm > REGRAS.salaParada * 1000 && this.ligados().length) {
        for (const j of this.ligados()) { const con = j.con; this.tirar(j); this.largar(con, 'parada'); }
        this.mudou();
        return;
      }
    } else if (!this.paradaDesde && agora >= this.fim) { this.terminar(); return; }
    if (mexeu) this.mudou();
    else if (this.estado === 'partida' && this.mudouPlacar && agora - this.ultimoPlacar > 950) {
      this.mudouPlacar = false;
      this.ultimoPlacar = agora;
      this.repassar();                                             // (as notícias antes da conta: senão o aparelho soma de novo o que já veio somado)
      this.aTodos({ t: 'placar', p: [...this.gente.values(), ...this.bots.values()].map((p) => [p.id, Math.round(p.pontos), p.abates, p.mortes]), equipes: this.equipes.map(Math.round), fim: this.fim });
    }
  }

  // ---------- guardar e trazer de volta (a Cloudflare pode desligar a sala quando ninguém está conectado) ----------
  resumo() {
    const p = (x) => ({ id: x.id, nome: x.nome, caca: x.caca, pontos: x.pontos, abates: x.abates, mortes: x.mortes, time: x.time, vaga: x.vaga, pessoa: x.pessoa });
    return {
      criada: this.criada, cfg: this.cfg, dono: this.dono, estado: this.estado, partida: this.partida, sorteada: this.sorteada, inicio: this.inicio, fim: this.fim, acabouEm: this.acabouEm, equipes: this.equipes, proximoBot: this.proximoBot,
      vaziaDesde: this.vaziaDesde, gente: [...this.gente.values()].map((j) => ({ ...p(j), chave: j.chave, entrou: j.entrou, caiuEm: j.con ? 0 : j.caiuEm })), bots: [...this.bots.values()].map(p), em: this.hora(),
    };
  }
  restaurar(r) {
    if (!r || !r.criada) return;
    const agora = this.hora();
    Object.assign(this, { criada: true, cfg: limparConfig(r.cfg), dono: r.dono, estado: r.estado, partida: r.partida, sorteada: Number.isInteger(r.sorteada) ? r.sorteada : -1, inicio: r.inicio, fim: r.fim, acabouEm: r.acabouEm, equipes: r.equipes, proximoBot: r.proximoBot, vaziaDesde: r.vaziaDesde });
    for (const j of r.gente) this.gente.set(j.id, { ...j, con: null, fora: true, caiuEm: j.caiuEm || r.em, foraEm: r.em, visto: agora });
    for (const b of r.bots) this.bots.set(b.id, b);
    if (this.estado === 'partida') this.paradaDesde = r.em;      // o tempo que ficou desligada não conta
    if (!this.emUso()) this.zerar();
  }
}
