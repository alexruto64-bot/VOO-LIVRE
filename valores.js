// Todos os valores de referência do jogo, num lugar só: o jogo (index.html) e a tabela de ajustes (ajustes.html) leem esta lista.
// Cada jogo tem os seus valores, e na sobrevivência cada nível tem os dele. O que for mudado na tabela fica neste navegador
// (localStorage 'voo-ajustes', no formato { jogo: { nível: { id: valor } } }) e o jogo usa ao decolar; os padrões são os daqui.
// Ao mudar este arquivo, suba o número de ?v= nas duas páginas e no "Baixar tudo": o service worker guarda os arquivos pelo nome.
// Os tamanhos em cm são os de um celular comum, com a tela deitada de 7 cm de altura.
globalThis.VOO_TABELA = (() => {
  const CHAVE = 'voo-ajustes';
  const MODOS = [
    { id: 'sobrevivencia', nome: 'Sobrevivência', niveis: 15 },
    { id: 'equipe', nome: 'Mata-mata 5 × 5', niveis: 1 },
    { id: 'missoes', nome: 'Missões', niveis: 6, nomes: ['Comboio', 'Base na mata', 'Caça aos navios', 'Escolta', 'Cânions', 'Porta-aviões'] },
    { id: 'livre', nome: 'Voo livre', niveis: 1 },
    // o dinheiro, os níveis, as caixas e os preços: valem para o jogo todo. A página só aparece em ajustes.html#progresso
    { id: 'progresso', nome: 'Progresso', niveis: 1, separada: true },
  ];
  const COMBATE = ['sobrevivencia', 'equipe', 'missoes'];
  // padrao: um número, uma conta com o nível ou { jogo: um dos dois }. min e max: até onde a tabela deixa ir.
  const v = (id, nome, uni, padrao, min, max) => ({ id, nome, uni, padrao, min, max });
  const soCombate = (i) => Object.assign(i, { modos: COMBATE });
  // nas missões, cada uma tem o seu: a lista vai da 1 à 6. so(): o valor só existe nestas missões
  const porMissao = (...l) => (n) => l[Math.min(n, l.length) - 1];
  const so = (niveis, i) => Object.assign(i, { niveis });
  // na sobrevivência o piloto melhora do nível 1 ao 10; do 11 em diante fica como o do 10
  const porNivel = (inicio, fim, casas = 0) => (n) => +(inicio + (fim - inicio) * Math.min(1, (n - 1) / 9)).toFixed(casas);
  // --- Progresso: os caças na ordem em que aparecem no hangar. preço em moedas, peças para montar, nível para comprar; força em % da do
  // F-16D (velocidade, curva, casco, tiro, radar), quantos mísseis e flares ele leva a mais e o míssil teleguiado dele: a que distância
  // trava (km), quantos km cada nível da melhoria Míssil soma e a velocidade (% da velocidade da tabela de voo)
  const PROGRESSO = ['progresso'];
  const CACAS_PROGRESSO = [
    ['f16', 'F-16D', 0, 0, 1, 100, 100, 100, 100, 100, 0, 0, 2, 0.2, 100],
    ['f5', 'F-5M', 12000, 60, 2, 98, 106, 95, 102, 100, 0, 0, 2.1, 0.2, 101],
    ['f4', 'F-4', 24000, 85, 4, 106, 94, 115, 102, 100, 1, 0, 2.4, 0.2, 102],
    ['viper', 'F-16C', 38000, 115, 6, 103, 106, 100, 104, 104, 0, 0, 2.3, 0.22, 104],
    ['gripen', 'Gripen', 54000, 150, 9, 102, 110, 98, 104, 108, 0, 1, 2.5, 0.22, 106],
    ['f18', 'F/A-18F', 72000, 190, 12, 101, 105, 112, 106, 106, 1, 0, 2.6, 0.22, 108],
    ['f14', 'F-14', 92000, 230, 15, 110, 100, 112, 104, 112, 2, 0, 3.2, 0.24, 112],
    ['rafale', 'Rafale', 115000, 275, 18, 105, 112, 105, 108, 110, 1, 1, 2.8, 0.24, 114],
    ['typhoon', 'Typhoon', 140000, 320, 22, 110, 112, 105, 108, 110, 1, 1, 2.9, 0.26, 117],
    ['f15', 'F-15E', 170000, 370, 26, 114, 104, 118, 110, 112, 2, 0, 3, 0.26, 118],
    ['su35', 'Su-35', 205000, 420, 30, 110, 117, 112, 110, 110, 2, 1, 3.1, 0.28, 121],
    ['f22', 'F-22', 250000, 480, 35, 116, 116, 110, 112, 120, 2, 1, 3.3, 0.3, 125],
    ['su57', 'Su-57', 300000, 550, 40, 117, 118, 114, 114, 116, 2, 2, 3.5, 0.3, 130],
  ];
  const PATENTES_NIVEL = [['Aspirante', 1], ['Tenente', 3], ['Capitão', 6], ['Major', 10], ['Tenente-coronel', 15], ['Coronel', 20], ['Brigadeiro', 26], ['Major-brigadeiro', 33], ['Tenente-brigadeiro', 41], ['Marechal do ar', 50]];
  const PINTURAS_PRECO = [['areia', 'Deserto', 3000], ['mata', 'Mata', 3000], ['marinha', 'Marinha', 4000], ['neve', 'Neve', 5000], ['noite', 'Noturna', 6000], ['vermelho', 'Vermelha', 8000], ['brasil', 'Brasil', 10000], ['tigre', 'Tigre', 14000], ['digital', 'Digital', 18000], ['ouro', 'Ouro', 40000]];
  // categorias da tabela. Um texto no meio dos itens é um subtítulo; modos: os jogos em que a categoria aparece (sem isso, todos)
  const GRUPOS = [
    { id: 'caca', titulo: 'Caça', itens: [
      'Velocidade',
      v('velNormal', 'Normal, sem comandos', 'km/h', 1000, 300, 2500),
      v('velMaxima', 'Máxima acelerando', 'km/h', 2500, 500, 5000),
      v('tempoMaxima', 'Tempo da normal até a máxima', 's', 4.5, 0.5, 20),
      v('velMinima', 'Mínima freando', 'km/h', 250, 100, 1000),
      v('tempoFreada', 'Freada de 1.500 km/h até a mínima', 's', 2, 0.2, 10),
      v('tempoVoltaFreio', 'Volta da mínima até a normal', 's', 3, 0.5, 20),
      v('tempoVoltaMaxima', 'Volta da máxima até a normal', 's', 10.4, 0.5, 30),
      v('velEstol', 'Estol abaixo de', 'km/h', 270, 100, 800),
      'Gasolina',
      v('gasolinaDura', 'Duração com o acelerador apertado', 's', 15, 1, 120),
      v('gasolinaEnche', 'Tempo para encher do zero', 's', 20, 1, 120),
      'Curva',
      v('curvaNormal', 'Curva na velocidade normal', '°/s', 46, 10, 180),
      v('curvaMaxima', 'Curva na velocidade máxima', '°/s', 28, 5, 180),
      v('rolagemNormal', 'Giro das asas na velocidade normal', '°/s', 183, 30, 360),
      v('rolagemMaxima', 'Giro das asas na velocidade máxima', '°/s', 149, 30, 360),
    ] },
    { id: 'mira', titulo: 'Mira e assistência', modos: COMBATE, nota: 'Os tamanhos em cm são os de um celular com a tela deitada de 7 cm de altura.', itens: [
      'Tamanhos na tela',
      v('circuloVazio', 'Círculo vazio: largura', 'cm', 2.8, 1, 6),
      v('circuloComAlvo', 'Círculo com alguém dentro: largura', 'cm', 3.5, 1, 7),
      v('cruz', 'Cruz da mira: largura', 'cm', 0.36, 0.1, 2),
      v('quadradoLargura', 'Quadrado azul: largura', 'cm', 0.63, 0.1, 3),
      v('quadradoAltura', 'Quadrado azul: altura', 'cm', 0.63, 0.1, 3),
      v('quadradoLongeLargura', 'Quadrado azul de longe: largura', 'cm', 0.25, 0.05, 3),
      v('quadradoLongeAltura', 'Quadrado azul de longe: altura', 'cm', 0.25, 0.05, 3),
      v('quadradoVerdeLargura', 'Quadrado verde: largura', 'cm', 0.32, 0.05, 3),
      v('quadradoVerdeAltura', 'Quadrado verde: altura', 'cm', 0.32, 0.05, 3),
      'Assistência de mira',
      v('assistSuave', 'Assistência suave: força máxima', '°/s', 25, 0, 180),
      v('assistSuaveRapidez', 'Assistência suave: rapidez', 'por s', 2, 0.1, 20),
      v('assistDistancia', 'Assistência suave: até', 'm', 5500, 500, 15000),
      v('assistForte', 'Assistência forte: força máxima', '°/s', 90, 0, 360),
      v('assistForteRapidez', 'Assistência forte: rapidez', 'por s', 8, 0.1, 30),
      v('travaForca', 'Força da sua trava', '%', { sobrevivencia: porNivel(100, 40), equipe: 40, missoes: porMissao(100, 100, 100, 40, 100, 40), livre: 100 }, 0, 200),
      'Trava da metralhadora',
      v('miraTempo', 'Tempo para travar', 's', 1.25, 0.1, 10),
      v('miraDistancia', 'Distância para travar', 'm', 2500, 200, 6000),
      v('miraSolta', 'Solta a mais de', 'm', 3000, 300, 8000),
      v('miraDesvio', 'Solta com desvio de', '°', 17, 2, 60),
    ] },
    { id: 'tiro', titulo: 'Tiro', itens: [
      v('tirosPorSegundo', 'Tiros por segundo', '', 13.3, 1, 40),
      v('tiroVel', 'Velocidade do tiro', 'km/h', 3420, 500, 12000),
      soCombate(v('danoTiro', 'Dano por tiro', '%', 1.5, 0.1, 50)),
      soCombate(v('forcaTiro', 'Força do seu tiro', '%', { sobrevivencia: porNivel(100, 75), equipe: 75, missoes: porMissao(100, 100, 100, 75, 100, 75), livre: 100 }, 10, 400)),
      soCombate(v('tiroBusca', 'Seu tiro busca o inimigo a até', '°', 5, 0, 20)),
      soCombate(v('alvoTamanho', 'Tamanho do inimigo para o seu tiro', '%', 150, 50, 400)),
      v('tiroVoo', 'Tempo de voo dos tiros', 's', 3.2, 0.5, 10),
      v('zoomTiro', 'Zoom ao atirar', '%', 50, 0, 150),
    ] },
    { id: 'missil', titulo: 'Míssil teleguiado', notas: { missoes: 'Nas missões, o seu só trava em caças: contra o que está no chão e no mar, use o míssil normal. Sem caça inimigo no ar, o botão dele fica apagado. Os mísseis dos lançadores do chão usam a velocidade, a curva, o tempo no ar e o dano daqui.' }, itens: [
      soCombate(v('missilTempo', 'Tempo para travar', 's', 1.2, 0.1, 10)),
      soCombate(v('missilAlcance', 'Distância para travar: parte da distância do caça', '%', 100, 10, 500)),
      Object.assign(v('missilOnline', 'Distância para travar no jogo online, igual para todos', 'km', 3.5, 0.5, 15), { modos: ['equipe'] }),
      v('missilVel', 'Velocidade', 'km/h', 5000, 1000, 12000),
      v('missilTempoVel', 'Tempo até a velocidade máxima', 's', 2.4, 0.2, 10),
      v('missilCurva', 'Curva do míssil', '°/s', 120, 10, 360),
      soCombate(v('missilMeu', 'Pontaria do seu míssil', '%', 75, 0, 100)),
      v('missilAr', 'Tempo no ar', 's', 14, 1, 60),
      v('missilQtd', 'Quantidade', '', 4, 1, 20),
      v('missilVolta', 'Volta um a cada', 's', 20, 1, 300),
      soCombate(v('missilDano', 'Dano', '%', 50, 1, 100)),
    ] },
    { id: 'foguete', titulo: 'Míssil normal', nota: 'É o foguete, sem guia: vai reto para onde o nariz apontava.', notas: { missoes: 'É o foguete, sem guia, e a sua arma contra o que está no chão e no mar. Vai reto. Com um alvo dentro do anel da mira, já sai apontado para ele.' }, itens: [
      v('fogueteVel', 'Velocidade', 'km/h', 5000, 1000, 12000),
      v('fogueteTempoVel', 'Tempo até a velocidade máxima', 's', 2.4, 0.2, 10),
      v('fogueteAr', 'Tempo no ar', 's', 8, 1, 60),
      v('fogueteQtd', 'Quantidade', '', 12, 1, 60),
      v('fogueteVolta', 'Volta um a cada', 's', 6, 1, 300),
      soCombate(v('fogueteDano', 'Dano', '%', 60, 1, 100)),
    ] },
    { id: 'flares', titulo: 'Flares e nuvens', modos: COMBATE, itens: [
      'Flares',
      v('flaresQtd', 'Salvas', '', 2, 0, 20),
      v('flaresAlcance', 'Funcionam com o míssil a menos de', 'km', 2, 0.2, 10),
      v('flaresReto', 'Chance voando reto', '%', 45, 0, 100),
      v('flaresCurva', 'Chance em curva fechada', '%', 80, 0, 100),
      v('flaresEspera', 'Espera entre salvas', 's', 3, 0, 30),
      v('flaresVolta', 'Volta uma salva a cada', 's', 15, 1, 600),
      'Nuvens',
      v('nuvemEsconde', 'Chance de a nuvem esconder você do míssil', '%', 70, 0, 100),
    ] },
    { id: 'pilotos', titulo: 'Pilotos do computador', modos: COMBATE, nota: 'Velocidade, travas e armas deles são as mesmas das outras categorias. Aqui fica só o jeito de pilotar.', itens: [
      'Dificuldade',
      v('danoRecebido', 'Dano que você recebe deles', '%', { sobrevivencia: porNivel(40, 60), equipe: 50, missoes: 40 }, 5, 200),
      v('atacantes', 'Inimigos atacando você ao mesmo tempo', '', { sobrevivencia: (n) => (n < 4 ? 1 : n < 9 ? 2 : 3), equipe: 2, missoes: 1 }, 1, 10),
      'Voo',
      v('pilotoCurva', 'Curva usada', '%', { sobrevivencia: porNivel(50, 80), equipe: 65, missoes: 52 }, 10, 100),
      v('pilotoPrevisao', 'Olha à frente para não bater no chão', 's', { sobrevivencia: porNivel(2.4, 3.5, 1), equipe: 3, missoes: 3 }, 0.5, 10),
      'Desvio de colisão',
      v('evitarTempo', 'Olha à frente para não bater em outro caça', 's', 1.2, 0, 6),
      v('evitarDistancia', 'Distância segura de outro caça', 'm', 100, 0, 1000),
      'Ataque',
      v('pilotoRajada', 'Tiros por rajada', '', { sobrevivencia: porNivel(4, 8), equipe: 8, missoes: 5 }, 1, 60),
      v('pilotoPausa', 'Pausa entre rajadas', 's', { sobrevivencia: porNivel(4, 2, 1), equipe: 2.2, missoes: 3.6 }, 0.1, 20),
      v('pilotoPontaria', 'Pontaria: quanto antecipa o alvo', '%', { sobrevivencia: porNivel(30, 85), equipe: 75, missoes: 40 }, 0, 100),
      v('pilotoAntecipa', 'Pontaria: quanto conta com a curva do alvo', '%', { sobrevivencia: porNivel(0, 40), equipe: 40, missoes: 5 }, 0, 100),
      v('pilotoTrava', 'Distância para travar o míssil', 'km', { sobrevivencia: porNivel(2, 3, 1), equipe: 2.5, missoes: 2.5 }, 0.3, 15),
      v('pilotoEspera', 'Espera entre lançamentos', 's', { sobrevivencia: porNivel(40, 22), equipe: 18, missoes: 38 }, 1, 120),
      v('pilotoMisseis', 'Mísseis no ar contra o mesmo alvo', '', { sobrevivencia: (n) => (n < 7 ? 1 : 2), equipe: 1, missoes: 1 }, 1, 10),
      'Defesa',
      v('pilotoFuga', 'Fuga de quem está atrás', '%', { sobrevivencia: porNivel(0, 50), equipe: 30, missoes: 6 }, 0, 100),
      v('pilotoFogeTiro', 'Fuga ao levar tiro', '%', { sobrevivencia: porNivel(0, 30), equipe: 30, missoes: porMissao(0, 0, 0, 30, 0, 30), livre: 0 }, 0, 100),
      v('pilotoDuraFuga', 'Cada fuga dos tiros dura', 's', 1.6, 0.2, 5),
      v('pilotoCurvaFuga', 'Curva usada para fugir dos tiros', '%', 90, 10, 100),
      v('pilotoArranque', 'Acelera ao fugir dos tiros por', 's', 0.6, 0, 5),
      v('pilotoFlares', 'Chance de soltar flares', '%', { sobrevivencia: porNivel(10, 50), equipe: 35, missoes: 12 }, 0, 100),
    ] },
    { id: 'ondas', titulo: 'Ondas de inimigos', modos: ['sobrevivencia'], itens: [
      v('cacasNoNivel', 'Caças neste nível', '', (n) => Math.min(1 + n, 8), 1, 30),
      v('chegadaIntervalo', 'Tempo entre a chegada de um caça e outro', 's', 1.5, 0.2, 20),
      v('consertoCasco', 'Conserto do casco ao chegar neste nível', '%', 25, 0, 100),
    ] },
    { id: 'bonus', titulo: 'Caixas e ases', modos: ['sobrevivencia'], itens: [
      'Caixa de suprimento',
      v('caixasNoNivel', 'Caixas neste nível', '', (n) => (n % 2 === 0 || n >= 15 ? 1 : 0), 0, 5),
      v('caixaConserto', 'Conserto do casco ao pegar', '%', 35, 0, 100),
      v('caixaArmas', 'Armas de volta ao pegar', '%', 100, 0, 100),
      v('caixaTempo', 'Tempo até a caixa sumir', 's', 75, 10, 300),
      'Ás inimigo',
      v('asesNoNivel', 'Ases neste nível', '', (n) => (n % 3 === 0 ? 1 : 0), 0, 10),
      v('asVida', 'Vida do ás', 'vezes', 2, 1, 10),
      v('asPontos', 'Pontos a mais por derrubar um ás', '', 100, 0, 1000),
    ] },
    { id: 'partida', titulo: 'Partida', modos: ['equipe'], itens: [
      v('duracaoPartida', 'Duração', 'min', 5, 1, 30),
      v('renascerTempo', 'Tempo para voltar depois de cair', 's', 4, 1, 30),
      v('renascerProtecao', 'Proteção ao voltar', 's', 2.5, 0, 20),
    ] },
    { id: 'missao', titulo: 'Missão', modos: ['missoes'], nota: 'Cada missão tem os seus valores.', itens: [
      'Estrelas',
      v('missaoTempo', 'Tempo para ganhar a estrela', 's', porMissao(120, 150, 180, 200, 150, 210), 10, 1800),
      v('missaoCasco', 'Casco no fim para ganhar a estrela', '%', 50, 1, 100),
      'Alvos',
      v('alvoVida', 'Vida dos alvos', '%', 100, 10, 1000),
      v('alvoExplosao', 'Alcance das suas explosões', 'm', 40, 0, 300),
      so([1], v('comboioVel', 'Velocidade do comboio', 'km/h', 60, 10, 200)),
      so([4], v('escoltaVida', 'Vida do avião de carga', 'vezes', 4, 0.5, 50)),
      so([4], v('escoltaVel', 'Velocidade do avião de carga', 'km/h', 600, 300, 1500)),
      'Caças inimigos',
      v('missaoCacas', 'Caças na missão', '', porMissao(0, 0, 0, 6, 0, 4), 0, 30),
      v('missaoJuntos', 'Caças ao mesmo tempo', '', 2, 1, 10),
    ] },
    { id: 'defesas', titulo: 'Defesas do chão', modos: ['missoes'], nota: 'O dano delas também passa por "Dano que você recebe deles", na categoria dos pilotos.', itens: [
      v('missaoCalma', 'Começo da missão sem ataque', 's', 10, 0, 120),
      'Canhões',
      v('canhaoAlcance', 'Alcance', 'm', 2200, 300, 6000),
      v('canhaoRajada', 'Tiros por rajada', '', 8, 1, 60),
      v('canhaoPausa', 'Pausa entre rajadas', 's', 3, 0.1, 30),
      v('canhaoPontaria', 'Pontaria: quanto antecipa você', '%', 60, 0, 100),
      v('canhaoDano', 'Dano por tiro', '%', 2, 0.1, 50),
      'Lançadores de mísseis',
      v('lancadorAlcance', 'Alcance', 'm', 4500, 500, 15000),
      v('lancadorEspera', 'Espera entre lançamentos', 's', 16, 1, 120),
      v('lancadorNoAr', 'Mísseis no ar ao mesmo tempo', '', 1, 0, 10),
      'Radar do inimigo',
      v('radarAltura', 'Só vê você acima de', 'm', 120, 0, 2000),
      v('radarTempo', 'Tempo vendo você até o míssil sair', 's', 3, 0, 30),
    ] },
    { id: 'radio', titulo: 'Rádio dos pilotos', modos: COMBATE, itens: [
      v('radioSilencio', 'Silêncio mínimo entre duas falas', 's', 20, 0, 300),
    ] },
    { id: 'radar', titulo: 'Radar', modos: COMBATE, itens: [
      v('radarAlcance', 'Alcance do radar', 'km', 10, 2, 50),
    ] },
    // --- Progresso
    { id: 'ganhos', titulo: 'Ganhos', modos: PROGRESSO, nota: 'As moedas que cada partida paga. Os pontos e as medalhas não pagam moedas: fazem o piloto subir de nível. No voo livre não há prêmio.', itens: [
      'Mata-mata 5 × 5 e online: a equipe que venceu',
      v('ecoVitoria', '1º lugar na equipe', 'moedas', 500, 0, 100000),
      v('ecoVitoria2', '2º lugar na equipe', 'moedas', 400, 0, 100000),
      v('ecoVitoria3', '3º lugar na equipe', 'moedas', 300, 0, 100000),
      v('ecoVitoria4', '4º lugar em diante', 'moedas', 200, 0, 100000),
      'Mata-mata 5 × 5 e online: quem não venceu',
      v('ecoDerrota', 'Equipe que perdeu, para todos', 'moedas', 50, 0, 100000),
      v('ecoEmpate', 'Empate, para todos', 'moedas', 200, 0, 100000),
      'Mata-mata 5 × 5 e online: a mais',
      v('ecoPrimeira', 'Primeira vitória do dia', 'vezes', 2, 1, 10),
      v('serieBonus', 'Cada vitória seguida, da segunda em diante, soma', '%', 10, 0, 200),
      v('serieTeto', 'Vitórias seguidas: soma no máximo', '%', 50, 0, 1000),
      'Sobrevivência',
      v('ecoNivelSobrev', 'Cada nível passado', 'moedas', 15, 0, 100000),
      'Missões, da mais fácil à mais difícil',
      ...MODOS.find((m) => m.id === 'missoes').nomes.map((nome, k) => v('ecoMissao' + (k + 1), 'Missão ' + (k + 1) + ': ' + nome, 'moedas', [20, 25, 30, 35, 40, 50][k], 0, 100000)),
    ] },
    { id: 'medalhas', titulo: 'Medalhas da batalha', modos: PROGRESSO, nota: 'Os pontos a mais que aparecem na hora, durante a partida, por uma jogada especial. Contam para o nível do piloto, não para o placar. Valem no mata-mata, no online, na sobrevivência e nas missões.', itens: [
      'Abates seguidos',
      v('medJanela', 'Tempo entre dois abates para valer como seguidos', 's', 12, 1, 60),
      v('medDuplo', 'Abate duplo', 'pontos', 15, 0, 10000),
      v('medTriplo', 'Abate triplo', 'pontos', 30, 0, 10000),
      v('medMultiplo', 'Abate múltiplo: quatro ou mais', 'pontos', 50, 0, 10000),
      'Abates sem cair',
      v('medSeq3', 'Em chamas: 3 sem cair', 'pontos', 20, 0, 10000),
      v('medSeq5', 'Imparável: 5 sem cair', 'pontos', 40, 0, 10000),
      v('medSeq8', 'Lenda do céu: 8 sem cair', 'pontos', 80, 0, 10000),
      'Jogadas',
      v('medPrimeiro', 'Primeiro abate da partida', 'pontos', 10, 0, 10000),
      v('medFoguete', 'Na mosca: abate com foguete', 'pontos', 15, 0, 10000),
      v('medLonge', 'Longo alcance: míssil lançado de longe', 'pontos', 15, 0, 10000),
      v('medLongeKm', 'Longo alcance: lançado a mais de', 'km', 1.8, 0.1, 20),
      v('medVinganca', 'Vingança: derrubar quem derrubou você', 'pontos', 15, 0, 10000),
      v('medFio', 'Por um fio: abate com o casco no fim', 'pontos', 20, 0, 10000),
      v('medFioCasco', 'Por um fio: casco abaixo de', '%', 25, 1, 100),
      'No fim da partida',
      v('medLimpo', 'Intocável: vencer sem cair', 'pontos', 50, 0, 10000),
      v('medMelhor', 'Melhor da partida', 'pontos', 50, 0, 10000),
      v('medTeto', 'Máximo em medalhas por partida', 'pontos', 300, 0, 100000),
    ] },
    { id: 'niveis', titulo: 'Níveis', modos: PROGRESSO, nota: 'Os pontos das partidas somam e fazem o piloto subir de nível. O nível libera caças e dá a patente.', itens: [
      v('nivelPrimeiro', 'Pontos para chegar ao nível 2', 'pontos', 1000, 10, 100000),
      v('nivelAumento', 'Pontos a mais em cada nível seguinte', 'pontos', 500, 0, 100000),
      v('ecoSubir', 'Moedas ao subir de nível, vezes o nível', 'moedas', 100, 0, 100000),
      'Nível de cada patente',
      ...PATENTES_NIVEL.map(([nome, nivel], k) => v('patente' + k, nome, '', nivel, 1, 500)).slice(1),
    ] },
    { id: 'caixas', titulo: 'Caixas', modos: PROGRESSO, nota: 'As caixas só se ganham jogando: nunca são vendidas. O extra é uma pintura ou uma foto de perfil.', itens: [
      v('cxPorDia', 'Caixas ganhas em partidas por dia, no máximo', '', 6, 0, 100),
      v('cxPecaSobra', 'Cada peça que sobra vira', 'moedas', 50, 0, 100000),
      'Caixa comum',
      v('cxComumMoedasMin', 'Moedas, de', '', 100, 0, 1000000), v('cxComumMoedasMax', 'Moedas, até', '', 200, 0, 1000000),
      v('cxComumPecasMin', 'Peças de avião, de', '', 1, 0, 1000), v('cxComumPecasMax', 'Peças de avião, até', '', 2, 0, 1000),
      v('cxComumExtra', 'Chance de vir um extra', '%', 5, 0, 100), v('cxComumGarante', 'Extra garantido a cada', 'caixas', 20, 1, 1000),
      'Caixa rara',
      v('cxRaraMoedasMin', 'Moedas, de', '', 300, 0, 1000000), v('cxRaraMoedasMax', 'Moedas, até', '', 500, 0, 1000000),
      v('cxRaraPecasMin', 'Peças de avião, de', '', 3, 0, 1000), v('cxRaraPecasMax', 'Peças de avião, até', '', 5, 0, 1000),
      v('cxRaraExtra', 'Chance de vir um extra', '%', 20, 0, 100), v('cxRaraGarante', 'Extra garantido a cada', 'caixas', 5, 1, 1000),
      'Caixa lendária',
      v('cxLendariaMoedasMin', 'Moedas, de', '', 1000, 0, 1000000), v('cxLendariaMoedasMax', 'Moedas, até', '', 1500, 0, 1000000),
      v('cxLendariaPecasMin', 'Peças de avião, de', '', 8, 0, 1000), v('cxLendariaPecasMax', 'Peças de avião, até', '', 12, 0, 1000),
      v('cxLendariaExtra', 'Chance de vir um extra', '%', 100, 0, 100), v('cxLendariaGarante', 'Extra garantido a cada', 'caixas', 1, 1, 1000),
      'Quem ganha caixa',
      v('cxSobrevComum', 'Sobrevivência: níveis passados para a comum', '', 3, 1, 100),
      v('cxSobrevRara', 'Sobrevivência: níveis passados para a rara', '', 7, 1, 100),
      v('cxNivelRara', 'Ao subir de nível: rara a cada', 'níveis', 5, 1, 100),
      v('cxNivelLendaria', 'Ao subir de nível: lendária a cada', 'níveis', 10, 1, 100),
    ] },
    { id: 'premios', titulo: 'Prêmios', modos: PROGRESSO, nota: 'Prêmio do dia: um por dia, em sete passos. Faltar um dia não volta ao começo. Depois do sétimo, começa de novo.', itens: [
      'Os sete passos',
      v('dia1', 'Passo 1: moedas', '', 300, 0, 1000000),
      v('dia2', 'Passo 2: caixas comuns', '', 1, 0, 50),
      v('dia3', 'Passo 3: moedas', '', 400, 0, 1000000),
      v('dia4', 'Passo 4: peças de avião', '', 4, 0, 1000),
      v('dia5', 'Passo 5: moedas', '', 600, 0, 1000000),
      v('dia6', 'Passo 6: caixas raras', '', 1, 0, 50),
      v('dia7', 'Passo 7: caixas lendárias', '', 1, 0, 50),
      'Entrega da base',
      v('baseHoras', 'Uma caixa comum de graça a cada', 'horas', 4, 0.1, 72),
      'Treino',
      v('treinoMoedas', 'Terminar o treino com o comandante', 'moedas', 500, 0, 100000),
      v('treinoCaixas', 'Terminar o treino: caixas raras', '', 1, 0, 50),
      'Desafios do dia',
      v('desafio1', 'Desafio fácil', 'moedas', 150, 0, 1000000),
      v('desafio2', 'Desafio médio', 'moedas', 250, 0, 1000000),
      v('desafio3', 'Desafio difícil', 'moedas', 400, 0, 1000000),
      'Conquistas da carreira',
      v('conquista1', 'Cada conquista de bronze', 'moedas', 150, 0, 1000000),
      v('conquista2', 'Cada conquista de prata', 'moedas', 600, 0, 1000000),
      v('conquista3', 'Cada conquista de ouro', 'moedas', 2000, 0, 1000000),
    ] },
    { id: 'melhorias', titulo: 'Melhorias', modos: PROGRESSO, nota: 'Motor, Asas, Casco, Canhão, Radar e Míssil: cada um sobe até o nível 5, só com moedas. O Míssil não soma por cento: soma quilômetros à trava, e quanto ele soma está na página de cada caça.', itens: [
      v('melhoraGanho', 'Ganho por nível', '%', 2, 0, 50),
      v('melhora1', 'Preço do nível 1', 'moedas', 500, 0, 1000000),
      v('melhora2', 'Preço do nível 2', 'moedas', 1500, 0, 1000000),
      v('melhora3', 'Preço do nível 3', 'moedas', 3500, 0, 1000000),
      v('melhora4', 'Preço do nível 4', 'moedas', 6000, 0, 1000000),
      v('melhora5', 'Preço do nível 5', 'moedas', 9000, 0, 1000000),
      v('melhoraDegrau', 'Quanto o preço sobe de um caça para o seguinte', '%', 10, 0, 200),
      'Jogar online',
      v('onlineForca', 'Quanto da força a mais vale no online', '%', 0, 0, 100),
    ] },
    { id: 'pinturas', titulo: 'Pinturas', modos: PROGRESSO, nota: 'Uma pintura comprada vale para todos os caças.', itens: PINTURAS_PRECO.map(([id, nome, preco]) => v('tinta_' + id, nome, 'moedas', preco, 0, 10000000)) },
    { id: 'chegada', titulo: 'Quem já jogava', modos: PROGRESSO, nota: 'O que recebe, uma vez só, quem já jogava antes de existir dinheiro no jogo.', itens: [
      v('velhoAbate', 'Por caça derrubado na carreira', 'moedas', 50, 0, 100000),
      v('velhoEstrela', 'Por estrela das missões', 'moedas', 300, 0, 100000),
      v('velhoTeto', 'Máximo', 'moedas', 20000, 0, 10000000),
      v('inicioCaixas', 'Caixas raras de boas-vindas, para todos', '', 1, 0, 50),
    ] },
    ...CACAS_PROGRESSO.map(([id, nome, preco, pecas, nivel, vel, curva, casco, tiro, radar, misseis, flares, trava, travaMais, mvel], ordem) => ({ id: 'av_' + id, titulo: nome, modos: PROGRESSO, nota: ordem ? 'Força: 100% é a do F-16D, o caça de todos no começo.' : 'É o caça de todos no começo, de graça. A força dele é a medida dos outros: 100%.', itens: [
      'Para ter o caça',
      v(id + '_preco', 'Preço cheio', 'moedas', preco, 0, 100000000),
      v(id + '_pecas', 'Peças para montar', '', pecas, 0, 10000),
      v(id + '_nivel', 'Nível para comprar', '', nivel, 1, 500),
      'Força',
      v(id + '_vel', 'Velocidade e arranque', '%', vel, 50, 200),
      v(id + '_curva', 'Curva', '%', curva, 50, 200),
      v(id + '_casco', 'Casco', '%', casco, 50, 300),
      v(id + '_tiro', 'Tiro', '%', tiro, 50, 300),
      v(id + '_radar', 'Radar: trava do míssil', '%', radar, 50, 300),
      v(id + '_misseis', 'Mísseis teleguiados a mais', '', misseis, 0, 20),
      v(id + '_flares', 'Flares a mais', '', flares, 0, 20),
      'Míssil teleguiado dele',
      v(id + '_trava', 'Trava a até, sem melhoria', 'km', trava, 0.3, 20),
      v(id + '_travaMais', 'Cada nível da melhoria Míssil soma', 'km', travaMais, 0, 5),
      v(id + '_mvel', 'Velocidade do míssil', '%', mvel, 50, 300),
    ] })),
  ];

  // Explicação de cada valor, para a tabela: o selo (para que lado ele fica melhor), como funciona, o que acontece ao aumentar e
  // ao diminuir e, quando ajuda, um exemplo feito com os valores que estão valendo.
  const n = (x, casas = 0) => x.toLocaleString('pt-BR', { maximumFractionDigits: casas });
  const raioCurva = (kmh, graus) => kmh / 3.6 / (graus * Math.PI / 180);     // o raio do círculo de uma curva, em metros
  const alcanceTiro = (t) => (t.velNormal + t.tiroVel) / 3.6 * t.tiroVoo;
  // até onde vai um míssil: sai na velocidade do caça e leva um tempo até a dele
  const alcanceMissil = (t, kmh, ate, voo) => (kmh * voo - (kmh - Math.min(t.velNormal, kmh)) * ate / 2) / 3.6 / 1000;
  const umaVolta = (graus) => n(360 / graus, 1) + ' s';
  const acertos = (dano) => { const q = Math.ceil(100 / dano); return 'Derruba com ' + q + (q === 1 ? ' acerto.' : ' acertos.'); };
  const MAIOR = { tipo: 'bom', texto: '▲ Maior = melhor' }, MENOR = { tipo: 'bom', texto: '▼ Menor = melhor' };
  const DEPENDE = { tipo: 'neutro', texto: '◆ Depende: tem lado bom e lado ruim' }, DESENHO = { tipo: 'neutro', texto: '◆ Só muda o desenho' };
  const MAIS_AJUDA = { tipo: 'bom', texto: '▲ Maior = mais ajuda para mirar' };
  const PILOTO_MAIOR = { tipo: 'dificil', texto: '▲ Maior = piloto mais difícil' }, PILOTO_MENOR = { tipo: 'dificil', texto: '▼ Menor = piloto mais difícil' };
  // a ajuda dos valores do Progresso
  function ajudaDoProgresso() {
    const RICO = { tipo: 'bom', texto: '▲ Maior = o jogador ganha mais' }, CARO = { tipo: 'dificil', texto: '▲ Maior = demora mais para conseguir' };
    const r = {}, por = (ids, selo, como, mais, menos, exemplo) => { for (const id of ids) r[id] = [selo, como, mais, menos, exemplo]; };
    por(['ecoPrimeira'], RICO, 'Na primeira vitória de cada dia no mata-mata (ou no online), as moedas da partida são multiplicadas por este número.', 'Vale mais a pena voltar todo dia.', 'Voltar todo dia faz menos diferença. Com 1, não há bônus.', (t) => 'O 1º lugar na primeira vitória do dia recebe ' + n(t.ecoVitoria * t.ecoPrimeira) + ' moedas.');
    por(['serieBonus'], RICO, 'Quem vence um mata-mata atrás do outro ganha mais: a segunda vitória seguida paga esta parte a mais, a terceira o dobro dela, e assim por diante. Perder ou sair no meio zera a sequência; sobrevivência e missões não mexem nela.', 'Vencer em sequência vale mais.', 'Vencer em sequência vale menos. Com 0, não há bônus.', (t) => 'Na quarta vitória seguida, a partida paga ' + n(Math.min(t.serieTeto, 3 * t.serieBonus)) + '% a mais.');
    por(['serieTeto'], RICO, 'Até quanto o bônus das vitórias seguidas pode chegar.', 'Sequências longas pagam mais.', 'O bônus para de crescer antes.');
    por(['medJanela'], { tipo: 'bom', texto: '▲ Maior = mais medalhas' }, 'Derrubando outro caça dentro deste tempo, vale como abate duplo; mais um, triplo; e assim por diante.', 'Fica mais fácil fazer abates seguidos.', 'É preciso derrubar mais depressa.');
    por(['medDuplo', 'medTriplo', 'medMultiplo', 'medSeq3', 'medSeq5', 'medSeq8', 'medPrimeiro', 'medFoguete', 'medLonge', 'medVinganca', 'medFio', 'medLimpo', 'medMelhor'], RICO, 'Os pontos desta medalha. Ela aparece na hora, embaixo do placar, e o total entra no fim da partida, na conta do nível.', 'A jogada vale mais.', 'A jogada vale menos.');
    por(['medLongeKm'], CARO, 'De quantos quilômetros o míssil precisa sair para o abate valer como de longo alcance.', 'É preciso lançar de mais longe.', 'Vale também de mais perto.');
    por(['medFioCasco'], RICO, 'Com menos casco que isto, um abate vale como por um fio.', 'Fica mais fácil de ganhar.', 'Fica mais difícil de ganhar.');
    por(['medTeto'], RICO, 'O máximo de pontos que as medalhas podem somar numa partida só.', 'Partidas longas rendem mais pontos.', 'As medalhas param de contar antes.');
    por(['baseHoras'], CARO, 'De quantas em quantas horas chega uma caixa comum de graça. Só uma fica esperando: a contagem recomeça quando o jogador pega.', 'As caixas de graça demoram mais.', 'As caixas de graça chegam mais vezes.', (t) => 'Até ' + n(Math.floor(24 / t.baseHoras)) + ' por dia, para quem volta toda hora.');
    por(['treinoMoedas'], RICO, 'Quem termina o treino com o comandante recebe estas moedas, uma vez só.', 'O piloto novo começa com mais dinheiro.', 'Começa com menos dinheiro.');
    por(['treinoCaixas'], RICO, 'Quem termina o treino com o comandante recebe estas caixas raras, uma vez só.', 'O piloto novo começa com mais prêmios.', 'Começa com menos prêmios.');
    por(['conquista1', 'conquista2', 'conquista3'], RICO, 'Cada conquista da carreira tem três graus. Ao chegar em cada um, o jogador pega estas moedas.', 'A carreira rende mais.', 'A carreira rende menos.');
    por(['ecoVitoria', 'ecoVitoria2', 'ecoVitoria3', 'ecoVitoria4'], RICO, 'O que recebe quem ficou neste lugar na equipe que venceu. O lugar é pelos pontos, o mesmo do placar do fim, contando os pilotos do computador. No online em que cada um joga por si, os três primeiros recebem como os três primeiros lugares.', 'Este lugar paga mais.', 'Este lugar paga menos.');
    por(['ecoDerrota'], RICO, 'O que cada piloto da equipe que perdeu recebe, em qualquer lugar. No online em que cada um joga por si, é o que recebem do 4º lugar em diante.', 'Perder dói menos.', 'Perder dói mais.');
    por(['ecoEmpate'], RICO, 'O que cada piloto recebe quando as duas equipes terminam com os mesmos pontos.', 'O empate paga mais.', 'O empate paga menos.');
    por(['ecoNivelSobrev'], RICO, 'Na sobrevivência, as moedas de cada nível passado.', 'Ir longe paga mais.', 'Ir longe paga menos.', (t) => 'Passar 10 níveis paga ' + n(t.ecoNivelSobrev * 10) + ' moedas.');
    por([1, 2, 3, 4, 5, 6].map((k) => 'ecoMissao' + k), RICO, 'As moedas de cumprir esta missão, toda vez que ela for cumprida.', 'A missão paga mais.', 'A missão paga menos.');
    const total = (t, k) => { let s = 0; for (let i = 1; i < k; i++) s += t.nivelPrimeiro + t.nivelAumento * (i - 1); return s; };
    por(['nivelPrimeiro'], CARO, 'Quantos pontos o piloto precisa somar para sair do nível 1.', 'Demora mais para passar do primeiro nível.', 'Passa do primeiro nível mais depressa.', (t) => 'Chegar ao nível 10 pede ' + n(total(t, 10)) + ' pontos somados.');
    por(['nivelAumento'], CARO, 'Cada nível pede tantos pontos a mais que o anterior.', 'Os níveis altos ficam bem mais demorados.', 'Os níveis altos chegam mais depressa.', (t) => 'Do nível 9 para o 10 são ' + n(t.nivelPrimeiro + t.nivelAumento * 8) + ' pontos.');
    por(['ecoSubir'], RICO, 'Ao subir de nível, o piloto ganha este número vezes o nível novo.', 'Subir de nível paga mais.', 'Subir de nível paga menos.', (t) => 'Chegar ao nível 10 paga ' + n(t.ecoSubir * 10) + ' moedas.');
    por(PATENTES_NIVEL.map((_, k) => 'patente' + k), CARO, 'O nível em que o piloto recebe esta patente.', 'A patente chega mais tarde.', 'A patente chega mais cedo.');
    por(['cxPorDia'], RICO, 'Quantas caixas o jogador pode ganhar em partidas no mesmo dia. As de subir de nível e as do prêmio do dia não contam.', 'Jogar muito no mesmo dia rende mais caixas.', 'Rende menos caixas por dia.');
    por(['cxPecaSobra'], RICO, 'Quando não falta mais peça de nenhum caça, cada peça da caixa vira moedas.', 'A caixa vale mais para quem já tem tudo.', 'A caixa vale menos para quem já tem tudo.');
    for (const q of ['Comum', 'Rara', 'Lendaria']) {
      por(['cx' + q + 'MoedasMin', 'cx' + q + 'MoedasMax'], RICO, 'A caixa traz uma quantia sorteada entre os dois valores.', 'A caixa traz mais moedas.', 'A caixa traz menos moedas.');
      por(['cx' + q + 'PecasMin', 'cx' + q + 'PecasMax'], RICO, 'A caixa traz uma quantidade de peças sorteada entre os dois valores, sempre de caças que ainda faltam.', 'Os caças saem mais depressa.', 'Os caças demoram mais.');
      por(['cx' + q + 'Extra'], RICO, 'A chance de a caixa trazer também uma pintura ou uma foto de perfil nova.', 'O extra aparece mais vezes.', 'O extra aparece menos vezes.');
      por(['cx' + q + 'Garante'], CARO, 'Depois de tantas caixas seguidas sem extra, a próxima traz um com certeza.', 'A garantia demora mais.', 'A garantia chega mais cedo.');
    }
    por(['cxSobrevComum', 'cxSobrevRara'], CARO, 'Quantos níveis passar numa partida de sobrevivência para ganhar a caixa.', 'É preciso ir mais longe.', 'A caixa sai mais cedo.');
    por(['cxNivelRara', 'cxNivelLendaria'], CARO, 'Todo nível novo dá uma caixa. De tantos em tantos níveis, ela é desta.', 'A caixa boa aparece menos.', 'A caixa boa aparece mais.');
    por(['dia1', 'dia2', 'dia3', 'dia4', 'dia5', 'dia6', 'dia7'], RICO, 'O que o jogador recebe neste passo do prêmio do dia.', 'Voltar todo dia rende mais.', 'Voltar todo dia rende menos.');
    por(['desafio1', 'desafio2', 'desafio3'], RICO, 'As moedas de cada um dos três desafios do dia. Quem faz os três ganha também uma caixa rara.', 'O desafio paga mais.', 'O desafio paga menos.');
    por(['melhoraGanho'], RICO, 'Quanto cada nível de melhoria deixa o caça mais forte naquilo.', 'Melhorar o caça faz mais diferença.', 'Melhorar o caça faz menos diferença.', (t) => 'Com o motor no nível 5, o caça fica ' + n(t.melhoraGanho * 5, 1) + '% mais rápido.');
    por(['melhora1', 'melhora2', 'melhora3', 'melhora4', 'melhora5'], CARO, 'O preço deste nível no F-16D. Nos outros caças ele sobe aos poucos.', 'Melhorar custa mais.', 'Melhorar custa menos.', (t) => 'Um caça inteiro, com tudo no 5, custa ' + n(6 * (t.melhora1 + t.melhora2 + t.melhora3 + t.melhora4 + t.melhora5)) + ' moedas no F-16D.');
    por(['melhoraDegrau'], CARO, 'Quanto a melhoria encarece de um caça para o seguinte da lista.', 'Os caças do fim da lista ficam caros de melhorar.', 'Todos ficam com preços parecidos.');
    por(['onlineForca'], { tipo: 'neutro', texto: '◆ Com 0, todos os caças são iguais no online' }, 'No jogo online contra outras pessoas, quanto da vantagem dos caças melhores vale. 100% é a força inteira.', 'Quem tem caça melhor leva vantagem sobre os outros.', 'A partida fica mais justa. Com 0, só a pontaria decide.');
    por(PINTURAS_PRECO.map((x) => 'tinta_' + x[0]), CARO, 'O preço da pintura no hangar. Ela também pode sair de uma caixa.', 'Fica mais difícil de comprar.', 'Fica mais fácil de comprar.');
    por(['velhoAbate', 'velhoEstrela', 'velhoTeto'], RICO, 'Quem já jogava antes recebe estas moedas uma vez, pelo que já fez.', 'Começa com mais dinheiro.', 'Começa com menos dinheiro.');
    por(['inicioCaixas'], RICO, 'Todo piloto novo começa com estas caixas para abrir.', 'O começo rende mais.', 'O começo rende menos.');
    for (const [id, nome] of CACAS_PROGRESSO) {
      por([id + '_preco'], CARO, 'O preço sem nenhuma peça. Cada peça juntada desconta a sua parte, e com todas ele sai de graça.', 'Demora mais para comprar.', 'Dá para comprar mais cedo.', (t) => (t[id + '_pecas'] > 0 ? 'Com metade das peças, sai por ' + n(t[id + '_preco'] / 2) + ' moedas.' : 'Todos começam com ele.'));
      por([id + '_pecas'], CARO, 'Quantas peças montam o ' + nome + ' sem gastar moedas.', 'Demora mais para montar.', 'Monta mais depressa.');
      por([id + '_nivel'], CARO, 'O nível do piloto para poder comprar com moedas. Montado com todas as peças, vale em qualquer nível.', 'Só libera mais tarde.', 'Libera mais cedo.');
      por([id + '_vel'], MAIOR, 'Quanto da velocidade máxima e do arranque da tabela de voo este caça tem.', 'Mais rápido.', 'Mais lento.', (t) => 'A máxima fica em ' + n(t.velMaxima * t[id + '_vel'] / 100) + ' km/h.');
      por([id + '_curva'], MAIOR, 'Quanto da curva e do giro das asas da tabela de voo este caça tem.', 'Vira mais depressa.', 'Vira mais devagar.', (t) => 'Na velocidade normal, vira ' + n(t.curvaNormal * t[id + '_curva'] / 100, 1) + '° por segundo.');
      por([id + '_casco'], MAIOR, 'Quanto o caça aguenta. O dano que ele recebe é dividido por este número.', 'Aguenta mais tiros e mísseis.', 'Aguenta menos.', (t) => 'Um golpe que tiraria 50% tira ' + n(5000 / t[id + '_casco'], 1) + '%.');
      por([id + '_tiro'], MAIOR, 'A força do tiro da metralhadora deste caça.', 'Derruba com menos tiros.', 'Precisa de mais tiros.', (t) => 'Cada tiro tira ' + n(t.danoTiro * t[id + '_tiro'] / 100, 2) + '%.');
      por([id + '_radar'], MAIOR, 'A rapidez para travar o míssil teleguiado.', 'O míssil trava mais depressa.', 'O míssil demora mais para travar.', (t) => 'Trava em ' + n(t.missilTempo * 100 / t[id + '_radar'], 2) + ' s.');
      por([id + '_misseis'], MAIOR, 'Quantos mísseis teleguiados ele leva além da quantidade normal.', 'Mais mísseis.', 'Menos mísseis.', (t) => 'Leva ' + n(t.missilQtd + t[id + '_misseis']) + ' ao todo.');
      por([id + '_trava'], MAIOR, 'A que distância o míssil dele trava num inimigo, sem nenhuma melhoria.', 'Lança de mais longe.', 'Precisa chegar mais perto.', (t) => 'Com a melhoria Míssil no 5, trava a ' + n(t[id + '_trava'] + 5 * t[id + '_travaMais'], 2) + ' km.');
      por([id + '_travaMais'], MAIOR, 'Quantos quilômetros cada nível da melhoria Míssil soma à trava.', 'Melhorar o míssil faz mais diferença.', 'Melhorar o míssil faz menos diferença.');
      por([id + '_mvel'], MAIOR, 'A velocidade do míssil dele: 100% é a da tabela de voo. A curva do míssil cresce junto, para ele não passar direto.', 'Chega mais rápido, e o inimigo tem menos tempo para fugir.', 'O inimigo tem mais tempo para fugir.', (t) => 'Voa a ' + n(t.missilVel * t[id + '_mvel'] / 100) + ' km/h.');
      por([id + '_flares'], MAIOR, 'Quantas salvas de flares ele leva além da quantidade normal.', 'Escapa de mais mísseis.', 'Escapa de menos mísseis.', (t) => 'Leva ' + n(t.flaresQtd + t[id + '_flares']) + ' ao todo.');
    }
    return r;
  }
  const AJUDA = {
    velNormal: [DEPENDE, 'A velocidade do caça sem apertar acelerar nem frear. Todos os caças voam nela.',
      'Chega mais rápido na briga, mas a curva fica mais aberta e sobra menos tempo para mirar.',
      'A curva fica mais fechada e sobra mais tempo para mirar, mas fica mais fácil de ser alcançado.',
      (t) => `O caça anda ${n(t.velNormal / 3.6)} m a cada segundo.`],
    velMaxima: [MAIOR, 'A velocidade que o caça alcança segurando o acelerador. Gasta gasolina.',
      'Alcança e foge melhor.', 'Acelerar ajuda menos a fugir ou a alcançar alguém.',
      (t) => `O caça anda ${n(t.velMaxima / 3.6)} m a cada segundo.`],
    tempoMaxima: [MENOR, 'Quantos segundos de acelerador apertado para ir da velocidade normal até a máxima. É a força do motor.',
      'Demora mais para ganhar velocidade.', 'O arranque fica mais forte.',
      (t) => `Chegar na máxima gasta ${n(Math.min(100, t.tempoMaxima / t.gasolinaDura * 100))}% da gasolina.`],
    velMinima: [DEPENDE, 'A velocidade mais baixa a que o caça chega segurando o freio.',
      'Freia menos, e fica mais longe de estolar.', 'Dá para frear mais e deixar o inimigo passar, mas pode estolar.',
      (t) => (t.velMinima < t.velEstol ? 'Com estes valores, segurar o freio até o fim faz o caça estolar.' : 'Com estes valores, segurar o freio não faz o caça estolar.')],
    tempoFreada: [MENOR, 'Quantos segundos de freio para cair de 1.500 km/h até a velocidade mínima. É a força do freio.',
      'O freio fica mais fraco.', 'O caça freia mais de repente.'],
    tempoVoltaFreio: [MENOR, 'Depois de soltar o freio, quantos segundos o caça leva da velocidade mínima até a normal.',
      'Fica devagar por mais tempo depois de frear.', 'Recupera a velocidade mais rápido.'],
    tempoVoltaMaxima: [MAIOR, 'Depois de soltar o acelerador, quantos segundos o caça leva da velocidade máxima até a normal.',
      'Segura a velocidade por mais tempo, sem gastar gasolina.', 'Perde a velocidade logo depois de soltar o acelerador.'],
    velEstol: [MENOR, 'Abaixo desta velocidade, as asas do seu caça não seguram: o nariz cai e ele afunda até ganhar velocidade de novo.',
      'Estola mais cedo.', 'Dá para voar bem mais devagar sem cair.',
      (t) => `A curva de todos os caças começa a enfraquecer abaixo de ${n(t.velEstol * 1.8)} km/h.`],
    gasolinaDura: [MAIOR, 'Quantos segundos o tanque cheio aguenta com o acelerador apertado. Voar normal e frear não gastam gasolina.',
      'Acelera por mais tempo.', 'A gasolina acaba mais rápido.'],
    gasolinaEnche: [MENOR, 'Quantos segundos a gasolina leva para encher do zero, com o acelerador solto.',
      'Demora mais para poder acelerar de novo.', 'A gasolina volta mais rápido.',
      (t) => `Enche ${n(100 / t.gasolinaEnche, 1)}% por segundo.`],
    curvaNormal: [MAIOR, 'Quantos graus o nariz do caça gira em 1 segundo, com o manche todo puxado, na velocidade normal. Uma volta completa tem 360°. Mais devagar ele vira um pouco mais; mais rápido, menos.',
      'Vira mais rápido e faz curvas mais fechadas: fica mais fácil mirar e fugir de míssil.', 'O caça fica pesado e demora mais para virar.',
      (t) => `Uma volta completa leva ${umaVolta(t.curvaNormal)}, num círculo de ${n(raioCurva(t.velNormal, t.curvaNormal))} m de raio.`],
    curvaMaxima: [MAIOR, 'O mesmo giro do nariz, mas na velocidade máxima. Entre a normal e a máxima, o valor vai mudando aos poucos.',
      'O caça continua virando bem mesmo muito rápido.', 'Em alta velocidade ele fica travado: acelerar passa a atrapalhar a curva.',
      (t) => `Uma volta completa leva ${umaVolta(t.curvaMaxima)}, num círculo de ${n(raioCurva(t.velMaxima, t.curvaMaxima))} m de raio.`],
    rolagemNormal: [MAIOR, 'Quantos graus as asas inclinam em 1 segundo, com o manche todo para o lado, na velocidade normal. É o giro do caça em volta dele mesmo.',
      'Começa as curvas mais depressa. Alto demais, fica difícil de controlar.', 'Demora mais para inclinar e começar a curva.',
      (t) => `Um giro completo das asas leva ${umaVolta(t.rolagemNormal)}.`],
    rolagemMaxima: [MAIOR, 'O mesmo giro das asas, mas na velocidade máxima.',
      'O caça continua ágil em alta velocidade.', 'Em alta velocidade ele demora mais para inclinar.',
      (t) => `Um giro completo das asas leva ${umaVolta(t.rolagemMaxima)}.`],

    circuloVazio: [MAIOR, 'O círculo tracejado do meio da tela. Para travar o míssil teleguiado, o inimigo precisa entrar nele; é aí também que a assistência suave começa. Os caças do computador usam o mesmo círculo. Nas missões, ele só aparece com um caça inimigo no ar.',
      'Fica mais fácil pegar alguém no círculo, para você e para eles.', 'É preciso mirar com mais precisão para travar.',
      (t) => `Ocupa ${n(t.circuloVazio / 7 * 100)}% da altura da tela.`],
    circuloComAlvo: [MAIOR, 'O tamanho do círculo depois que um inimigo entra nele. Enquanto o inimigo seguir aqui dentro, a trava continua contando.',
      'Fica mais difícil o inimigo escapar da trava.', 'O inimigo escapa da trava com mais facilidade. Não pode ser menor que o círculo vazio.'],
    cruz: [DESENHO, 'A cruz no meio da tela. Não muda para onde os tiros vão nem a dificuldade de acertar.',
      'Fica mais fácil de ver, mas cobre mais a tela.', 'Atrapalha menos a visão, mas some mais no meio da ação.'],
    quadradoLargura: [DESENHO, 'Largura do quadrado azul em volta dos inimigos a até 2,5 km. Não muda a dificuldade de acertar.',
      'Fica mais fácil de ver, mas cobre mais o caça.', 'Mostra mais o caça, mas chama menos atenção.'],
    quadradoAltura: [DESENHO, 'Altura do quadrado azul em volta dos inimigos a até 2,5 km.',
      'Fica mais fácil de ver, mas cobre mais o caça.', 'Mostra mais o caça, mas chama menos atenção.'],
    quadradoLongeLargura: [DESENHO, 'Largura do quadrado azul dos inimigos a mais de 2,5 km.',
      'Fica mais fácil achar quem está longe, mas embola quando vêm vários juntos.', 'Embola menos, mas fica mais difícil achar quem está longe.'],
    quadradoLongeAltura: [DESENHO, 'Altura do quadrado azul dos inimigos a mais de 2,5 km.',
      'Fica mais fácil achar quem está longe, mas embola quando vêm vários juntos.', 'Embola menos, mas fica mais difícil achar quem está longe.'],
    quadradoVerdeLargura: [DESENHO, 'Largura do quadrado verde em volta dos companheiros de equipe.',
      'Fica mais fácil achar os companheiros, mas cobre mais a tela.', 'Atrapalha menos, mas fica mais difícil achar os companheiros.'],
    quadradoVerdeAltura: [DESENHO, 'Altura do quadrado verde em volta dos companheiros de equipe.',
      'Fica mais fácil achar os companheiros, mas cobre mais a tela.', 'Atrapalha menos, mas fica mais difícil achar os companheiros.'],
    assistSuave: [MAIS_AJUDA, 'Com um inimigo dentro do círculo, o nariz do seu caça vai sozinho até ele. Este número é o limite dessa ajuda: quantos graus por segundo ela pode girar o nariz. Só você tem essa ajuda.',
      'O caça centraliza no inimigo com mais força, e sobra menos controle para o seu manche.', 'A ajuda fica mais fraca. Com 0, ela desliga.',
      (t) => `É ${n(t.assistSuave / t.curvaNormal * 100)}% da curva normal do caça.`],
    assistSuaveRapidez: [MAIS_AJUDA, 'O quanto do desvio a assistência suave corrige em 1 segundo. Quanto mais perto do centro, mais suave ela fica.',
      'Chega ao centro mais depressa.', 'Vai ao centro bem devagar.',
      (t) => `Com o inimigo a 10° do nariz, ela gira ${n(Math.min(10 * t.assistSuaveRapidez, t.assistSuave), 1)}°/s; a 2°, gira ${n(Math.min(2 * t.assistSuaveRapidez, t.assistSuave), 1)}°/s.`],
    assistDistancia: [MAIS_AJUDA, 'Até que distância a assistência suave puxa o nariz do seu caça para o inimigo que está no círculo. Não depende do míssil.',
      'Ajuda a mirar de mais longe.', 'Só ajuda a mirar de perto.'],
    assistForte: [MAIS_AJUDA, 'Com a metralhadora travada, o nariz segue sozinho o ponto onde os tiros vão encontrar o inimigo. Este número é o limite dessa força. Os caças do computador também têm.',
      'A mira fica mais grudada no alvo, a sua e a deles.', 'Fica mais fácil o alvo escapar da mira travada. Com 0, ela desliga.',
      (t) => `É ${n(t.assistForte / t.curvaNormal * 100)}% da curva normal do caça.`],
    assistForteRapidez: [MAIS_AJUDA, 'O quanto do desvio a assistência forte corrige em 1 segundo. Quanto mais perto do centro, mais suave ela fica.',
      'A mira volta ao alvo mais depressa.', 'A mira volta ao alvo mais devagar.',
      (t) => `Com o alvo a 5° do nariz, ela gira ${n(Math.min(5 * t.assistForteRapidez, t.assistForte), 1)}°/s; a 1°, gira ${n(Math.min(t.assistForteRapidez, t.assistForte), 1)}°/s.`],
    travaForca: [MAIS_AJUDA, 'Com a mira travada, o quanto o nariz do seu caça gruda no inimigo: é a parte da assistência forte que vale para você. Os caças do computador continuam com ela inteira.',
      'O nariz gruda mais, e o inimigo quase não escapa.', 'O inimigo que foge na curva escapa mais da mira, e você precisa ajudar com o manche. Com 0, ela desliga.',
      (t) => (t.travaForca > 0 && t.assistForte > 0 ? `Quando o inimigo sai da cruz, o nariz volta a ele em uns ${n(2.3 / (t.assistForteRapidez * t.travaForca / 100), 1)} s.` : 'Desligada: só o seu manche segura a mira no inimigo.')],
    miraTempo: [MENOR, 'Quantos segundos é preciso ficar atrás do inimigo, com a cruz em cima dele, para a metralhadora travar. Vale também para os caças do computador.',
      'Demora mais para travar.', 'Trava quase na hora.'],
    miraDistancia: [MAIOR, 'A maior distância em que a metralhadora trava. Os caças do computador também só atiram até aqui.',
      'Trava de mais longe, e os caças do computador atiram de mais longe.', 'É preciso chegar mais perto.',
      (t) => (alcanceTiro(t) < t.miraDistancia ? `Atenção: com estes valores, os tiros só chegam a ${n(alcanceTiro(t))} m, antes da distância da trava.` : `Os tiros chegam a ${n(alcanceTiro(t))} m com o caça na velocidade normal.`)],
    miraSolta: [MAIOR, 'Com a mira travada, se o inimigo se afastar mais que esta distância, a trava solta. Precisa ser maior que a distância para travar.',
      'O inimigo precisa ir mais longe para escapar.', 'A trava solta com mais facilidade.'],
    miraDesvio: [MAIOR, 'Com a mira travada, se o ponto onde os tiros vão encontrar o inimigo sair mais que estes graus do nariz, a trava solta. É assim que puxar o manche para o lado solta a mira.',
      'Fica mais difícil perder a trava.', 'Uma curva do inimigo já solta a trava.'],

    tirosPorSegundo: [MAIOR, 'Quantos tiros a metralhadora dá em 1 segundo. Os caças do computador atiram no mesmo ritmo.',
      'Mais tiros no ar e mais dano por segundo.', 'Atira mais devagar e dá menos dano por segundo.'],
    tiroVel: [MAIOR, 'A velocidade que o tiro ganha ao sair do caça. Ela é somada à velocidade do próprio caça.',
      'O tiro chega mais depressa, fica mais fácil acertar quem se mexe e ele vai mais longe.', 'É preciso mirar mais à frente do alvo, e o tiro alcança menos.',
      (t) => `Com o caça na velocidade normal, o tiro sai a ${n(t.velNormal + t.tiroVel)} km/h.`],
    danoTiro: [MAIOR, 'Quanto da vida cada tiro tira, seja de quem for. Todo caça tem 100% de vida. No seu tiro, entra ainda a Força do seu tiro, logo abaixo.',
      'Derruba mais rápido, e você também cai mais rápido (veja Dano que você recebe deles, nos pilotos).', 'As brigas duram mais.',
      (t) => `${n(t.tirosPorSegundo, 1)} tiros por segundo × ${n(t.danoTiro, 1)}% = ${n(t.tirosPorSegundo * t.danoTiro, 1)}% por segundo: acertando tudo, derruba em ${n(100 / (t.tirosPorSegundo * t.danoTiro), 1)} s.`],
    forcaTiro: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quanto do Dano por tiro o seu tiro tira dos inimigos. Só vale para a sua metralhadora: os tiros dos outros caças, os mísseis e os foguetes não mudam. Nas missões, só muda contra os caças: o que está no chão e no mar perde o mesmo de sempre.',
      'Você derruba com menos tiros.', 'Você precisa acertar mais tiros para derrubar.',
      (t) => `Cada tiro seu tira ${n(t.danoTiro * t.forcaTiro / 100, 2)}%: acertando tudo, você derruba em ${n(100 / (t.tirosPorSegundo * t.danoTiro * t.forcaTiro / 100), 1)} s.`],
    tiroBusca: [MAIS_AJUDA, 'Com um inimigo a até tantos graus da cruz, o seu tiro sai sozinho para o ponto onde ele vai estar quando a bala chegar. É só manter a cruz em cima dele. Só vale para você. Nas missões, é também o tamanho do anel da mira, onde o míssil normal já sai apontado para o alvo.',
      'Acerta mesmo com a cruz mais longe do inimigo.', 'É preciso mirar mais perto dele. Com 0, a ajuda desliga e você tem de mirar à frente.',
      (t) => (t.tiroBusca > 0 ? `Num celular, é um inimigo a até ${n(7 * Math.tan(t.tiroBusca * Math.PI / 180) / (2 * Math.tan(32 * Math.PI / 180)), 1)} cm da cruz.` : 'A ajuda está desligada.')],
    alvoTamanho: [MAIS_AJUDA, 'O tamanho dos inimigos na conta do acerto, só para o seu tiro. 100% é o tamanho de verdade. O desenho deles não muda.',
      'Tiros que passam raspando também acertam.', 'Só acerta quem mira bem no meio.'],
    tiroVoo: [MAIOR, 'Quantos segundos o tiro voa antes de sumir. Junto com a velocidade, define até onde ele chega.',
      'O tiro chega mais longe.', 'O tiro some antes e pode não chegar em quem está longe.',
      (t) => `Os tiros chegam a ${n(alcanceTiro(t))} m com o caça na velocidade normal.`],
    zoomTiro: [DEPENDE, 'Quanto a câmera aproxima enquanto você segura a metralhadora. Com 0, não aproxima.',
      'O alvo fica maior na tela, mas você vê menos em volta.', 'Você vê mais em volta, mas o alvo fica menor.',
      (t) => `A câmera fica ${n(1 + t.zoomTiro / 100, 1)} vez mais perto.`],

    missilTempo: [MENOR, 'Quantos segundos o inimigo precisa ficar dentro do círculo para o míssil travar. Vale também para eles contra você.',
      'Demora mais para travar, e fica mais fácil fugir do círculo.', 'Trava quase na hora, para todos.'],
    missilAlcance: [MAIOR, 'Cada caça trava o míssil a uma distância diferente, que está na página Progresso e cresce com a melhoria Míssil. Este número aumenta ou diminui a de todos os seus caças neste jogo. É também o círculo de dentro do radar.',
      'Trava de mais longe.', 'É preciso chegar mais perto para lançar.', (t) => `Um caça que trava a 2 km passa a travar a ${n(2 * t.missilAlcance / 100, 2)} km.`],
    missilOnline: [MAIOR, 'Jogando online, o míssil de todo mundo trava a esta distância, qualquer que seja o caça.',
      'Todos travam de mais longe.', 'Todos precisam chegar mais perto para lançar.'],
    missilVel: [DEPENDE, 'A velocidade máxima do míssil do F-16D, dos caças do computador e dos lançadores do chão. O dos outros caças é mais rápido, conforme a página Progresso, e a curva dele cresce junto.',
      'Chega mais rápido e sobra menos tempo para reagir, mas a curva fica mais aberta e ele passa direto com mais facilidade.', 'Dá mais tempo para fugir, mas a curva dele fica mais fechada.',
      (t) => `Anda ${n(t.missilVel / 3.6)} m a cada segundo.`],
    missilTempoVel: [MENOR, 'Quantos segundos o míssil leva para sair da velocidade do caça até a velocidade máxima dele.',
      'Sai mais devagar, e dá mais tempo para reagir.', 'Dispara quase na velocidade máxima.'],
    missilCurva: [MAIOR, 'Quantos graus o míssil consegue virar em 1 segundo para ir atrás do alvo. É a força de perseguição dele. Se o alvo sair 75° da frente do míssil, ele perde a trava e segue reto.',
      'Fica mais difícil de despistar: acompanha melhor as curvas e acerta mais.', 'Faz curvas abertas: uma curva fechada do alvo faz ele passar direto.',
      (t) => { const m = raioCurva(t.missilVel, t.missilCurva), c = raioCurva(t.velNormal, t.curvaNormal); return `O míssil vira num círculo de ${n(m)} m de raio, e o caça na velocidade normal, de ${n(c)} m. ` + (m > c ? 'O caça vira mais fechado: por isso uma curva forte consegue despistar.' : 'O míssil vira mais fechado que o caça: só a curva quase não despista.'); }],
    missilMeu: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quanto o seu míssil calcula o ponto onde vai encontrar o inimigo. Com 0%, ele é igual ao dos caças do computador: mira sempre um pouco à frente do inimigo e passa ao lado de quem faz curva. Com 100%, a conta é certa. No jogo online, vale para os mísseis de todas as pessoas.',
      'Fica mais difícil para o inimigo desviar, e o seu míssil acerta mais.', 'O inimigo desvia mais fácil, fazendo curva.',
      () => 'Os flares do inimigo continuam enganando o míssil do mesmo jeito.'],
    missilAr: [MAIOR, 'Quantos segundos o míssil voa antes de explodir sozinho. Junto com a velocidade, define até onde ele persegue.',
      'Persegue por mais tempo e vai mais longe.', 'Explode antes: dá para fugir só ganhando distância.',
      (t) => `Voa até uns ${n(alcanceMissil(t, t.missilVel, t.missilTempoVel, t.missilAr), 1)} km.`],
    missilQtd: [MAIOR, 'Quantos mísseis cada caça leva, o seu e os do computador.',
      'Mais mísseis para todos.', 'Cada míssil passa a valer mais.'],
    missilVolta: [MENOR, 'De quantos em quantos segundos volta 1 míssil, até encher de novo.',
      'Demora mais para ter míssil de novo.', 'Os mísseis voltam mais rápido.'],
    missilDano: [MAIOR, 'Quanto da vida um acerto tira. Todo caça tem 100% de vida.',
      'Derruba com menos acertos, e você também cai com menos.', 'São precisos mais acertos.',
      (t) => acertos(t.missilDano)],

    fogueteVel: [MAIOR, 'A velocidade máxima do míssil normal.',
      'Chega antes, e fica mais fácil acertar quem se mexe.', 'Dá tempo de o alvo sair da frente.',
      (t) => `Anda ${n(t.fogueteVel / 3.6)} m a cada segundo.`],
    fogueteTempoVel: [MENOR, 'Quantos segundos ele leva para sair da velocidade do caça até a velocidade máxima dele.',
      'Sai mais devagar.', 'Dispara quase na velocidade máxima.'],
    fogueteAr: [MAIOR, 'Quantos segundos ele voa antes de explodir sozinho. Junto com a velocidade, define o alcance.',
      'Vai mais longe.', 'Explode antes de chegar em quem está longe.',
      (t) => `Voa até uns ${n(alcanceMissil(t, t.fogueteVel, t.fogueteTempoVel, t.fogueteAr), 1)} km.`],
    fogueteQtd: [MAIOR, 'Quantos mísseis normais cada caça leva, o seu e os do computador.',
      'Mais tiros para todos.', 'Cada um passa a valer mais.'],
    fogueteVolta: [MENOR, 'De quantos em quantos segundos volta 1, até encher de novo.',
      'Demora mais para ter de novo.', 'Voltam mais rápido.'],
    fogueteDano: [MAIOR, 'Quanto da vida um acerto tira. Todo caça tem 100% de vida.',
      'Derruba com menos acertos, e você também cai com menos.', 'São precisos mais acertos.',
      (t) => acertos(t.fogueteDano)],

    flaresQtd: [MAIOR, 'Quantas vezes cada caça pode soltar flares. Voltam sozinhas, uma por vez, e todas juntas quando o caça renasce.',
      'Mais chances de escapar dos mísseis, para você e para eles.', 'Cada salva precisa ser usada na hora certa. Com 0, ninguém tem.'],
    flaresAlcance: [MAIOR, 'Os flares só enganam um míssil que já está perto. Este número é essa distância: mais longe que isso, a salva é desperdiçada.',
      'Funcionam mais cedo.', 'É preciso esperar o míssil chegar bem perto.'],
    flaresReto: [MAIOR, 'A chance de cada míssil cair nos flares quando você solta sem estar em curva fechada.',
      'Os flares ficam mais eficazes, e os mísseis acertam menos.', 'Os flares falham mais: é preciso fazer a curva junto.'],
    flaresCurva: [MAIOR, 'A mesma chance, soltando em curva fechada: com o manche mais que meio puxado. Para os caças do computador, é quando estão fugindo.',
      'Os flares ficam mais eficazes, e os mísseis acertam menos.', 'Mesmo com a curva, os flares falham mais.'],
    flaresEspera: [MENOR, 'Quantos segundos é preciso esperar depois de uma salva para soltar outra.',
      'Não dá para soltar uma salva logo depois da outra.', 'Dá para soltar salvas seguidas.'],

    danoRecebido: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quanto do dano dos inimigos pega em você. Com 100%, os tiros e mísseis deles tiram de você o mesmo que tiram dos outros caças.',
      'Eles derrubam você mais depressa.', 'Você aguenta mais.',
      (t) => `Cada tiro deles tira ${n(t.danoTiro * t.danoRecebido / 100, 2)}% do seu casco, e cada míssil ${n(Math.min(100, t.missilDano * t.danoRecebido / 100), 1)}%.`],
    atacantes: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantos inimigos podem perseguir você ao mesmo tempo. Os outros ficam dando voltas em volta da briga, sem atirar em você, até sobrar uma vaga.',
      'Vêm mais inimigos em cima de você.', 'Sobra tempo para caçar um de cada vez.'],
    pilotoCurva: [PILOTO_MAIOR, 'Quanto da curva do caça o piloto usa para perseguir alguém. Com 100%, ele vira tanto quanto você com o manche todo puxado.',
      'Ele faz curvas mais fechadas e fica mais difícil de despistar.', 'Ele faz curvas largas e fica fácil entrar atrás dele.'],
    pilotoPrevisao: [PILOTO_MAIOR, 'Quantos segundos à frente o piloto olha para não bater no chão, em morros e em prédios.',
      'Ele sobe antes e quase não bate.', 'Ele bate mais quando persegue alguém rente ao chão: dá para derrubá-lo voando baixo.'],
    evitarTempo: [DEPENDE, 'Quantos segundos à frente o piloto calcula se vai passar perto de outro caça. Se for passar, ele quebra a curva para longe.',
      'Desvia mais cedo e com folga, mas larga o ataque antes.', 'Desvia em cima da hora e ataca por mais tempo. Baixo demais, ele pode bater.'],
    evitarDistancia: [DEPENDE, 'A distância em que o piloto quer passar dos outros caças. Se a conta der menos que isso, ele desvia. Vale para você, inimigos e aliados.',
      'Passa mais longe de todos, mas larga o ataque mais vezes.', 'Passa mais perto e aumenta o risco de batida. Com 0, o desvio desliga e os caças voltam a bater de frente.'],
    pilotoRajada: [PILOTO_MAIOR, 'Quantos tiros o piloto dá de cada vez, antes de parar.',
      'Rajadas mais longas e mais dano.', 'Rajadas mais curtas e menos dano.'],
    pilotoPausa: [PILOTO_MENOR, 'Quantos segundos, em média, ele espera entre uma rajada e outra.',
      'Passa mais tempo sem atirar.', 'Atira quase sem parar.'],
    pilotoPontaria: [PILOTO_MAIOR, 'O quanto o piloto mira à frente do alvo, no ponto onde os tiros vão encontrá-lo. 100% é a conta certa; 0% é mirar onde o alvo está agora, e os tiros passam atrás.',
      'Ele acerta mais, mesmo com você em movimento.', 'Os tiros dele passam mais atrás de você.'],
    pilotoAntecipa: [PILOTO_MAIOR, 'O quanto o piloto conta com a curva que o alvo está fazendo. Com 0%, ele mira como se o alvo fosse seguir reto.',
      'Ele continua acertando mesmo com você em curva.', 'Fazer uma curva já basta para sair dos tiros dele.'],
    pilotoTrava: [PILOTO_MAIOR, 'A que distância o míssil dos pilotos do computador trava, os inimigos e os da sua equipe.',
      'Eles lançam de mais longe.', 'Eles precisam chegar mais perto para lançar.'],
    pilotoEspera: [PILOTO_MENOR, 'Quantos segundos, em média, o piloto espera entre um lançamento e outro, de míssil e de foguete.',
      'Ele lança menos.', 'Ele lança mais seguido.'],
    pilotoMisseis: [PILOTO_MAIOR, 'Quantos mísseis dos pilotos podem estar no ar ao mesmo tempo contra o mesmo alvo.',
      'Vêm vários juntos, e fica mais difícil despistar todos.', 'Vêm menos mísseis de uma vez.'],
    pilotoFuga: [PILOTO_MAIOR, 'O quanto o piloto reage para fugir quando tem alguém colado atrás dele ou um míssil chegando. Com 0%, ele nunca foge.',
      'Ele foge mais depressa, e fica mais difícil mantê-lo na mira.', 'Ele fica mais tempo voando reto na sua frente.'],
    pilotoFogeTiro: [PILOTO_MAIOR, 'O quanto o piloto reage quando os tiros acertam nele: quebra a curva com força para um lado e acelera. Se os tiros continuam acertando, quebra para o outro. Com um míssil chegando, guiado ou normal, ele larga essa fuga e voa como antes. Com 0%, ele não liga para os tiros.',
      'Ele foge quase no primeiro acerto, e é preciso segui-lo com o manche.', 'Ele demora a fugir, e dá para derrubá-lo voando reto.',
      (t) => (t.pilotoFogeTiro > 0 ? `Levando tiro sem parar, ele começa a fugir em uns ${n(50 / t.pilotoFogeTiro, 1)} s.` : 'Ele não foge dos tiros.')],
    pilotoDuraFuga: [PILOTO_MAIOR, 'Quantos segundos, em média, o piloto fica na curva em cada fuga dos tiros. Depois ele volta a voar como antes, e você pode mirar de novo.',
      'Ele fica mais tempo fora da sua mira. O míssil normal lançado no meio da fuga quase sempre erra.', 'Ele volta logo para a sua mira.',
      (t) => `Em cada fuga, ele vira uns ${n(t.curvaNormal * t.pilotoCurvaFuga / 100 * t.pilotoDuraFuga)}°.`],
    pilotoCurvaFuga: [PILOTO_MAIOR, 'Quanto da curva do caça o piloto usa para fugir dos tiros. Com 100%, ele vira tanto quanto você com o manche todo puxado.',
      'A quebra fica mais fechada, e ele sai mais da sua mira.', 'A quebra fica mais aberta e fácil de seguir.'],
    pilotoArranque: [PILOTO_MAIOR, 'Quantos segundos o piloto segura o acelerador em cada fuga dos tiros. É o que mais afasta ele de você.',
      'Ele foge para longe, e você também precisa acelerar.', 'Ele vira, mas continua perto. Com 0, ele foge sem acelerar.',
      (t) => (t.pilotoArranque > 0 ? `Em cada fuga, ele ganha uns ${n(Math.min(t.pilotoArranque / t.tempoMaxima, 1) * (t.velMaxima - t.velNormal))} km/h.` : 'Ele foge sem acelerar.')],
    pilotoFlares: [PILOTO_MAIOR, 'A chance de o piloto soltar flares quando um míssil chega perto dele.',
      'Seus mísseis acertam menos.', 'Seus mísseis acertam mais.'],

    cacasNoNivel: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantos caças inimigos vêm neste nível.',
      'Mais inimigos para enfrentar.', 'O nível fica mais fácil e mais curto.'],
    chegadaIntervalo: [{ tipo: 'dificil', texto: '▼ Menor = jogo mais difícil' }, 'Quantos segundos entre a chegada de um caça e a do próximo, no começo do nível.',
      'Chegam aos poucos: dá para enfrentar um de cada vez.', 'Chegam quase todos juntos.'],
    consertoCasco: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quanto de vida você recupera ao chegar neste nível, até o máximo de 100%.',
      'Você chega com mais vida.', 'Os danos se acumulam de um nível para o outro.'],
    nuvemEsconde: [MAIOR, 'Entrando numa nuvem com um míssil atrás de você, a chance de ele perder o rumo. Cada míssil só é sorteado uma vez.',
      'Entrar na nuvem salva mais vezes.', 'A nuvem ajuda menos. Com 0, ela não esconde.'],
    caixasNoNivel: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quantas caixas de suprimento descem de paraquedas neste nível. Ela aparece em amarelo na tela e no radar; passe por perto para pegar.',
      'Mais chances de se recuperar no meio do nível.', 'Só sobra o conserto de quando você passa de nível. Com 0, não cai nenhuma.'],
    caixaConserto: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quanto de vida a caixa devolve, até o máximo de 100%.',
      'A caixa conserta mais.', 'A caixa conserta menos. Com 0, ela só traz armas.'],
    caixaArmas: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quanto dos mísseis, foguetes e flares gastos volta ao pegar a caixa. 100% enche tudo.',
      'Volta mais munição.', 'Volta menos munição. Com 0, ela só conserta o casco.'],
    caixaTempo: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quantos segundos a caixa fica no ar antes de sumir.',
      'Dá para terminar uma briga e só depois ir buscar.', 'É preciso largar tudo e ir buscar logo.'],
    asesNoNivel: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantos dos caças deste nível são ases: vermelhos, com mais vida e um piloto de 3 níveis à frente. Eles chegam por último.',
      'O nível fica mais difícil e vale mais pontos.', 'Só vêm pilotos comuns. Com 0, nenhum ás.'],
    asVida: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantas vezes a vida de um caça comum o ás tem.',
      'Ele aguenta mais tiros e mísseis.', 'Ele cai mais depressa. Com 1, a vida é igual à dos outros.', (x) => 'Com ' + n(x.asVida, 1) + ', o ás aguenta ' + n(Math.ceil(100 * x.asVida / x.missilDano)) + ' mísseis teleguiados.'],
    asPontos: [{ tipo: 'bom', texto: '▲ Maior = mais pontos' }, 'Pontos que você ganha a mais quando é você que derruba o ás.',
      'Vale mais a pena ir atrás dele.', 'Ele vale quase o mesmo que um caça comum.'],
    duracaoPartida: [DEPENDE, 'Quantos minutos dura a partida. Ganha a equipe com mais pontos.',
      'Partidas mais longas.', 'Partidas mais curtas.'],
    renascerTempo: [MENOR, 'Quantos segundos até voltar para a base depois de cair. Vale para você e para os caças do computador.',
      'Cair custa mais caro.', 'Volta logo para a briga.'],
    renascerProtecao: [MAIOR, 'Quantos segundos nada acerta o caça logo depois de voltar para a base. Vale para você e para os caças do computador.',
      'Mais tempo para sair da base em segurança.', 'Dá para ser acertado logo ao voltar.'],
    flaresVolta: [MENOR, 'De quantos em quantos segundos volta 1 salva de flares, até encher de novo. Vale para você e para os outros caças.',
      'Demora mais para ter flares de novo.', 'Os flares voltam mais rápido.'],
    missaoTempo: [{ tipo: 'bom', texto: '▲ Maior = estrela mais fácil' }, 'Cumprindo a missão em até este tempo, você ganha a estrela do relógio. O tempo não faz perder a missão.',
      'Sobra mais tempo para ganhar a estrela.', 'É preciso ser mais rápido.', (t) => `São ${n(Math.floor(t.missaoTempo / 60))} min${t.missaoTempo % 60 ? ' e ' + n(t.missaoTempo % 60) + ' s' : ''}.`],
    missaoCasco: [{ tipo: 'dificil', texto: '▲ Maior = estrela mais difícil' }, 'Quanto de casco precisa sobrar no fim da missão para ganhar a estrela do casco.',
      'É preciso levar menos tiros.', 'Dá para ganhar a estrela mesmo com o caça bem machucado.'],
    alvoVida: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'A vida de tudo o que fica no chão e no mar: alvos e defesas. 100% é a vida normal de cada um: um caminhão cai com 1 míssil e um cargueiro aguenta uns 4.',
      'Eles aguentam mais tiros e mísseis.', 'Eles explodem mais depressa.'],
    alvoExplosao: [MAIS_AJUDA, 'O seu míssil também machuca o que está em volta de onde ele explode. Este número é até onde chega essa explosão. Perto do centro ela pega quase inteira; na beirada, 30%.',
      'Um míssil no meio do comboio pega vários de uma vez, e errar por pouco também vale.', 'Só machuca quem ele acerta em cheio. Com 0, não pega em mais ninguém.'],
    comboioVel: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'A velocidade dos caminhões na estrada. Se um deles chegar à cidade, a missão falha.',
      'Sobra menos tempo para parar o comboio.', 'Sobra mais tempo.', (t) => `O primeiro caminhão chega à cidade em uns ${n(5000 / (t.comboioVel / 3.6) / 60, 1)} min.`],
    escoltaVida: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quantas vezes a vida de um caça o avião de carga tem. Se ele cair, a missão falha.',
      'Ele aguenta mais ataques.', 'Ele cai mais depressa: é preciso chegar logo nos inimigos.'],
    escoltaVel: [DEPENDE, 'A velocidade do avião de carga. Ele voa reto, uns 35 km, até sair da região.',
      'A viagem acaba antes, mas é mais difícil ficar perto dele.', 'A viagem demora mais.', (t) => `A viagem inteira leva ${n(35000 / (t.escoltaVel / 3.6) / 60, 1)} min.`],
    missaoCacas: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantos caças inimigos aparecem durante a missão. Com 0, só as defesas do chão.',
      'Mais caças para enfrentar.', 'A missão fica mais calma.'],
    missaoJuntos: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantos caças vêm de cada vez. Os próximos só chegam depois que estes caem.',
      'Vêm mais caças juntos.', 'Dá para enfrentar um de cada vez.'],
    missaoCalma: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quantos segundos, no começo da missão, as defesas ficam sem atirar em você.',
      'Dá mais tempo de escolher por onde atacar.', 'Elas atiram assim que você chega perto.'],
    canhaoAlcance: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'A distância em que os canhões do chão e dos navios começam a atirar em você.',
      'Atiram de mais longe.', 'Só atiram com você bem perto.'],
    canhaoRajada: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantos tiros o canhão dá de cada vez, antes de parar.',
      'Rajadas mais longas e mais dano.', 'Rajadas mais curtas e menos dano.'],
    canhaoPausa: [{ tipo: 'dificil', texto: '▼ Menor = jogo mais difícil' }, 'Quantos segundos, em média, o canhão espera entre uma rajada e outra.',
      'Fica mais tempo sem atirar.', 'Atira quase sem parar.'],
    canhaoPontaria: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'O quanto o canhão mira à sua frente, no ponto onde os tiros vão encontrar você. 100% é a conta certa; 0% é mirar onde você está agora.',
      'Acerta mais, mesmo com você passando rápido.', 'Os tiros passam mais atrás de você.'],
    canhaoDano: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quanto cada tiro de canhão tira, antes da conta do "Dano que você recebe deles".',
      'Cada tiro machuca mais.', 'Cada tiro machuca menos.', (t) => `Cada tiro tira ${n(t.canhaoDano * t.danoRecebido / 100, 1)}% do seu casco.`],
    lancadorAlcance: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'A distância em que os lançadores do chão e dos navios soltam mísseis em você.',
      'Lançam de mais longe.', 'Só lançam com você perto.'],
    lancadorEspera: [{ tipo: 'dificil', texto: '▼ Menor = jogo mais difícil' }, 'Quantos segundos, em média, um lançador espera entre um míssil e outro.',
      'Lançam menos.', 'Lançam mais seguido.'],
    lancadorNoAr: [{ tipo: 'dificil', texto: '▲ Maior = jogo mais difícil' }, 'Quantos mísseis do chão podem estar atrás de você ao mesmo tempo.',
      'Vêm vários juntos, e fica mais difícil despistar todos.', 'Vêm menos de uma vez. Com 0, os lançadores não atiram.'],
    radarAltura: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Voando mais baixo que esta altura, o radar do inimigo não vê você, e os lançadores não atiram. Atrás de um morro também não.',
      'Dá para voar mais alto sem ser visto.', 'É preciso voar rente ao chão para se esconder. Com 0, ele vê você em qualquer altura.'],
    radarTempo: [{ tipo: 'bom', texto: '▲ Maior = jogo mais fácil' }, 'Quantos segundos o radar precisa ficar vendo você até os lançadores poderem atirar.',
      'Dá para subir um pouco, atacar e descer de novo sem levar míssil.', 'Os mísseis saem quase na hora.'],
    radioSilencio: [{ tipo: 'neutro', texto: '◆ Maior = rádio fala menos' }, 'Depois de uma fala do rádio, quantos segundos ele fica quieto. Só os avisos mais importantes, como o seu avião muito danificado, furam esse silêncio.',
      'O rádio fala menos.', 'O rádio fala mais.'],
    ...ajudaDoProgresso(),
    radarAlcance: [DEPENDE, 'A distância que a borda do radar representa. Quem está mais longe aparece na borda, mais apagado, só para mostrar o lado.',
      'Mostra caças mais longe, mas eles ficam mais juntos no centro.', 'Mostra melhor quem está perto, mas enxerga menos longe.'],
  };

  const ehItem = (i) => typeof i !== 'string';
  const ITENS = GRUPOS.flatMap((g) => g.itens).filter(ehItem);
  for (const i of ITENS) {
    const [selo, como, mais, menos, exemplo] = AJUDA[i.id];
    Object.assign(i, { selo, como, mais, menos, exemplo });
  }
  const dadosDe = (modo) => MODOS.find((m) => m.id === modo) || MODOS[0];
  // as categorias de um jogo (e, dizendo o nível, só as daquele nível), com o que vale nele
  const gruposDe = (modo, nivel) => GRUPOS.filter((g) => (modo === 'progresso' ? !!g.modos && g.modos.includes(modo) : !g.modos || g.modos.includes(modo)))
    .map((g) => Object.assign({}, g, { nota: (g.notas && g.notas[modo]) || g.nota, itens: g.itens.filter((i) => !ehItem(i) || ((!i.modos || i.modos.includes(modo)) && (!nivel || !i.niveis || i.niveis.includes(nivel)))) }));
  function padraoDe(i, modo, nivel) {
    const p = typeof i.padrao === 'object' ? i.padrao[modo] : i.padrao;
    return typeof p === 'function' ? p(nivel) : p;
  }

  // o que foi mudado na tabela, só os valores válidos e diferentes do padrão
  function ler() {
    let guardados = {};
    try { guardados = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { /* sem armazenamento ou texto inválido */ }
    const r = {};
    for (const m of MODOS) {
      r[m.id] = {};
      for (let n = 1; n <= m.niveis; n++) {
        const g = (guardados[m.id] || {})[n] || {}, novos = {};
        for (const i of ITENS) {
          const x = g[i.id];
          if (i.niveis && !i.niveis.includes(n)) continue;
          if (Number.isFinite(x) && x >= i.min && x <= i.max && x !== padraoDe(i, m.id, n)) novos[i.id] = x;
        }
        r[m.id][n] = novos;
      }
    }
    return r;
  }
  function salvar(novos) {
    try { localStorage.setItem(CHAVE, JSON.stringify(novos)); return true; } catch (e) { return false; }
  }
  const temMudancas = () => Object.values(ler()).some((m) => Object.values(m).some((n) => Object.keys(n).length));
  // os valores de um jogo e nível: os padrões, mais o que foi mudado, mais as regras que não deixam o jogo quebrar.
  // Depois do último nível, vale o que está nele.
  // mudancas (jogando online): o que quem criou a sala mudou na tabela dele; vale no lugar do que foi mudado neste navegador.
  function valores(modo, nivel, mudancas) {
    const m = dadosDe(modo), n = Math.min(m.niveis, Math.max(1, nivel || 1));
    const r = {};
    for (const i of ITENS) r[i.id] = padraoDe(i, m.id, n);
    if (mudancas) { for (const i of ITENS) { const x = mudancas[i.id]; if (Number.isFinite(x) && x >= i.min && x <= i.max && !(i.niveis && !i.niveis.includes(n))) r[i.id] = x; } }
    else Object.assign(r, ler()[m.id][n]);
    r.velNormal = Math.max(r.velNormal, r.velMinima + 10);
    r.velMaxima = Math.max(r.velMaxima, r.velNormal + 10);
    r.circuloComAlvo = Math.max(r.circuloComAlvo, r.circuloVazio);
    r.miraSolta = Math.max(r.miraSolta, r.miraDistancia + 100);
    return r;
  }
  return { CHAVE, MODOS, gruposDe, padraoDe, ler, salvar, temMudancas, valores, CACAS_PROGRESSO, PATENTES_NIVEL, PINTURAS_PRECO };
})();
