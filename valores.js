// Todos os valores de referência do jogo, num lugar só. Cada jogo tem os seus, e na sobrevivência cada nível tem os dele.
// São iguais para todo mundo: a página em que cada um mudava os seus saiu do jogo em 31/12/2026, e o que ela deixou guardado no aparelho não vale mais.
// Ao mudar este arquivo, suba o número de ?v= no index.html (nos dois lugares): o service worker guarda os arquivos pelo nome.
// Os tamanhos em cm são os de um celular comum, com a tela deitada de 7 cm de altura.
globalThis.VOO_TABELA = (() => {
  const MODOS = [
    { id: 'sobrevivencia', nome: 'Sobrevivência', niveis: 15 },
    { id: 'equipe', nome: 'Mata-mata 5 × 5', niveis: 1 },
    { id: 'missoes', nome: 'Missões', niveis: 6, nomes: ['Comboio', 'Base na mata', 'Caça aos navios', 'Escolta', 'Cânions', 'Porta-aviões'] },
    { id: 'livre', nome: 'Voo livre', niveis: 1 },
    // o dinheiro, os níveis, as caixas e os preços: valem para o jogo todo
    { id: 'progresso', nome: 'Progresso', niveis: 1 },
  ];
  const COMBATE = ['sobrevivencia', 'equipe', 'missoes'];
  // padrao: um número, uma conta com o nível ou { jogo: um dos dois }. min e max: entre quanto e quanto ele faz sentido (um teste confere).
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
    // (as medidas de verdade, com as fontes, estão em "medidas reais.md": um caça leve corre uns 400 m e sai do chão perto de 300 km/h)
    { id: 'decolagem', titulo: 'Decolagem', itens: [
      v('decolaForca', 'Força do motor na pista', 'm/s²', 10, 2, 30),
      v('decolaPuxar', 'Dá para levantar o nariz a partir de', 'km/h', 270, 100, 600),
      v('decolaSai', 'Sai do chão a', 'km/h', 300, 120, 700),
      v('decolaEspera', 'Parado, decola sozinho depois de', 's', 15, 3, 60),
      v('decolaSolta', 'Mexendo no manche, o voo é da pessoa a partir de', 'm', 60, 20, 400),
      v('decolaReto', 'Sem mexer, ele sobe sozinho até', 'm', 160, 60, 600),
      v('decolaVolta', 'Bateu: volta ao hangar depois de', 's', 3, 1, 10),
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
      v('anelTrava', 'Anel no alvo travado: largura', 'cm', 0.42, 0.1, 3),
      v('quadradoVerdeLargura', 'Quadrado verde: largura', 'cm', 0.32, 0.05, 3),
      v('quadradoVerdeAltura', 'Quadrado verde: altura', 'cm', 0.32, 0.05, 3),
      'Assistência de mira',
      v('assistCirculo', 'Assistência do círculo: força máxima', '°/s', 8, 0, 180),
      v('assistCirculoRapidez', 'Assistência do círculo: rapidez', 'por s', 1, 0.1, 20),
      v('assistSuave', 'Assistência atirando: força máxima', '°/s', 17.5, 0, 180),
      v('assistSuaveRapidez', 'Assistência atirando: rapidez', 'por s', 1.4, 0.1, 20),
      v('assistDistancia', 'Assistência do círculo e atirando: até', 'm', 5500, 500, 15000),
      v('assistForte', 'Assistência forte: força máxima', '°/s', 90, 0, 360),
      v('assistForteRapidez', 'Assistência forte: rapidez', 'por s', 8, 0.1, 30),
      v('travaForca', 'Força da sua trava', '%', { sobrevivencia: porNivel(70, 28), equipe: 28, missoes: porMissao(70, 70, 70, 28, 70, 28), livre: 70 }, 0, 200),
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
      soCombate(v('missilTempo', 'Tempo para travar', 's', 2, 0.1, 10)),
      soCombate(v('missilCurvaLeve', 'Curva do alvo que não atrapalha a trava: até', '°/s', 12, 1, 90)),
      soCombate(v('missilCurvaForte', 'Curva do alvo que mais aperta o círculo: a partir de', '°/s', 28, 2, 120)),
      soCombate(v('missilCurvaCirculo', 'Círculo com o alvo em curva fechada: tamanho', '%', 35, 5, 100)),
      soCombate(v('missilAlcance', 'Distância para travar: parte da distância do caça', '%', 100, 10, 500)),
      Object.assign(v('missilOnline', 'Distância para travar no jogo online, igual para todos', 'km', 3.5, 0.5, 15), { modos: ['equipe'] }),
      v('missilVel', 'Velocidade', 'km/h', 5000, 1000, 12000),
      v('missilTempoVel', 'Tempo até a velocidade máxima', 's', 2.4, 0.2, 10),
      v('missilCurva', 'Curva do míssil', '°/s', 120, 10, 360),
      soCombate(v('missilMeu', 'Pontaria do seu míssil', '%', 75, 0, 100)),
      v('missilAr', 'Tempo no ar', 's', 14, 1, 60),
      v('missilQtd', 'Quantidade', '', 4, 1, 20),
      v('missilEspera', 'Espera entre um lançamento e outro', 's', 3, 0, 30),
      v('missilVolta', 'Volta um a cada', 's', 20, 1, 300),
      soCombate(v('missilDano', 'Dano', '%', 50, 1, 100)),
    ] },
    { id: 'foguete', titulo: 'Míssil normal', nota: 'É o foguete, sem guia: vai reto para onde o nariz apontava.', notas: { missoes: 'É o foguete, sem guia, e a sua arma contra o que está no chão e no mar. Vai reto. Com um alvo dentro do anel da mira, já sai apontado para ele.' }, itens: [
      v('fogueteVel', 'Velocidade', 'km/h', 5000, 1000, 12000),
      v('fogueteTempoVel', 'Tempo até a velocidade máxima', 's', 2.4, 0.2, 10),
      v('fogueteAr', 'Tempo no ar', 's', 8, 1, 60),
      v('fogueteQtd', 'Quantidade', '', 12, 1, 60),
      v('fogueteEspera', 'Espera entre um lançamento e outro', 's', 3, 0, 30),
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
      v('chegadaLonge', 'Chegada: distância até você', 'km', 5.5, 2, 12),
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
      v('nascerLonge', 'Nascer: distância do meio do mapa', 'km', 7, 2, 15),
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
    { id: 'ganhos', titulo: 'Ganhos', modos: PROGRESSO, nota: 'As moedas que cada partida paga, fora as das medalhas. Os pontos não pagam moedas: fazem o piloto subir de nível. No voo livre não há prêmio.', itens: [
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
      'Sobrevivência',
      v('ecoNivelSobrev', 'Cada nível passado', 'moedas', 15, 0, 100000),
      'Missões, da mais fácil à mais difícil',
      ...MODOS.find((m) => m.id === 'missoes').nomes.map((nome, k) => v('ecoMissao' + (k + 1), 'Missão ' + (k + 1) + ': ' + nome, 'moedas', [20, 25, 30, 35, 40, 50][k], 0, 100000)),
    ] },
    { id: 'medalhas', titulo: 'Medalhas da batalha', modos: PROGRESSO, nota: 'Moedas a mais por uma jogada especial, ganhando ou perdendo. Valem no mata-mata, no online e na sobrevivência, e o mesmo tanto conta como pontos para o nível. Nas missões contam só para o nível, e quem sai no meio não recebe as moedas.', itens: [
      'Abates seguidos',
      v('medJanela', 'Tempo entre dois abates para valer como seguidos', 's', 12, 1, 60),
      v('medDuplo', 'Abate duplo', 'moedas', 15, 0, 1000),
      v('medTriplo', 'Abate triplo', 'moedas', 30, 0, 1000),
      v('medMultiplo', 'Abate múltiplo: quatro ou mais', 'moedas', 50, 0, 1000),
      v('medDobra', 'Dose dupla: 2 abates duplos na mesma partida', 'moedas', 25, 0, 1000),
      'Abates sem cair',
      v('medSeq3', 'Em chamas: 3 sem cair', 'moedas', 20, 0, 1000),
      v('medSeq5', 'Imparável: 5 sem cair', 'moedas', 40, 0, 1000),
      'Jogadas',
      v('medPrimeiro', 'Primeiro abate da partida', 'moedas', 10, 0, 1000),
      v('medFoguete', 'Na mosca: abate com foguete', 'moedas', 15, 0, 1000),
      v('medVinganca', 'Vingança: derrubar quem derrubou você', 'moedas', 10, 0, 1000),
      'No fim do mata-mata, com pelo menos um abate',
      v('medInteiro', 'Casco de ferro: terminar sem cair', 'moedas', 30, 0, 1000),
      v('medLimpo', 'Nenhum dano: terminar sem levar dano', 'moedas', 60, 0, 1000),
      v('medMelhor', 'Melhor da partida', 'moedas', 50, 0, 1000),
      'Limites',
      v('medTeto', 'Máximo em medalhas por partida', 'moedas', 150, 0, 10000),
      v('medTetoSobrev', 'Máximo em medalhas na sobrevivência', 'moedas', 60, 0, 10000),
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

  const ehItem = (i) => typeof i !== 'string';
  const ITENS = GRUPOS.flatMap((g) => g.itens).filter(ehItem);
  const dadosDe = (modo) => MODOS.find((m) => m.id === modo) || MODOS[0];
  function padraoDe(i, modo, nivel) {
    const p = typeof i.padrao === 'object' ? i.padrao[modo] : i.padrao;
    return typeof p === 'function' ? p(nivel) : p;
  }

  // os valores de um jogo e nível, com as regras que não deixam o jogo quebrar. Depois do último nível, vale o que está nele.
  function valores(modo, nivel) {
    const m = dadosDe(modo), n = Math.min(m.niveis, Math.max(1, nivel || 1));
    const r = {};
    for (const i of ITENS) r[i.id] = padraoDe(i, m.id, n);
    r.velNormal = Math.max(r.velNormal, r.velMinima + 10);
    r.velMaxima = Math.max(r.velMaxima, r.velNormal + 10);
    r.circuloComAlvo = Math.max(r.circuloComAlvo, r.circuloVazio);
    r.miraSolta = Math.max(r.miraSolta, r.miraDistancia + 100);
    r.missilCurvaForte = Math.max(r.missilCurvaForte, r.missilCurvaLeve + 1);
    return r;
  }
  return { MODOS, ITENS, padraoDe, valores, CACAS_PROGRESSO, PATENTES_NIVEL, PINTURAS_PRECO };
})();
