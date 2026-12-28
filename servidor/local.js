// O servidor das salas rodando neste computador (ou em qualquer servidor com Node 22 ou mais novo), sem instalar nada.
// Uso: node local.js [porta] [pasta do jogo] [atraso em ms] [treme em ms]
//   pasta do jogo: serve também os arquivos do jogo, para testar tudo no mesmo endereço ("-" = só as salas)
//   atraso e treme: imitam a distância até um servidor longe (o atraso é o de ida; na volta é igual)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Sala, novoCodigo } from './salas.js';

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json',
};

// o caminho pedido ("" se o endereço veio torto)
const caminhoDe = (req) => { try { return decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { return ''; } };

// Os arquivos do jogo, para testar tudo no mesmo endereço. "trocas" põe outros arquivos no lugar de alguns.
export function servirArquivos(req, res, pasta, trocas = {}) {
  let rel = caminhoDe(req);
  if (!rel || rel.includes('\0')) { res.writeHead(400); res.end(); return; }
  if (rel.endsWith('/')) rel += 'index.html';
  const arq = trocas[rel] || path.join(pasta, rel);
  if (!trocas[rel] && !path.resolve(arq).startsWith(path.resolve(pasta) + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.stat(arq, (erro, st) => {
    if (erro || !st.isFile()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-store' });
    fs.createReadStream(arq).on('error', () => res.destroy()).pipe(res);
  });
}

// Uma conexão WebSocket (RFC 6455), só com o que vem no Node. Cada mensagem vai para "chegou" (texto ou Uint8Array) e o fim, para "acabou".
// Quem some bem na hora de entrar dá um erro na conexão, e sem ninguém ouvindo esse erro o Node derruba o servidor inteiro.
export const ouvirErro = (sock) => { sock.on('error', () => {}); };
export const recusar = (sock, cod) => { ouvirErro(sock); sock.end('HTTP/1.1 ' + cod + '\r\nConnection: close\r\n\r\n'); };
export function aceitar(req, sock, { chegou, acabou, atraso = 0, treme = 0, conta = { recebidas: 0, enviadas: 0, bytesRecebidos: 0, bytesEnviados: 0 } }) {
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '
    + crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  sock.setNoDelay(true);
  let aberto = true, fim = false;
  // imita a distância: tudo chega depois de um tempo, sempre na mesma ordem (cada relógio solta o primeiro da fila)
  const estrada = () => {
    const fila = [];
    let ate = 0;
    return (f) => {
      if (!atraso && !treme) { f(); return; }
      const agora = performance.now();
      ate = Math.max(ate, agora + atraso + Math.random() * treme);
      fila.push(f);
      setTimeout(() => fila.shift()(), ate - agora);
    };
  };
  const vem = estrada(), vai = estrada();
  const quadro = (op, corpo) => {
    const n = corpo.length, cab = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : null;
    if (cab && aberto && !sock.destroyed) sock.write(Buffer.concat([cab, corpo]));
  };
  let resto = Buffer.alloc(0), partes = [], tipo = 0;
  sock.on('data', (d) => {
    resto = resto.length ? Buffer.concat([resto, d]) : d;
    while (resto.length >= 2) {
      const op = resto[0] & 15, final = resto[0] & 128, masc = resto[1] & 128;
      let n = resto[1] & 127, i = 2;
      if (n === 126) { if (resto.length < 4) return; n = resto.readUInt16BE(2); i = 4; }
      else if (n === 127) { sock.destroy(); return; }              // grande demais: ninguém do jogo manda isso
      if (!masc || n > 20000) { sock.destroy(); return; }
      if (resto.length < i + 4 + n) return;
      const m = resto.subarray(i, i + 4), corpo = Buffer.allocUnsafe(n);
      i += 4;
      for (let k = 0; k < n; k++) corpo[k] = resto[i + k] ^ m[k & 3];
      resto = resto.subarray(i + n);
      if (op === 8) { quadro(8, corpo.subarray(0, 2)); sock.end(); return; }
      if (op === 9) { quadro(10, corpo); continue; }
      if (op === 10) continue;
      if (op) { tipo = op; partes = []; }
      partes.push(corpo);
      if (!final) { if (partes.length > 50) sock.destroy(); continue; }
      const tudo = partes.length > 1 ? Buffer.concat(partes) : corpo, dado = tipo === 1 ? tudo.toString() : new Uint8Array(tudo.buffer, tudo.byteOffset, tudo.length);
      partes = [];
      conta.recebidas++;
      conta.bytesRecebidos += tudo.length;
      vem(() => chegou(dado));
    }
  });
  const terminou = () => { if (fim) return; fim = true; aberto = false; vem(acabou); };
  sock.on('close', terminou);
  sock.on('error', terminou);
  return {
    enviar(d) {
      const texto = typeof d === 'string', corpo = texto ? Buffer.from(d) : Buffer.from(d.buffer, d.byteOffset, d.byteLength);
      conta.enviadas++;
      conta.bytesEnviados += corpo.length;
      vai(() => quadro(texto ? 1 : 2, corpo));
    },
    fechar(cod, motivo) {
      const corpo = Buffer.concat([Buffer.from([cod >> 8, cod & 255]), Buffer.from(String(motivo || ''))]);
      vai(() => { quadro(8, corpo); aberto = false; sock.end(); });
    },
    derrubar() { sock.destroy(); },                                // (para os testes: a conexão some de repente)
  };
}

export function criarServidor({ pasta = null, trocas = {}, atraso = 0, treme = 0 } = {}) {
  const salas = new Map();
  const conta = { recebidas: 0, enviadas: 0, bytesRecebidos: 0, bytesEnviados: 0 };
  function sala(codigo, aberta) {
    let s = salas.get(codigo);
    if (!s) salas.set(codigo, s = new Sala(codigo, { aberta }));
    return s;
  }
  const relogio = setInterval(() => {
    for (const [k, s] of salas) {
      try { s.tique(); } catch (e) { console.error('sala ' + k + ':', e); }
      if (!s.conexoes.size && !s.emUso()) salas.delete(k);
    }
  }, 250);

  const servidor = http.createServer((req, res) => {
    if (caminhoDe(req) === '/salas') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify([...salas.values()].map((s) => ({ codigo: s.codigo, gente: s.gente.size, bots: s.bots.size, estado: s.estado })))); return; }
    if (!pasta) { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Salas do Voo Livre'); return; }
    servirArquivos(req, res, pasta, trocas);
  });
  servidor.on('upgrade', (req, sock) => {
    const rota = caminhoDe(req).split('/').filter(Boolean);
    if (!req.headers['sec-websocket-key']) { recusar(sock, '400 Bad Request'); return; }
    let s = null, cria = false;
    if (rota[0] === 'criar') { cria = true; for (let k = 0; k < 20 && !s; k++) { const c = novoCodigo(); if (!salas.has(c) || !salas.get(c).emUso()) s = sala(c, false); } }
    else if (rota[0] === 'aberta') {
      // /aberta/3: quem perdeu a conexão volta para a mesma, se ela ainda existe; senão, a primeira com lugar
      cria = true;
      const antes = /^\d{1,4}$/.test(rota[1] || '') ? salas.get('aberta-' + +rota[1]) : null;
      if (antes && antes.emUso() && !antes.lotada()) s = antes;
      for (let k = 1; !s; k++) { const x = sala('aberta-' + k, true); if (!x.lotada()) s = x; }
    }
    else if (rota[0] === 'sala' && /^[A-Za-z]{4}$/.test(rota[1] || '')) s = sala(rota[1].toUpperCase(), false);
    if (!s) { recusar(sock, '404 Not Found'); return; }
    const con = aceitar(req, sock, {
      atraso, treme, conta,
      chegou: (d) => { try { s.recebeu(con, d); } catch (e) { console.error('mensagem na sala ' + s.codigo + ':', e); } },
      acabou: () => s.fechou(con),
    });
    s.abriu(con, cria);
  });
  servidor.on('close', () => clearInterval(relogio));
  return { servidor, salas, conta };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const [, , porta = '8130', pasta = '-', atraso = '0', treme = '0'] = process.argv;
  const { servidor } = criarServidor({ pasta: pasta === '-' ? null : pasta, atraso: +atraso, treme: +treme });
  servidor.listen(+porta, '127.0.0.1', () => console.log('salas em ws://localhost:' + porta + (pasta === '-' ? '' : ' e o jogo em http://localhost:' + porta) + (+atraso ? ' (com ' + atraso + ' ms de atraso para ir e para voltar)' : '')));
}
