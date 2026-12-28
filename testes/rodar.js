// Roda os testes do jogo no terminal, um por vez, e mostra o resultado de cada um. Precisa do Bun (https://bun.sh) e do Edge ou do Chrome.
// É o mesmo motor do programa "Testes Voo Livre" (testes/programa), e a rodada vai para o mesmo histórico.
//
//   bun testes/rodar.js                 todos
//   bun testes/rodar.js flares online   só os que têm uma dessas palavras no nome do arquivo ou no título
//   bun testes/rodar.js --lista         mostra o nome e o que cada um confere, sem rodar
//   bun testes/rodar.js --juntos=2      quantos ao mesmo tempo (o normal é 1; com 3 anda mais depressa e pesa mais)
//
// Termina com 0 se todos passaram, 1 se algum falhou e 2 se não rodou. Cada teste abre o seu próprio navegador, sem janela e sem som.
if (!process.argv.includes('--lista')) process.argv.push('--rodar');
await import('./programa/programa.js');
