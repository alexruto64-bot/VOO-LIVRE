// A "assinatura" de cada foto da folha de fotos de perfil: a cor média de 4 por 4 pedaços. Serve para saber se alguém trocou uma foto.
//   const l = await p.roda(ASSINA("texturas/fotos_123.webp", 20));      // [[48 números], …]
export const ASSINA = (arquivo, quantas, porLinha = 6) => `
  const im = new Image(); im.src = '${arquivo}'; await im.decode();
  const lado = im.naturalWidth / ${porLinha}, c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const l = [], q = lado / 4;
  for (let k = 0; k < ${quantas}; k++) { const r = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const d = x.getImageData((k % ${porLinha}) * lado + i * q, Math.floor(k / ${porLinha}) * lado + j * q, q, q).data, s = [0, 0, 0];
    for (let n = 0; n < d.length; n += 4) { s[0] += d[n]; s[1] += d[n + 1]; s[2] += d[n + 2]; }
    for (const v of s) r.push(Math.round(v / (d.length / 4))); } l.push(r); }
  return l;`;
