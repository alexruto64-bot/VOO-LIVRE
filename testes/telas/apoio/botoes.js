// Olha todos os botões da tela aberta, do jeito que uma pessoa os vê: cabem? dá para tocar? um encosta no outro? o texto cabe?
// E algum some, mesmo dando para tocar? Algum texto está escondido atrás de outra coisa, ou com as linhas grudadas?
//   import { olhaBotoes } from "./apoio/botoes.js";  await olhaBotoes(p, "pausa");      // p: a página de abreJogo
import { confere } from './jogo.js';

const OLHA = (dentro) => `(() => {
  const W = innerWidth, H = innerHeight, ruins = [], perto = [];
  const nome = (e) => (e.id ? '#' + e.id : e.getAttribute('aria-label') || (e.textContent || '').trim().replace(/\\s+/g, ' ') || e.className || e.tagName).slice(0, 40);
  const vis = (e) => { if (!e.getClientRects().length || e.closest('[hidden]')) return false; const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.pointerEvents === 'none') return false; for (let p = e; p; p = p.parentElement) if (+getComputedStyle(p).opacity < 0.05) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  const redondo = (e) => { const r = e.getBoundingClientRect(); return Math.abs(r.width - r.height) < 2 && parseFloat(getComputedStyle(e).borderTopLeftRadius) >= (/%/.test(getComputedStyle(e).borderTopLeftRadius) ? 50 : r.width / 2 - 1); };      // (dos redondos, vale o círculo)
  // o pedaço que aparece: o retângulo cortado por quem o contém
  const corte = (e) => { let r = e.getBoundingClientRect(), c = { l: r.left, t: r.top, r: r.right, b: r.bottom }; for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll|hidden|clip/.test(s.overflowX + s.overflowY)) { const q = p.getBoundingClientRect(); c = { l: Math.max(c.l, q.left), t: Math.max(c.t, q.top), r: Math.min(c.r, q.right), b: Math.min(c.b, q.bottom) }; } } return c; };
  // o brilho que passa pelos botões sai pela beirada deles de tempos em tempos e parecia texto cortado: aqui ele fica parado
  const semBrilho = document.createElement('style'); semBrilho.textContent = '*::before, *::after { animation: none !important; }'; document.head.append(semBrilho);
  if (document.documentElement.scrollWidth > W + 1 || document.documentElement.scrollHeight > H + 1) ruins.push('a página ficou maior que a tela');
  const todos = [...(document.querySelector('${dentro}') || document).querySelectorAll('button, a[href], input:not([type=checkbox]):not([type=radio]), select, label')].filter(vis).filter((e) => e.tagName !== "A" || getComputedStyle(e).display !== "inline").filter((e) => e.tagName !== 'LABEL' || e.querySelector('input'));
  // some? O dedo acerta nele, mas a pessoa não o vê
  for (const e of (document.querySelector('${dentro}') || document).querySelectorAll('button, a[href], select, label')) {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!e.getClientRects().length || e.closest('[hidden]') || s.visibility === 'hidden' || s.pointerEvents === 'none' || r.width < 3 || r.height < 3) continue;
    let o = 1, trocando = false; for (let q = e; q; q = q.parentElement) { o *= +getComputedStyle(q).opacity; trocando = trocando || q.getAnimations().some((a) => a.playState === 'running' && isFinite(a.effect.getComputedTiming().endTime)); } if (o >= 0.3 || trocando) continue;      // (o cartão que está no meio da troca por outro não conta)
    const q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (q && (e.contains(q) || q === e)) ruins.push('dá para tocar mas não aparece: ' + nome(e) + ' (' + Math.round(o * 100) + '%)');
  }
  // texto escondido: tem outra coisa pintada por cima do que está escrito
  const tapa = (e) => { const s = getComputedStyle(e); if (+s.opacity < 0.5 || s.visibility === 'hidden') return false; if (/url\\(/.test(s.backgroundImage)) return true; const cores = ((s.backgroundImage !== 'none' ? s.backgroundImage : s.backgroundColor).match(/rgba?\\([^)]*\\)/g) || []).map((c) => { const n = c.match(/[\\d.]+/g); return n.length > 3 ? +n[3] : 1; }); return cores.length > 0 && Math.min(...cores) > 0.5; };
  const tudoToca = document.createElement('style'); tudoToca.textContent = '* { pointer-events: auto !important; }'; document.head.append(tudoToca);      // (o que não se toca também esconde e também é escondido)
  const anda = document.createTreeWalker(document.querySelector('${dentro}') || document.body, NodeFilter.SHOW_TEXT);
  for (let t = anda.nextNode(); t; t = anda.nextNode()) {
    const dono = t.parentElement; if (!t.textContent.trim() || !dono || dono.closest('[hidden], script, style, svg, select') || !dono.getClientRects().length || getComputedStyle(dono).visibility === 'hidden') continue;
    let o = 1, trocando = false; for (let q = dono; q; q = q.parentElement) { o *= +getComputedStyle(q).opacity; trocando = trocando || q.getAnimations().some((a) => a.playState === 'running' && isFinite(a.effect.getComputedTiming().endTime)); } if (o < 0.3 || trocando) continue;
    const faixa = document.createRange(), c = corte(dono); faixa.selectNodeContents(t);
    // linhas grudadas: título em duas linhas tão juntas que o cedilha, o acento ou a vírgula de uma encosta na outra
    const est = getComputedStyle(dono), linhas = new Set([...faixa.getClientRects()].filter((r) => r.width > 3).map((r) => Math.round(r.top))), escrito = est.textTransform === 'uppercase' ? t.textContent.toUpperCase() : t.textContent;
    if (linhas.size > 1 && parseFloat(est.lineHeight) < parseFloat(est.fontSize) * 0.98 && /[çgjpqyÇQ,;ÁÉÍÓÚÂÊÔÃÕÀ]/.test(escrito)) ruins.push('linhas grudadas: "' + t.textContent.trim().slice(0, 30) + '"');
    let por = null; for (const r of faixa.getClientRects()) for (const [kx, ky] of [[0.12, 0.5], [0.5, 0.32], [0.5, 0.5], [0.5, 0.68], [0.88, 0.5]]) {
      const x = r.left + r.width * kx, y = r.top + r.height * ky; if (por || r.width < 3 || x < Math.max(0, c.l) || x > Math.min(W, c.r) || y < Math.max(0, c.t) || y > Math.min(H, c.b)) continue;
      for (const q of document.elementsFromPoint(x, y)) { if (q === dono || q.contains(dono)) break; if (!dono.contains(q) && tapa(q)) { por = q; break; } }
    }
    if (por) ruins.push('texto escondido: "' + t.textContent.trim().slice(0, 30) + '" atrás de ' + nome(por));
  }
  tudoToca.remove();
  // encostam? (do jeito que a tela abre)
  const cx = todos.map((e) => [e, corte(e)]).filter(([, c]) => c.r - c.l > 3 && c.b - c.t > 3);
  for (let i = 0; i < cx.length; i++) for (let j = i + 1; j < cx.length; j++) { const [a, p] = cx[i], [b, q] = cx[j]; if (a.contains(b) || b.contains(a)) continue; const w = Math.min(p.r, q.r) - Math.max(p.l, q.l), h = Math.min(p.b, q.b) - Math.max(p.t, q.t); if (w > 2 && h > 2 && !(redondo(a) && redondo(b) && Math.hypot((p.l + p.r - q.l - q.r) / 2, (p.t + p.b - q.t - q.b) / 2) >= (p.r - p.l + q.r - q.l) / 2)) ruins.push('encosta: ' + nome(a) + ' × ' + nome(b) + ' (' + Math.round(w) + ' por ' + Math.round(h) + ')'); }
  for (const e of todos) {
    e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) ruins.push('fora da tela: ' + nome(e) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(','));
    else { const q = document.elementFromPoint(x, y); if (!q || !(e.contains(q) || q.contains(e))) ruins.push('coberto: ' + nome(e) + ' por ' + (q ? nome(q) : 'nada')); }
    if (Math.min(r.width, r.height) < 26) ruins.push('pequeno para o dedo: ' + nome(e) + ' ' + Math.round(r.width) + ' por ' + Math.round(r.height));
    for (const t of [e, ...e.querySelectorAll('span, b, small')]) { if (!t.childNodes.length || !vis(t) || t.children.length > 0 && t !== e) continue; const s = getComputedStyle(t); if (t.scrollWidth > t.clientWidth + 2 && t.clientWidth > 0 && s.overflowX !== 'visible' && s.display !== 'inline') ruins.push('texto cortado: ' + nome(t)); }
  }
  semBrilho.remove();
  return { quantos: todos.length, ruins: [...new Set(ruins)] };
})()`;
// a tela já entrou: tem botão aparecendo e nenhuma animação com fim ainda andando neste pedaço (as que não param nunca não contam)
const ENTROU = (dentro) => `(() => {
  const d = document.querySelector('${dentro}') || document.body;
  const anda = document.getAnimations().some((a) => { const e = a.effect && a.effect.target; return e && a.playState === 'running' && isFinite(a.effect.getComputedTiming().endTime) && (d.contains(e) || e.contains(d)); });
  const vis = (e) => { if (!e.getClientRects().length || e.closest('[hidden]')) return false; for (let p = e; p; p = p.parentElement) if (+getComputedStyle(p).opacity < 0.95 && !p.disabled) return false; return true; };
  return !anda && [...d.querySelectorAll('button, a[href], input')].some(vis);
})()`;
/** Confere os botões da tela que está aberta. "dentro": só os de um pedaço dela (na pausa, os do voo ficam atrás, de propósito). */
export async function olhaBotoes(p, nome, dentro = '', ms = 420) {
  await p.espera(ms);
  await p.ate(ENTROU(dentro || 'body'), 6);      // num aparelho ocupado a tela demora mais a entrar: espera (até 6 segundos) em vez de olhar no meio
  const r = await p.roda('return ' + OLHA(dentro || 'body'));
  return confere(nome, r.quantos > 0 && r.ruins.length === 0, r.ruins.length ? r.ruins : r);
}
