# VOO-LIVRE
MELHOR JOGO DE AVIAO

**Jogar agora:** https://alexruto64-bot.github.io/VOO-LIVRE/

Jogo de avião em 3D para o celular deitado (controles na tela). Treze caças, cinco cenários (montanhas com lagos e túneis, floresta com serra
e rio, uma cidade grande, os Açores com ilhas de verdade e um mar com ilhotas), sete céus (do amanhecer à tempestade) e quatro modos: voo livre,
sobrevivência (você contra ondas de caças), mata-mata 5 × 5 em equipe e seis missões contra alvos no chão e no mar. E dá para jogar
online, em salas de até 16 pessoas. Quem entra pela primeira vez conhece o comandante Duarte, a base e o esquadrão, e aprende a voar
num treino de verdade. Os caças se compram, se melhoram e se pintam com as moedas que cada partida paga. Abre numa capa, como um jogo
de console, com um hangar em 3D, configurações de gráficos e de som e música de fundo. Dá para instalar como aplicativo e jogar sem
internet.

## Menu e configurações

O jogo abre na capa: uma arte feita por inteligência artificial, com uma cidade à beira-mar e o céu laranja do pôr do sol,
em `texturas/capa_cidade.jpg` (`capa_cidade_peq.jpg` em telas pequenas). Foi gerada com o
[FLUX.1 schnell](https://huggingface.co/black-forest-labs/FLUX.1-schnell), da Black Forest Labs (licença Apache 2.0), e
o céu foi esquentado depois. Um toque ou uma tecla leva à tela inicial, o hangar (veja a parte dele, abaixo). Na tela Jogar
aparecem o caça e o cenário escolhidos, com a câmera passeando em volta dele:

- **Jogar:** modo, caça, cenário (com miniaturas, `cenarios/*_12.webp`) e céu, e o botão Decolar. As escolhas ficam
  guardadas no navegador.
- **Configurações:** gráficos em baixo, médio ou alto (o jogo recarrega para trocar); brilho de luz, sombras do sol e
  resolução automática (ligam e desligam na hora); o que aparece na tela do voo (mais avisos e os quadros por segundo); volume geral, da música, dos efeitos e do rádio dos pilotos; o jeito de
  pilotar (fácil ou profissional); sensibilidade do manche; tamanho e força dos botões do celular; inverter o manche; ajuda
  para não bater no chão; voltar a voar reto com o manche solto; câmera firme nas curvas; pilotar com o mouse; câmera tremendo com as explosões; vibração; e o jogo
  sem internet. A pausa também abre as Configurações (menos os gráficos, que só mudam no menu).
- **Como jogar:** os comandos do teclado e do celular, as armas, os pontos e os modos.
- **Créditos:** de onde vem cada modelo, textura, céu, som e música.

Gráficos: **alto** (o padrão no computador) tem as texturas grandes, mais árvores e o alcance maior; **médio** (o padrão
no celular) usa texturas menores e menos árvores; **baixo** é o médio com menos pixels na tela, sem suavizar o
serrilhado, com menos fumaça e com as árvores e os detalhes do chão mais perto.

**Resolução automática** (refeita na versão 9.1): o jogo mede o tempo de cada quadro. Se ficar lento, encurta o alcance das
árvores, refaz as sombras menos vezes e desenha a cena num tamanho menor que o da tela (até 50% no celular e 60% no
computador), com um pouco de nitidez por cima; botões e textos continuam no tamanho certo. Sobrando fôlego, volta sozinho. No
celular ele desenha 60 quadros por segundo mesmo numa tela de 90 ou 120 Hz, para não esquentar o aparelho; se nem no nível
mais leve der 60, fica em 30 firmes. O nível em que parou fica guardado no navegador (`voo-fluidez2-*`). Em Configurações dá
para mostrar os quadros por segundo durante o voo.

No menu dá para usar as setas ↑ ↓, Enter e Esc, e as opções fazem um tique ao passar e ao escolher. O recorde da
sobrevivência (pontos e nível) fica guardado neste navegador e aparece no perfil; quando você o bate, o fim de voo mostra
"Novo recorde!".

## Hangar, moedas e prêmios

A tela inicial é um hangar em 3D de tamanho de verdade, com o caça da pessoa parado no chão, sobre o trem de pouso, com os mísseis dele
pendurados nas asas (arraste para girar). O trem de pouso só existe no hangar. Dali se chega a:

- **Hangar:** todos os caças. Cada um tem cinco forças (velocidade, curva, casco, tiro e radar, que é a rapidez da trava do míssil),
  mostradas em relação ao F-16D, o primeiro, que é de graça. Os outros se compram com moedas a partir de um nível, e cada peça que
  sai nas caixas baixa o preço; com todas as peças, o caça sai de graça em qualquer nível. Os que faltam dá para olhar de perto, mas
  voar, só depois de comprar (versão 12.0). Nos caças que a pessoa já tem dá para melhorar cada força (cinco vezes cada uma) e trocar a
  pintura.
- **Caixas:** Comum, Rara e Lendária. Descem do teto por um guincho e trazem moedas, peças de um caça que falta e, às vezes, uma pintura
  ou uma foto de perfil. As chances aparecem na tela, e a pessoa escolhe de que caça quer mais peças. Caixa só se ganha jogando:
  não é vendida.
- **Prêmios:** um prêmio por dia (sete dias, e recomeça; faltar um dia não faz perder a conta) e três desafios que mudam todo dia.
- **Perfil:** nome, foto escolhida entre as do jogo, nível, patente e números da carreira.

As moedas de cada partida vêm do resultado:

| Modo | Moedas |
|---|---|
| Mata-mata e online, equipe que venceu | 500 para o 1º lugar, 400 para o 2º, 300 para o 3º e 200 do 4º em diante |
| Mata-mata e online, equipe que perdeu | 50 para todos |
| Mata-mata e online, empate | 200 para todos |
| Online, cada um por si | 500, 400 e 300 para os três primeiros; 50 para os outros |
| Sobrevivência | 15 por nível passado |
| Missões | 20, 25, 30, 35, 40 e 50, da mais fácil à mais difícil |

No mata-mata e no online, a primeira vitória do dia paga em dobro. Vitória seguida não paga nada a mais (versão 12.2). Os pontos do combate
não viram moedas: fazem o piloto subir de nível.

As medalhas da partida pagam moedas, e o mesmo tanto em pontos, ganhe ou perca (versão 12.2):

| Medalha | Como se ganha | Moedas |
|---|---|---|
| Primeiro abate | O primeiro da partida | 10 |
| Vingança | Derrubar quem derrubou você | 10 |
| Abate duplo | 2 abates em 12 segundos | 15 |
| Na mosca | Abate com foguete | 15 |
| Em chamas | 3 abates sem cair | 20 |
| Dose dupla | 2 abates duplos na mesma partida | 25 |
| Abate triplo | 3 abates, cada um até 12 segundos depois do outro | 30 |
| Casco de ferro | Terminar a partida sem cair | 30 |
| Imparável | 5 abates sem cair | 40 |
| Abate múltiplo | 4 abates ou mais, cada um até 12 segundos depois do outro | 50 |
| Melhor da partida | Mais pontos que todos | 50 |
| Nenhum dano | Terminar a partida sem levar dano nenhum | 60 |

Casco de ferro e Nenhum dano só valem para quem derrubou alguém e voou mais de um minuto e meio. O máximo em medalhas é 150 moedas por
partida, e 60 na sobrevivência; nas missões elas valem só pontos. Quem sai no meio não recebe as moedas delas. Há também caixas, uma da base
que fica pronta a cada 4 horas, e conquistas de carreira. Tudo sai de jogar: não há prêmio por tempo de tela, faltar um dia não tira
nada, e caixa não é vendida (Lei 15.211/2025). Quem sai no meio fica só com os pontos do que fez e com os níveis que já passou. O voo
livre não paga. **No jogo online as forças dos caças e as melhorias não valem:** todos voam iguais, e lá o que muda é só a aparência.

Quem já jogava começa no nível da patente que tinha, com moedas pelo que fez, e fica com o caça que estava usando.

As regras ficam em `economia.js` (sem tela e sem 3D, dá para testar no Node), as telas e o hangar em `hangar.js` e o visual em
`hangar.css`. Todos os números estão no `valores.js`, no modo `progresso`. O que a pessoa tem fica guardado no navegador (`localStorage`
`voo-perfil`).

O hangar é todo do jogo: a sala, a pista lá fora e as luzes ficam em `hangar3d.js` e `modelos/hangar_12.bin`, o trem de pouso de cada
caça em `trem.js` e as texturas em `texturas/hangar_*_12.webp`. Os capacetes das fotos de perfil (`texturas/fotos_123.webp`) foram
desenhados para o jogo; os emblemas e os céus das artes dos modos (`modos/*_12.webp`) foram gerados com o FLUX.1 schnell (licença
Apache 2.0), e a cena do navio das Missões, com o
[HiDream-O1-Image](https://huggingface.co/HiDream-ai/HiDream-O1-Image-Dev-2604) (licença MIT). Os caças dessas artes são os modelos do
jogo, em 3D, por cima do fundo.

## História e treino

Na primeira vez, o comandante Duarte (a foto é `texturas/comandante_12.webp`, gerada com o HiDream-O1-Image, licença MIT; não é uma pessoa
de verdade) recebe o piloto na Base Cabo Alto: quem é você (aspirante do Esquadrão Tormenta), quem são os Corvos, os pilotos que tomaram
as outras bases, e qual é o seu primeiro caça. São quatro cenas curtas, com voz e texto. Depois vem o treino, no ar, em catorze lições:
virar no controle básico, virar no profissional, escolher entre os dois, inverter ou não o manche, acelerar, metralhadora, foguete, míssil
teleguiado (e de que distância ele trava) e flares contra um míssil de verdade. O alvo voa reto e não atira. No fim, um passeio pelas
telas da base. **Já sei jogar** pula o treino, cada lição pode ser pulada, e em Como jogar dá para treinar de novo.

As falas ficam em `radio/vozes_treino_122.bin` e `radio/falas_treino_122.json` (a mesma voz do rádio, 15% mais rápida desde a versão
12.2, sem mudar o tom) e a lógica em `tour.js` e `tour.css`.

## Os números do jogo

Todos os números (velocidade, força do tiro, tempo da trava, flares, prêmios, decolagem) ficam numa lista só, em `valores.js`, com o nome, a
unidade e os limites de cada um. Cada jogo (Sobrevivência, Mata-mata, Missões e Voo livre) tem os seus. Na Sobrevivência cada nível, de 1 a 15,
também tem os seus (depois do 15, o jogo segue com os do 15); nas Missões, cada uma das seis. Os caças do computador usam os mesmos números do
caça da pessoa.

São iguais para todo mundo. A página `ajustes.html`, em que cada um mudava os seus, saiu do jogo em 31/12/2026, e o que ela guardou no
aparelho (`localStorage` `voo-ajustes`) não vale mais.

## Os caças

Na tela Jogar você escolhe com qual dos seus caças voar; os outros se compram no hangar. São modelos 3D de artistas do Sketchfab, com
licença CC BY 4.0 (uso livre com crédito ao autor), menos onde está escrito outra coisa. **Só a forma é deles:** nos dez marcados com ★ a
pintura foi refeita para o jogo, porque a original usava fotos e desenhos de outras pessoas.

- **F-16D**, **F-16C Viper** e **F-14** — feitos por nós (29 e 30/12/2026). A forma do corpo saiu do Tripo AI (plano pago), de fotos da NASA em domínio público; asas, caudas, bocais, cabine e pintura são nossas.
- **F-5E** ★ — [Northrop F-5E Tiger II](https://sketchfab.com/3d-models/northrop-f-5e-tiger-ii-cdf665a536b34879b3b56026ce4ae962), por mgg8 (CC0).
- **F-4** ★ — [McDonnell Douglas F-4 Phantom II](https://sketchfab.com/3d-models/mcdonnell-douglas-f-4-phantom-ii-1ea38a66a59048529d27b24a570c5e07), por andertan.
- **Gripen** ★ — [JAS 39 Gripen](https://sketchfab.com/3d-models/jas39-gripen-a2b70c2f92af45d18d95f02b60621dbf), por helijah.
- **F/A-18F** ★ — [Boeing F/A-18E/F "Super Hornet"](https://sketchfab.com/3d-models/boeing-fa-18ef-super-hornet-f71e9fea01e24fea9b1b380161d21d38), por andertan.
- **Rafale** ★ — [Dassault Rafale](https://sketchfab.com/3d-models/dassault-rafale-fabb8472bc2e413282c80406b13ff1a7), por andertan.
- **Typhoon** ★ — [Eurofighter Typhoon EF-2000](https://sketchfab.com/3d-models/eurofighter-typhoon-ef-2000-84c33660f1824d14babc9267967af865), por andertan.
- **F-15** ★ — [F-15 model](https://sketchfab.com/3d-models/f-15-model-f945dc1fc12e4fd9a3c88a9676ff60a0), por AConnorB.
- **Su-35** ★ — [Sukhoi Su-35 Flanker-E](https://sketchfab.com/3d-models/sukhoi-su-35-flanker-e-35-c98cf9b3b3e04017a04732798a31888a), por andertan.
- **F-22** ★ — [Lockheed Martin F-22 Raptor](https://sketchfab.com/3d-models/lockheed-martin-f-22-raptor-7e7b3c372e374dda98e70208d09cfdcf), por andertan.
- **Su-57** ★ — [Sukhoi Su-57 Felon](https://sketchfab.com/3d-models/sukhoi-su-57-felon-09d546b4355c4fa6882ca46e05069bee), por andertan.

**Mísseis de cada caça:** cada um leva o seu, com nome, forma, velocidade e distância de trava próprios (`armas3d.js` e `valores.js`). Eles
ficam pendurados nas asas, soltam, caem um pouco, acendem e vão; o que foi lançado some da asa. A distância da trava cresce com a
melhoria Míssil, no hangar. No jogo online todos travam da mesma distância.

Os arquivos ficam em `modelos/` (formato glTF binário) e são carregados só quando o caça é escolhido: `<caça>_123.glb` no
gráfico alto e `<caça>_123_peq.glb` (mais leve) no médio e no baixo, com a miniatura em `<caça>_123.webp`. Foram refeitos a partir dos modelos: já na
posição do jogo (nariz em -Z, centro na origem, em metros), texturas em WebP, vidro da cabine que reflete o céu e dois nós,
"perto" (o caça completo) e "longe" (simples, para quem está distante). O F-16D perdeu o trem de pouso baixado e ganhou os
dois pilotos.

**Fogo dos motores:** as cores vêm do material de fogo do F-16C no Blender. Na velocidade normal sai uma chama curta do bocal
em brasa; acelerando, ela vira uma língua comprida, com o miolo quase branco, a volta laranja e os "diamantes de choque" (os
pontos claros em fila dos jatos de verdade), versão 9.0. Inimigos e mísseis usam o mesmo fogo.

## Cenários

Escolhidos na tela Jogar. A escolha (e a do céu) fica guardada no navegador.

- **Montanhas** (dezembro de 2026): vales, lagos, floresta de pinheiros de até 50 m, picos de até 3.692 m e, no meio, uma cidade de
  150 km² em que 60% das construções são prédios grandes. O mapa tem 49 km de lado e se repete sem fim, com três túneis de 114 m de largura e
  84 m de altura para atravessar voando. Tudo feito para o jogo, sem modelo nem foto de ninguém: o relevo, os lagos, os túneis e as ruas
  (`cenarios/montanhas/relevo.js`), as árvores (`arvores.js` e `mata.js`), a mata baixa e o capim (`mato.js`) e a cidade, os bairros,
  o aeroporto e os hangares (`cidade.js`). As figuras das folhas, do capim, da rocha e do chão foram geradas com o
  [HiDream-O1-Image](https://huggingface.co/HiDream-ai/HiDream-O1-Image-Dev-2604) (licença MIT). Os programas e os dados só são baixados por
  quem escolhe o mapa. No jogo:
  - o chão, os lagos, as árvores, os prédios, as casas e a parede dos túneis são duros: param o caça, o míssil, o foguete e os tiros, e a
    trava não atravessa. Dentro de um túnel, a altura na tela é até o piso dele;
  - em volta da cidade há 10 hangares, cada um com a sua pista de 1.200 × 45 m virada para o centro. É de dentro deles que os caças
    decolam (veja Decolagem), cada equipe de um lado, sorteado a cada partida; no voo livre e na sobrevivência também se sai de um deles;
  - o radar mostra o mapa do lugar embaixo dos caças;
  - os prédios, as casas e as árvores de perto vão até 4 km (as árvores de copa redonda vão ficando menos a partir de 400 m e, depois de uns
    2 km, viram grupos);
  - quem aponta para a boca de um túnel ganha uma ajuda para entrar alinhado, e lá dentro ela afasta da parede, do teto e do piso. Quem puxa
    para fora da boca passa por cima do morro. Ela vale com a ajuda do chão ligada, no controle fácil. Dos prédios nada desvia o caça da pessoa;
  - os caças do computador calculam a tempo a subida que passa por cima do paredão, desviam dos prédios e, nas curvas, descem, para a briga
    ficar entre os morros. As nuvens ficam 2.350 m mais altas do que nos outros mapas;
  - ele ainda não está nas salas online.
- **Floresta:** mata fechada sem fim, com serra, um rio e três vilas na beira da água. O chão tem duas camadas. A de baixo é
  um quadro de floresta de uns 395 m (modelo [a forest (3) with a road at night for game](https://sketchfab.com/3d-models/a-forest-3-with-a-road-at-night-for-game-61f8c7817fe6457fb26e4814cfc48a3f),
  por dasy444, CC BY 4.0, em `cenarios/floresta/`) repetido lado a lado e espelhado a cada quadro, para o relevo e a
  textura do chão emendarem sem degrau. Por cima dele vem a serra (versão 9.0): um relevo de 20,48 km de lado, até 771 m de
  altura, que também se repete sem emenda, com vales cavados por uma conta de erosão feita fora do jogo
  (`cenarios/floresta/serra.bin`: alturas em 1/64 de metro, um ponto a cada 80 m) e um rio no fundo. Para não pesar:
  - árvores em 3D só perto do avião e só para o lado em que a câmera olha;
  - mais longe, até o horizonte, "fotos de lado" das árvores montadas pelo próprio jogo, cada vez mais ralas;
  - o alcance das árvores se ajusta sozinho: diminui se o jogo ficar lento e aumenta se sobrar fôlego.
- **Cidade:** uma cidade grande de uns 11 x 10 km, de contorno recortado, com bairros de casas na beirada, um rio com uma
  ponte em cada avenida e, em volta, lavouras com sítios e estradas até a mata e a serra. É uma grade de quadras de
  860 x 744 m (o tamanho das quadras do modelo 3D do centro), cada uma com 4 x 4 lotes separados por ruas; entre as
  quadras, avenidas. No meio ficam as 9 quadras do modelo 3D (o centro, com prédios de até 350 m); em volta, prédios feitos
  pelo jogo, altos perto do centro (torres de vidro de até 300 m) e mais baixos longe dele, com uma torre aqui e outra ali.
  As paredes são fotos de fachadas de verdade do [ambientCG](https://ambientcg.com/) (CC0: vidro escuro, vidro verde,
  escritório branco, tijolo, concreto e tijolo com pilares), e o vidro reflete o céu. Entre os prédios há praças,
  estacionamentos e bosques (pedaços da mata do cenário floresta, com as mesmas árvores), árvores de rua e trânsito nas
  avenidas. À noite as janelas, os postes e os faróis acendem. A leste fica o aeroporto (o terminal, pista de 3 km, taxiways
  e hangares). Dá para voar entre os prédios e bater neles (e os caças que vêm atrás também batem). O tipo de cada lote fica
  numa textura pequena, lida pelo chão e pelo gerador dos prédios.
- **Açores:** um arquipélago de uns 51 x 53 km. A Ilha do Pico, com o vulcão de 2.350 m (relevo e foto de satélite do
  modelo [Ilha do Pico, Azores, Portugal](https://sketchfab.com/3d-models/ilha-do-pico-azores-portugal-54f9cfe3429741089dc22ec37a8839f4),
  por CMPLab, CC BY 4.0; dados ALOS AW3D30 e Landsat), e ao sul as ilhas do Fogo e da Brava, com a cratera do vulcão
  do Fogo (do modelo [Islas Fogo y Brava, Cabo Verde](https://sketchfab.com/3d-models/islas-fogo-y-brava-cabo-verde-a851f7640f294748a7bc59c38da46fbe),
  por CMPLab, CC BY 4.0; dados ASTER GDEM e Landsat), mais perto do que na vida real. O jogo acrescentou obstáculos
  para fugir rente a eles: as Agulhas (34 torres de pedra de 180 a 360 m saindo do mar raso, no canal entre o Pico e o
  Fogo, com uns 300 m entre uma e outra), a Ilha dos Cânions (um planalto de uns 400 m cortado por três cânions de
  água, que dá para atravessar voando baixo) e dois ilhéus vulcânicos com cratera. No mata-mata uma equipe chega pelo
  sul e a outra pelo norte, e a briga começa no meio das Agulhas.
- **Ilhotas:** mar aberto com ilhotas do Brasil em 3D (fotogrametria), repetidas com outro tamanho e outro rumo para
  formar um arquipélago: [Ilha de Urubuqueçaba](https://sketchfab.com/3d-models/ilha-de-urubuquecaba-4aec6c8b87bf4f7c9416c913fa1e1e66),
  por Emilio Cid, e a pedra de [Gravuras rupestres próximas à Ilha das Meninas](https://sketchfab.com/3d-models/gravuras-rupestres-proximas-a-ilha-das-meninas-13befe10866044d797eaea0265f3d222),
  por GeoHereditas (as duas CC BY 4.0; simplificadas e com as texturas refeitas para o jogo). O fundo do mar é feito pelo
  próprio jogo: raso e claro na beira das pedras, com espuma, e fundo mais longe.

Nas ilhas o mar tem ondas, reflexo do céu, brilho do sol, água rasa na praia e espuma. O relevo e a foto de satélite
dos Açores ficam em `cenarios/acores/` (4096 px, ou 2048 px no celular), montados a partir dos do Pico e do Fogo e
Brava (ainda sobram umas nuvens na foto do Pico).

**Construções:** vila, o centro da cidade e o aeroporto são modelos glTF em `cenarios/construcoes/`, cada um com um
mapa das alturas das partes sólidas visto de cima, que é a colisão (dá para bater nos prédios e voar entre eles). No gráfico
médio e no baixo entram as versões leves, `<nome>_91_peq.glb`, com menos triângulos e texturas menores.
Origem e licença dos três modelos a confirmar.

**Tamanhos:** tudo foi conferido ao lado do caça (15 a 19 m de comprimento), para nenhum prédio ficar menor que ele:
a cidade e as vilas estão no dobro do tamanho original do modelo, o aeroporto em 1,5 vez, a Ilha de Urubuqueçaba em
2,6 a 3,4 vezes (uns 700 m) e as pedras em 6 a 9 vezes (300 a 470 m).

## Visual

- **Versão 10.5**, na sala do jogo online: tocando rápido no − e no + dos caças do computador, o número não volta mais atrás quando a
  internet demora a responder.
- **Versão 10.4**, a pausa do jogo online, com mais gente na sala: o caça não sai mais do ar. Ele segue reto, sem piloto, e pode ser atacado e
  derrubado, também quando a pessoa sai do jogo para atender o celular (ver Jogar online). Sozinho na sala, a pausa continua parando tudo.
  E, na sala com código, quem a criou escolhe quantos caças do computador entram, de 0 até completar 16 com as pessoas, e a
  partida só começa quando ele tocar em Começar. O 1 minuto de espera fica só na sala aberta.
- **Versão 10.3**, o míssil guiado do jogador acerta bem mais: mira no ponto certo do encontro, e não passa mais ao lado de quem faz
  curva. Os flares passam a ser 2 salvas (eram 3), e volta uma a cada 15 s. E na sobrevivência a trava, o tiro e a fuga do mata-mata chegam aos poucos: o nível 1 continua como era e, do 10 em
  diante, a trava de mira do jogador fica em 40%, o tiro dele em 75%, e quem leva tiro foge (30%).
- **Versão 10.1**, no mata-mata a trava de mira do jogador passa de 55% para 40%, o tiro dele de 80% para 75%, e quem leva tiro foge
  um pouco mais cedo (25% para 30%). Os três valores passam a valer também nas missões com caças (a 4 e a 6), só contra os
  caças: o tiro nos alvos do chão e do mar não mudou. O jogo online usa os valores do mata-mata, então mudou junto.
- **Versão 10.0**, o jogo online, em salas de até 16 pessoas (ver Jogar online). Sem internet, e em todos os outros jogos, nada mudou.
- **Versão 9.5**, no mata-mata os caças fogem dos tiros: quem é acertado quebra a curva com força, ora para um lado, ora
  para o outro, e dá uma arrancada. E a trava de mira do jogador gruda menos (55% da força de antes). Os mísseis, os foguetes, a
  mira dos outros caças e os outros jogos não mudaram.
- **Versão 9.4**, o mata-mata um pouco mais difícil: ali o tiro do jogador tira 80% do que tirava (1,2% da vida em vez de
  1,5%). Acertar continua igual, e os mísseis, os foguetes, os tiros dos outros caças e os outros jogos não mudaram.
- **Versão 9.3**, as missões mais difíceis: o míssil guiado do jogador só trava em caças. No chão e no mar é foguete e
  metralhadora, com um anel em volta da cruz que fica vermelho quando o foguete já sai apontado para o alvo.
- **Versão 9.2**, com as missões:
  - veículos, base, navios, porta-aviões e avião de carga, feitos por programa para este jogo (`modelos/alvos/`; no celular, as
    versões `_peq`); todos os alvos do mesmo tipo vão para a placa de vídeo juntos;
  - um alvo destruído explode, vira carcaça queimada e solta fumaça; um navio pega fogo e afunda devagar; um tanque de combustível
    explode e leva os vizinhos;
  - o risco de cada tiro nasce na boca do canhão e fica fino perto da câmera (antes, metade dele ficava para trás do caça e
    parecia uma mancha branca), e agora aparece também na frente do mar e das nuvens.
- **Versão 9.1**, o jogo leve no celular, com a mesma aparência:
  - o chão é desenhado em ladrilhos: detalhado perto e simples longe, e só o que a câmera vê;
  - tiros, brilhos, chamas e mísseis vão para a placa de vídeo em lotes, uma chamada para todos de cada tipo;
  - a tela do voo (mira, marcas, radar) é desenhada numa chamada só, pela placa de vídeo;
  - o serrilhado é alisado numa passada no fim do quadro, e o brilho de luz usa menos etapas;
  - tudo o que só aparece no combate (explosões, flares, mísseis) fica pronto com o menu na tela, para não travar no meio do voo;
  - à noite, a cauda do caça não tem mais luz; ficam as das pontas das asas.
- **Versão 9.0**, o que mudou na aparência:
  - **Ar:** a névoa tem altura (mais grossa no vale, some lá em cima), puxa para a cor do céu daquele lado e acende em volta
    do sol.
  - **Nuvens:** cada uma é um monte de tufos com 16 imagens tiradas de uma nuvem 3D (`efeitos/nuvem_a` e `nuvem_b`), que
    guardam a luz vinda de seis lados; o jogo mistura as seis conforme o sol, então a mesma imagem serve para qualquer céu.
    Andam com o vento, e dá para se esconder dentro delas.
  - **Mar:** ondas em várias escalas, espuma na crista e na beira das ilhas, mais forte no nublado e na tempestade.
  - **Explosões:** as mesmas sequências de imagens de antes, agora com uma nuvem de fogo que esfria e vira fumaça levada pelo
    vento, onda de choque que entorta a imagem, luz do fogo no chão e nos caças, e a marca queimada que fica no chão.
  - **Velocidade:** acima de uns 1.400 km/h passam riscos no ar, e ao cruzar a velocidade do som aparece o cone de vapor.
    Rente ao chão ou à água, o caça levanta poeira ou respingos.
  - **Noite e chuva:** estrelas, lua, janelas e postes acesos, luzes da pista e das vilas; na tempestade, chuva, raios que
    clareiam as nuvens e trovão.
- **Rastros** (versão 8.1): nas curvas fechadas sai um risco branco da ponta de cada asa (o ar que condensa), no caça
  do jogador e nos do computador; aparece a partir de uns 23° por segundo de curva e fica cheio perto dos 43°. Os mísseis
  e foguetes deixam uma trilha de fumaça contínua, que alarga e some em uns 3,6 s (antes eram bolinhas, que a mais de
  1 km por segundo ficavam pontilhadas). São fitas: tiras que guardam por onde o ponto passou e ficam sempre de frente
  para a câmera; coladas na câmera elas somem, para não tapar a vista. Um caça com o casco abaixo de 45% solta fumaça
  escura por trás, mais grossa quanto pior. Com o brilho de luz ligado, o ar treme atrás dos motores (o do jogador e os
  3 caças mais perto, até 400 m).

- **Brilho de luz** (versão 8.0): o quadro é desenhado primeiro numa imagem que guarda luz acima do branco da tela. O
  que passa do branco (o fogo do motor, os tiros, as explosões, os flares, o sol e o reflexo dele no mar) é separado,
  borrado em vários tamanhos e somado de volta como um brilho em volta. No fim a luz forte dobra devagar até o branco,
  em vez de virar uma mancha chapada, e as cores ganham um pouco de contraste e de vida, com os cantos da tela
  levemente mais escuros. Ligado no gráfico médio e no alto; em Configurações liga e desliga na hora. Se o aparelho não
  consegue desenhar nesse tipo de imagem, o jogo desenha direto na tela, como antes.
- **Sombras do sol** (versão 8.0): prédios, construções, caças, o relevo das ilhas (montanhas, pedras e as Agulhas no
  mar) e, no gráfico alto, as árvores da floresta fazem sombra no chão, na água e uns nos outros. O sol desenha num
  mapa a distância das coisas até ele; o mapa cobre um quadrado em volta de um ponto do chão à frente da câmera, pequeno
  e detalhado no voo baixo (1 km de lado) e maior no voo alto (até 9 km). As nuvens também fazem sombra, com um desenho
  delas vistas de cima que anda com o vento. Na sombra o chão puxa para o azul do céu. Cada céu tem a sua força: no
  nublado as sombras quase somem. Ligadas no gráfico médio (mapa de 1.024 pontos) e no alto (2.048); em Configurações
  ligam e desligam na hora. Com elas desligadas volta a sombra redonda embaixo do caça.

- **Montanhas das ilhas:** o relevo entre os pontos da grade é uma curva suave (sem as quinas retas de antes), e de
  perto entram texturas de verdade do [Poly Haven](https://polyhaven.com/) (CC0): rocha, grama com pedras e terra,
  escolhidas pela inclinação e pela cor da foto de satélite, em vários tamanhos para a repetição não aparecer, com o
  relevo fino de cada uma. Nas encostas íngremes a textura também é projetada de lado, para não esticar. No mar das
  ilhotas, o fundo raso é de areia de praia.
- **Árvores dos campos e da cidade:** fotos das árvores "Island Tree" 01 e 02 do Poly Haven (CC0), tiradas de frente,
  de lado e de cima, em três planos por árvore, com 14 a 24 m de altura. A placa de vídeo leva cada árvore para perto
  da câmera, sem custo a cada quadro. De longe, o chão das matas é pintado com copas vistas de cima feitas com as
  mesmas fotos. As texturas ficam em `texturas/` (no celular, as versões `_peq`).

## Céus

Sete céus, escolhidos na tela Jogar. A luz do sol, a névoa, as ondas e a cor das nuvens acompanham cada um.

- **Dia com nuvens** (Kloofendal 48d Partly Cloudy), **Entardecer** (Kloppenheim 06) e **Nublado** (Kloofendal Overcast): fotos
  de céu do [Poly Haven](https://polyhaven.com/hdris/skies) (licença CC0), na versão "só céu", que fica boa vista do alto.
- **Amanhecer**, **Noite** (com lua e estrelas), **Neblina** (rente ao chão: do alto o céu está limpo) e **Tempestade** (com
  chuva e raios), da versão 9.0: pintados pelo computador, fora do jogo, a partir de nuvens 3D.

As imagens ficam em `ceu/`, cortadas do topo até um pouco abaixo do horizonte. As três fotos têm 8192 px (telas grandes) e
4096 px; os quatro céus pintados, só 4096 px. As miniaturas do menu terminam em `_mini9.jpg`.

## Modos

- **Voo livre:** só você, o caça e o céu.
- **Sobrevivência:** só você contra ondas de caças inimigos, até acabar a vida. Os caças são iguais ao seu; o que muda é o
  piloto. No nível 1 são 2 caças com pilotos fracos, que usam metade da curva, atiram pouco e demoram a lançar mísseis; cada
  nível traz um caça a mais (até 8), com pilotos que curvam mais apertado, atiram melhor, antecipam para onde você vai,
  fogem de quem está atrás deles e usam mais os flares. Ao passar de nível o casco ganha um conserto de 25%.
  - **Quantos atacam** (versão 9.1): até o nível 3, um inimigo por vez persegue você; do 4 ao 8, dois; do 9 em diante, três.
    Os outros dão voltas em volta da briga até sobrar uma vaga. No mata-mata, no máximo dois atacam você ao mesmo tempo.
  - **Trava, tiro e fuga** (versão 10.3): no nível 1 a trava de mira e o tiro do jogador têm a força inteira, e ninguém foge dos tiros.
    A cada nível a trava gruda menos, o tiro tira menos e eles fogem mais, até o nível 10, igual ao mata-mata (40%, 75% e 30%).
  - **Ás** (versão 9.0): a cada 3 níveis, um dos caças é vermelho e tem nome. Tem o dobro da vida, pilota como quem está 3
    níveis à frente e vale 100 pontos a mais.
  - **Caixa de suprimento** (versão 9.0): nos níveis pares, e em todos do 15 em diante, uma caixa desce de paraquedas.
    Passando perto, o casco ganha 35% e as armas voltam. Ela some em 75 s.
- **Mata-mata 5 × 5:** a sua equipe (você e mais 4 caças do computador, a equipe 1) contra outra de 5, por 5 minutos.
  Cada equipe nasce de um lado do mapa; quem cai volta na base da equipe uns segundos depois. Ganha a equipe com mais
  pontos (a soma dos pontos dos pilotos). No fim aparece o placar das duas equipes, do melhor para o pior; os 3
  primeiros da equipe que venceu ganham medalha, e os números do seu voo ficam embaixo. Os companheiros aparecem com um losango verde e o nome; em cima, no
  meio, o placar das equipes e o relógio; no canto, quem derrubou quem. Na pausa dá para ver o placar.
- **Missões** (versão 9.2): seis ataques, cada um com o seu lugar e o seu céu, todos abertos desde o começo.

  | Missão | Onde | O que fazer |
  | --- | --- | --- |
  | 1. Comboio | Cidade, de dia | Destruir os 8 veículos antes que cheguem à cidade |
  | 2. Base na mata | Floresta, ao amanhecer | Destruir os 6 alvos da base; o melhor é começar pelo radar |
  | 3. Caça aos navios | Ilhotas, com céu nublado | Afundar os 6 navios |
  | 4. Escolta | Açores, ao entardecer | Proteger o avião de carga de 6 caças |
  | 5. Cânions | Açores, de dia | Destruir os 3 radares e o comando, voando baixo |
  | 6. Porta-aviões | Ilhotas, na tempestade | Destruir as 4 partes do porta-aviões |

  - **Estrelas:** uma por cumprir a missão, uma por terminar com metade do casco ou mais e uma por terminar dentro do tempo, que
    aparece em cima, no meio. Ficam guardadas neste navegador (`localStorage` `voo-missoes`).
  - **Marcas:** amarelo é alvo; azul, no chão e no mar, é defesa, que não precisa derrubar, mas atira em você.
  - **Armas** (versão 9.3): contra o que está no chão e no mar, foguete e metralhadora. O míssil guiado só trava em caças (missões 4
    e 6): sem caça inimigo no ar, o círculo dele some e o botão fica apagado.
  - **Defesas do chão:** os canhões atiram a até 2.200 m. Os lançadores de mísseis, a até 4.500 m, e só depois que um radar vê
    você por 3 s: abaixo de 120 m, ou atrás de um morro, ele não vê; sem radar, os lançadores ficam cegos. Nos primeiros 10 s
    ninguém atira.

## Jogar online

Na versão 10.0. No menu principal, **Jogar online**: a pessoa escreve o nome (até 12 letras, fica guardado no navegador), escolhe o
caça e onde jogar:

- **Criar sala:** para jogar com amigos. A sala tem um código de 4 letras, que vai pelo WhatsApp com um link que já entra nela. Quem
  cria escolhe o jogo, quantos caças do computador entram, o cenário e o céu, e toca em Começar. Os números do jogo
  são os mesmos para todos.
- **Sala aberta:** com quem estiver jogando agora. É sempre todos contra todos, por 5 minutos. O cenário e o céu
  de cada partida são sorteados, e o cenário nunca repete o da partida anterior (versão 12.2). São 16 por sala; deu 16, quem chega vai para outra.

| Jogo | Como é |
| --- | --- |
| Todos contra todos | Cada um por si |
| Juntos | As pessoas numa equipe só, contra os caças do computador |

- **Caças do computador** (versão 10.4): na sala com código, quem a criou escolhe quantos: de 0 (só as pessoas) até completar 16 no ar;
  vem com 6, e a escolha fica guardada. Juntos, são pelo menos 1. Na sala aberta eles completam até 8, e cada pessoa que entra toma o
  lugar de um deles.

- **Sozinho na sala aberta:** depois de 1 minuto sem ninguém chegar, a partida começa contra o computador. Quem chegar depois entra
  nela. Na sala com código não há contagem: quem a criou começa quando quiser, com alguém na sala ou com caças do computador.
- **Dano:** entre pessoas, é inteiro. O dos caças do computador é o do mata-mata: metade.
- **Pausa** (versão 10.4): com mais gente na sala, a partida continua e o caça também: segue reto e nivelado, na velocidade normal, sem atirar nem
  soltar flares. Sobe para passar 90 m acima do que houver no caminho e, a mais de 9 km do meio da briga, faz a volta. Leva dano como
  sempre; se cair, só volta à base quando a pessoa tocar em Continuar. Com o jogo escondido (outro aplicativo, a tela apagada), quem leva
  o caça é o aparelho de outro jogador, e a pessoa o pega de volta onde ele estiver. Sozinho na sala, tudo para.
- **Conexão perdida:** o jogo tenta voltar sozinho. O lugar e os pontos ficam guardados por 2 minutos e meio.
- **Versão antiga** (versão 12.0): quem ainda está com o jogo de antes não entra na sala, para ninguém voar com regras diferentes das dos
  outros. Ele lê que saiu uma versão nova e toca em **Atualizar versão**. O número que decide é o `PROTOCOLO`, igual no `index.html` e no
  `servidor/salas.js`: suba os dois juntos quando mudar uma regra do online, e publique o servidor junto com o jogo.
- **Jogo esquecido aberto:** 3 minutos voando sem mexer em nada, ou com o jogo escondido, e a pessoa sai da sala; na tela da sala, 10
  minutos.

**Por dentro:** cada aparelho cuida do próprio caça e conta onde ele está umas 10 vezes por segundo. Tiros e foguetes valem pelo que
quem atirou viu; o míssil guiado, pelo aparelho do alvo, que é quem pode escapar. Os caças do computador voam no aparelho de um dos
jogadores, que o servidor escolhe e troca se ele sair. O servidor (`servidor/`, com as instruções no `LEIA-ME.md`) junta as
pessoas, repassa as posições e soma os pontos. Ele roda na Cloudflare, no plano grátis, e o endereço fica em `SERVIDOR_SALAS`, no
`index.html`. Os nomes aceitam só letras, números, espaço, ponto e traço.

## Vida e pontos

- Todos os caças têm vida de 100%. Um míssil guiado tira 50%; um foguete (o míssil sem guia), 60%; a metralhadora
  acertando sem parar acaba com a vida em 5 segundos (1,5% por tiro). No mata-mata e nas missões com caças, o tiro do jogador
  tira 1,1% de um caça, e leva uns 7 segundos; na sobrevivência, chega a isso aos poucos, do nível 1 ao 10 (Força do seu
  tiro, no `valores.js`). Bater no chão, num prédio ou no mar
  derruba na hora; uma trombada tira 60%.
- Cada 1% de vida tirado de um adversário vale 1 ponto (derrubar um caça inteiro, 100 pontos). Quem derruba um caça
  sozinho, sem ninguém mais ter acertado nele, ganha mais 30 pontos.
- Um caça que bate no chão ou num prédio dá os pontos que faltavam para quem o atacou por último ou, se ninguém, para
  quem ele perseguia: fugir rente aos obstáculos derruba quem vem atrás.
- **Dano em você** (versão 9.1): o que os inimigos acertam tira só parte da vida: 40% do dano no nível 1 da sobrevivência,
  subindo até 60% no nível 10, e 50% no mata-mata.
- **Onde cada um nasce** (versão 12.2): longe dos inimigos, em lugares sorteados em volta do meio do mapa, e cada caça virado para um
  lado, para ninguém começar de frente para ninguém. No mata-mata, as duas equipes saem de lados opostos, e o lado muda a cada partida; quem
  cai volta de um lugar longe dos inimigos. No online, todos contra todos, são 16 lugares em dois círculos. Na sobrevivência, os
  inimigos chegam de qualquer lado. Nas missões não mudou nada.
- **Caças do computador:** são iguais ao seu: mesma velocidade, gasolina, curva, travas, armas e munição. Um caça do
  computador que deixa você 2 s dentro do círculo dele, a até 2 km no nível 1 da sobrevivência (3 km no 10, 2,5 km nos outros
  jogos), lança um míssil guiado. Toca um bipe e aparece o
  aviso MÍSSIL, com a distância. Uma curva bem fechada no último segundo faz o míssil passar direto, e os flares enganam,
  com as regras abaixo. Os caças do computador também lançam foguetes e, atrás de você, travam a mira como você trava.
  Em qualquer nível, eles evitam bater em outro caça, seja o seu ou o de qualquer equipe: olham 1,2 s à frente e, se alguém
  vai passar a menos de 100 m, quebram a curva para longe, usando toda a curva do caça. No mata-mata (versão 9.5), nas missões
  (versão 10.1) e, cada vez mais a cada nível, na sobrevivência (versão 10.3), quem leva tiro quebra a curva com força,
  usando 90% dela, por volta de 1,6 s, ora para um lado, ora
  para o outro, enquanto os tiros acertarem, e acelera por 0,6 s em cada fuga. Com um míssil ou um foguete chegando, o piloto
  voa como antes.

## Armas

- **Metralhadora** (Z): tiros infinitos, 13 por segundo, que saem 3.420 km/h mais rápidos que o caça. Atirando, a câmera dá um zoom de 50%. Fique atrás de um
  inimigo, a até 2.500 m, com a cruz da mira em cima dele por 1,25 segundo: o ponto no meio da cruz cresce, a mira trava (a cruz
  fica âmbar) e, enquanto você atira, o caça segue o inimigo sozinho. Com um inimigo a até 5° da cruz, o tiro já sai para o ponto onde ele vai estar, e na conta do seu
  tiro o inimigo é 50% maior do que parece (versão 9.1).
- **Míssil guiado** (Espaço): 4 por vez, com 3 s de espera entre um e outro (versão 12.2). Só lança com alvo travado: o inimigo precisa ficar 2 segundos dentro do círculo
  tracejado (uns 14° em volta da cruz), na distância do míssil do caça que você usa (versão 12.0): de 2 km no F-16D a 3,5 km no
  Su-57, e até 5 km com a melhoria Míssil no máximo. No online, 3,5 km para todos. Com alguém dentro, o círculo cresce. Depois do tempo, o círculo e o anel
  no inimigo ficam vermelhos. Se ele sair do círculo, a trava cai e a conta recomeça. Numa curva de até 12° por segundo ele continua
  travado; numa curva mais fechada o círculo vai apertando, até 35% do tamanho a 28° por segundo, e a trava solta se ele não estiver bem
  no centro. Um som acompanha: ronca e sobe durante os 2 segundos, apita quando travou e cala quando soltou. Voa a 5.000 km/h e curva 120° por segundo (o
  dos caças melhores é até 30% mais rápido, e a curva cresce junto); se o alvo sai da frente dele, perde a trava e segue reto. Um míssil
  novo volta a cada 20 s. Nas missões, só trava em caças.
- **Foguete** (X): 12 por vez, com 3 s de espera entre um e outro (versão 12.2; as duas armas esperam em separado, e o botão mostra a
  espera), voa reto, a 5.000 km/h, por 8 s. Um foguete novo volta a cada 6 s. Nas missões, um
  anel de 5° em volta da cruz fica vermelho com um alvo do chão ou do mar dentro dele, a até 2.500 m, e aí o foguete já sai
  apontado para esse alvo; a explosão de foguetes e mísseis pega também o que está em volta, a até 40 m.
- **Flares** (F): solta uma salva de 6 chamarizes de calor atrás do avião. Só funcionam com o míssil a menos de 2 km:
  cada míssil perto tem 45% de chance de ir atrás deles com o caça em linha reta e 80% em curva fechada (manche mais que
  meio puxado). Entre duas salvas há 3 s de espera. São 2 salvas (versão 10.3; antes, 3) e volta uma a cada
  15 s, ou as duas quando você renasce. Os inimigos seguem as mesmas regras.

- **Pontaria do seu míssil** (versão 10.3): o míssil guiado mirava sempre 0,4 s de voo à frente do alvo; de perto é demais, e ele passava
  ao lado de quem fazia curva. O do jogador (e o das pessoas, no jogo online) agora puxa para o ponto certo do encontro, conforme
  a Pontaria do seu míssil, no `valores.js`. O dos caças do computador continua como era.
- **Nuvens** (versão 9.0): entrando numa nuvem com um míssil atrás, há 70% de chance de ele perder o rumo (um sorteio por
  míssil).

No mata-mata, quem cai volta na base com todas as armas e o tanque cheios.

Na tela (refeita na 9.0 e limpa na 9.1): a mira é uma cruz pequena que mostra para onde o nariz aponta e fica vermelha quando
há um inimigo embaixo dela. Em volta dela fica o círculo tracejado do míssil: verde vazio, laranja travando e vermelho travado (nas missões, só com um
caça inimigo no ar).
Desde a versão 12.2 o nariz quase não vai mais sozinho atrás do inimigo: sem atirar, a ajuda dentro do círculo é de até 8° por segundo e some
nas curvas fechadas; atirando, vai até 17,5° por segundo. O manche manda mais que ela. O arco à esquerda da mira é o casco (verde, amarelo, vermelho) e o da direita, a
gasolina; a velocidade e a altitude ficam embaixo do radar. Cada arma tem um botão redondo com um anel: um pedaço por míssil, foguete ou
salva, e o que está voltando vai enchendo. As marcas azuis acompanham os inimigos; a barra de vida aparece em quem já
levou dano, e a distância, em quem está na mira do míssil; quem o míssil está travando ganha um anel fino de 0,42 cm, laranja
enquanto conta e vermelho quando travou. Com a mira travada (1,25 s atrás do inimigo) e o tiro apertado, a assistência leva o nariz até o
ponto onde os tiros vão encontrar o inimigo, até 63° por segundo no começo da sobrevivência e 25 no mata-mata, nas missões com caças e do
nível 10 da sobrevivência em diante (Força da sua trava, no `valores.js`; era 30% mais forte até a 12.1). Para sair, puxe o manche para o lado contrário. A trava também solta se o nariz desvia mais de 17° desse
ponto, se o inimigo fica de lado ou passa de 3.000 m. A seta na borda aponta para o inimigo mais perto quando ele está fora da
tela. Um míssil inimigo aparece numa placa vermelha com a distância, e um triângulo em volta da mira mostra de que lado ele
vem.

Os avisos são poucos e curtos. Quem quiser ver também a legenda do rádio, quem derrubou quem, os números de dano, os seus pontos
e as explicações liga **Mostrar mais avisos** em Configurações.

O caça fica embaixo da mira, perto da borda da tela, e os botões das armas e do acelerador são transparentes: só aparecem inteiros quando
apertados, com o míssil travado ou na hora dos flares (versão 12.2; em Configurações, Força dos botões).

**Radar:** no canto de cima, à esquerda, nos combates, com 37% da altura da tela (versão 12.2). Você é o triângulo branco no centro, com a frente do caça para
cima; vermelho é inimigo, verde é companheiro, laranja é um ás, amarelo é a caixa de suprimento, e cada triângulo aponta para onde aquele caça voa. Nas missões,
losango amarelo é alvo e losango vermelho é defesa. O círculo de dentro
marca a distância em que o míssil do seu caça trava; quem está a mais de 10 km fica na borda, mais apagado.

## Explosões

- **No ar:** duas sequências de imagens de explosão de verdade (`efeitos/`, dos arquivos "Realtime explosion"
  Explosion 1 e 2; origem e licença a confirmar), com clarão, faíscas e destroços em chamas que caem.
- **No chão ou numa construção:** explosão maior, poeira, faíscas, destroços que quicam e as chapas de metal da
  simulação do `explosionfisic.blend` (207 chapas que voam com a velocidade das partículas da simulação, giram e ficam
  espalhadas no chão), mais um foco de fogo com fumaça preta que fica queimando. A câmera treme e se afasta para mostrar.
- **Na água:** coluna d'água, espuma e um pouco de fogo.

## Sons e música

Os sons ficam em `SONS/`.

- **Motor:** ronco de turbina em repetição, mais agudo e mais alto com a velocidade. Acelerando, entra o ronco da
  pós-combustão.
- **Armas:** disparo do canhão (os tiros dos inimigos também soam, mais longe e do lado de onde vêm), lançamento de
  míssil (estouro, ronco do motor e o míssil indo embora) e flares.
- **Míssil inimigo:** o ronco do motor dele fica mais alto e mais agudo conforme chega perto, e passa zunindo quando
  erra.
- **Caça passando perto:** o jogo calcula quando e a que distância cada inimigo vai passar e começa o som adiantado,
  para o pico cair na passagem. Até 100 m toca o rasante (`PASSANDO LADO RAPIDO.mp3`); até 280 m, a passagem mais longe
  (`AVIAO PASSANDO 1.mp3`). O som vem do lado em que o caça está.
- **Míssil vindo:** os bipes de `alarme_missil.mp3` (feito por nós na versão 12.3, mais forte no alto-falante do celular)
  repetem enquanto um míssil persegue você e ficam mais agudos
  quando ele chega perto.
- **Explosões:** no ar, no chão (com destroços caindo) e na água. O míssil explodindo (versão 9.1) tem três sons que se revezam,
  `missil_explode_1.mp3`, `_2` e `_3`, montados pelo computador a partir das gravações abaixo: um estalo seco, a pancada e o ronco
  que vai embora. De longe chega mais abafado.

Do Freesound, licença CC0:
[Idle F-22 Jet Plane](https://freesound.org/people/qubodup/sounds/187734/),
[Autocannon Shot 1](https://freesound.org/people/qubodup/sounds/854183/) e
[Big Water Splash](https://freesound.org/people/qubodup/sounds/442773/), por qubodup;
[Afterburner](https://freesound.org/people/TiesWijnen/sounds/413312/), por TiesWijnen;
[rpg launcher](https://freesound.org/people/klangfabrik/sounds/249298/), por klangfabrik;
[Rocket Loop](https://freesound.org/people/Mozfoo/sounds/458377/), por Mozfoo;
[Woosh](https://freesound.org/people/northern87/sounds/88532/), por northern87;
[flare fire into sky](https://freesound.org/people/kyles/sounds/450833/), por kyles;
[explosion big 01](https://freesound.org/people/derplayer/sounds/587194/), por derplayer;
[Deep Explosion with Falling Debris](https://freesound.org/people/Robo9418/sounds/841831/), por Robo9418;
[CTS 7290](https://freesound.org/people/areniporgen/sounds/693421/), por areniporgen.

**Rádio dos pilotos** (refeito na versão 9.1, em `radio/`): nos combates a equipe conversa pelo rádio, mas pouco. No mata-mata
falam os companheiros e o Comando; na sobrevivência, só o Comando. Momentos em que falam:

| Quando | Quem fala | Exemplo |
| --- | --- | --- |
| Começo do combate | Comando | "Esquadrão, aqui é o Comando. Armas liberadas. Boa caçada!" |
| Você derruba um inimigo | Um companheiro ou o Comando | "Mandou bem, líder!" / "Abate confirmado." |
| Um companheiro derruba um inimigo | Ele mesmo | "Peguei ele! Menos um!" |
| Um companheiro é derrubado | Ele e, às vezes, outro da equipe | "Fui atingido. Ejetando!" / "Perdemos um dos nossos." |
| Um companheiro está quase caindo (casco abaixo de 40%) | Ele mesmo | "Tem um atrás de mim. Preciso de apoio!" |
| Você está quase caindo (casco abaixo de 30%) | Comando | "Líder, seu avião está muito danificado. Cuidado!" |
| Você é derrubado e volta | Um companheiro e o Comando | "O líder caiu! Continuem lutando!" |
| A cada 3 níveis da sobrevivência | Comando | "Cuidado, líder. Vem gente boa por aí." |
| Último minuto e fim da partida | Comando | "Falta um minuto. Deem tudo!" |

Depois de uma fala, o rádio fica quieto por 20 s (no `valores.js`, categoria Rádio dos pilotos); só as
urgentes furam esse silêncio. Cada tipo de fala tem também um intervalo mínimo, para não repetir. Não há aviso falado de míssil:
para isso existem a sirene e a placa vermelha. O volume fica em Configurações (em 0 o rádio desliga), e a legenda, em Mostrar mais
avisos.

As 48 falas foram geradas no computador com o [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), da Supertone (licença
OpenRAIL-M), todas com a mesma voz (M2), e tratadas para soar como rádio: só a faixa de 270 a 3.700 Hz e o volume apertado. São
MP3 pequenos, um atrás do outro em `radio/vozes_2.bin` (438 KB), com o índice e os textos em `radio/falas_2.json`; cada fala é
aberta só na hora de tocar. O estalo de quem aperta o botão, o chiado por baixo e o "kshh" de quem solta são feitos pelo jogo na
hora. Para trocar as falas, gere os dois arquivos com outro número no nome (o jogo guarda os arquivos pelo nome) e mude
`ARQ_RADIO` no `index.html`.

As missões têm mais 17 falas do Comando, com a mesma voz e feitas do mesmo jeito, em `radio/vozes_missoes.bin` (209 KB) e
`radio/falas_missoes.json`. São baixadas só quando uma missão começa, e cada uma toca no máximo uma vez por missão.

**Música** (em `musica/`): o tema do menu toca nas telas do menu, no voo livre e no fim de voo; o de batalha, nos
combates. A troca é suave e a música abaixa na pausa; o volume dela fica em Configurações. As duas são de Kevin MacLeod
([incompetech.com](https://incompetech.com/)), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
editadas para tocar em loop e com o volume igualado:
[Five Armies](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100875) (menu) e
[Clash Defiant](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600003) (batalha). Os sons dos menus
(o tique ao passar por uma opção e ao escolher) são gerados pelo jogo.

## Comandos

Há dois jeitos de pilotar, escolhidos em Configurações:

- **Fácil** (o padrão desde a versão 8.0): o manche aponta para onde o caça vai. Para o lado ele já vira, para cima
  sobe e para baixo desce; na diagonal faz os dois juntos. As asas inclinam sozinhas para acompanhar a curva e voltam ao
  nível quando o manche é solto. Meio segundo depois de soltar, sem inimigo na mira, o nariz também volta devagar ao horizonte
  (versão 9.1; desliga em Configurações). O nariz para a 80° para cima ou para baixo (sem looping).
- **Profissional** (o de antes): para o lado só inclina as asas; para curvar, incline e puxe o manche. Dá para fazer
  looping e voar de cabeça para baixo.

A curva mais fechada é a mesma nos dois: o que muda é só como o manche pede a curva. No fácil, desde a versão 9.0, a câmera
fica firme nas curvas (inclina só 28% do que o caça inclina) e uma ajuda puxa o nariz sozinha na última hora, para não bater
no chão; as duas coisas desligam em Configurações.

| Tecla     | O que faz                                   |
| --------- | ------------------------------------------- |
| ↑ ↓       | Fácil: subir / descer. Profissional: ↓ puxa o manche (nariz sobe), ↑ empurra |
| ← →       | Fácil: virar para a esquerda / para a direita. Profissional: inclinar as asas |
| A D       | Leme: vira o nariz de lado                  |
| W S       | Segure: W acelera (gasta gasolina), S freia |
| Z         | Metralhadora                                |
| Espaço    | Míssil guiado                               |
| X         | Foguete                                     |
| F         | Flares                                      |
| T         | Segure para olhar para trás (câmera na frente do avião) |
| C         | Trocar câmera (atrás do avião ou cabine)    |
| I         | Inverter ↑ ↓                                |
| P ou Esc  | Pausar (na pausa: configurações, trocar de caça ou voltar ao menu) |
| R         | Recomeçar (nos combates, começa tudo de novo) |
| H         | Mostrar ou esconder a lista de comandos     |

**Controle de videogame** (versão 9.0; os nomes são os do Xbox): analógico esquerdo pilota, RT acelera, LT freia, A ou RB
atira, B lança o míssil guiado, X o foguete, Y solta os flares, LB olha para trás, Select troca a câmera e Start pausa.

**Mouse** (versão 9.0, liga em Configurações): ele vira o manche; o botão esquerdo atira, o direito lança o míssil guiado e o do
meio solta os flares.

## No celular

O jogo é só na horizontal: com o celular em pé ele pausa e pede para deitar o aparelho. Ao decolar, entra em tela cheia.

- **Lado esquerdo:** encoste e arraste para pilotar. O manche aparece onde o dedo encostou e, desde a versão 9.1, vai atrás do
  dedo quando ele se afasta: para virar para o outro lado basta voltar um pouco. No controle fácil, arraste
  para onde o caça deve ir (para o lado vira, para cima sobe); no profissional, para baixo o nariz sobe e para os lados
  inclina as asas.
- **Lado direito:** os botões de acelerar e frear (segure, um em cima do outro), tiro (segure), míssil, foguete e flares,
  com a quantidade que sobra de cada um.
- **Em cima:** olhar para trás (segure), trocar câmera e pausar.

Os botões são redondos, com o ícone da arma e o anel de munição; em Configurações dá para mudar o tamanho (80% a 130%) e a
força deles (30% a 100%). Os poucos avisos aparecem
embaixo do avião, à esquerda dos botões, e somem logo; a faixa de inimigo abatido e de nível novo passa em cima, embaixo do placar. O
celular vibra quando você é atingido e quando derruba alguém (Android).

No celular os gráficos começam no médio (texturas menores, menos árvores e um alcance menor das texturas do chão), para
rodar liso; dá para trocar em Configurações. Os caças do computador, de longe (mais de 700 m), viram uma silhueta
simples do mesmo tamanho, para não pesar.

## App e jogo sem internet

Em **Configurações**, na parte **Jogar sem internet**:

- **Baixar tudo** guarda neste aparelho os arquivos que o jogo usa (uns 47 MB no celular, com as versões
  menores das texturas). Depois disso o jogo abre e roda sem internet. Se a internet cair no meio, é só tocar de novo para continuar.
- **Instalar o app** (Chrome e Edge, no Android e no computador) põe o jogo com ícone próprio, em tela cheia e deitado.
  No iPhone e no iPad: Compartilhar → Adicionar à Tela de Início.

Quem guarda os arquivos é o service worker (`sw.js`): a página vem da internet quando dá, para pegar a versão nova; o
resto vem da cópia guardada, e o que o jogo carregar com internet também fica guardado. O manifesto do app é o
`manifest.webmanifest` e os ícones ficam em `icones/` (`voo9-*.png`, o caça contra o sol, da versão 9.0). No aparelho com o
app instalado, o jogo tira da cópia guardada os arquivos que as versões novas não usam mais (`limparCopiasVelhas()`).

O botão **Atualizar versão**, no menu principal, compara a versão do aparelho com a publicada e, se houver uma nova, instala e
recarrega o jogo.

## Como o voo funciona

- **Decolagem** (dezembro de 2026, por enquanto só nas montanhas): o voo começa com o caça parado dentro de um hangar, com as rodas no chão.
  Segurando Acelera ele corre na pista e, a 270 km/h, a placa manda subir: é levar o manche para o lado que ela diz. Ele sai do chão perto dos
  300 km/h, uns 350 a 450 m depois da porta, as rodas recolhem e o voo passa a ser da pessoa. Quem fica parado 15 s decola sozinho. Quem
  acelera e não sobe passa do fim da pista, bate e volta ao mesmo hangar em 3 s, sem acabar a partida nem dar ponto a ninguém. Quem para no
  fim da pista sai do hangar de novo. No chão as armas ficam guardadas e ninguém ataca quem está na pista; os caças do computador saem sozinhos
  dos hangares deles, e na sobrevivência o primeiro nível só começa quando a pessoa sobe. Depois de subir, quem cai no mata-mata
  volta voando, e no voo livre sai de um hangar outra vez. Os números ficam no `valores.js`, categoria Decolagem.
- **Velocidade:** sem acelerar nem frear, o caça fica nos 1.000 km/h (subindo perde um pouco, mergulhando ganha).
  Acelerar (W ou o botão de cima) leva a 2.500 km/h em uns 4,5 s. Frear (S ou o botão de baixo) não gasta nada: o caça cai
  rápido até 250 km/h (de 1.500 km/h, em 2 s) e, segurando, fica nisso.
- **Gasolina:** o tanque cheio dura 15 s de acelerador apertado. Solto, ele enche 5% por segundo (20 s do zero ao cheio),
  então dá para usar um pouco mesmo sem esperar encher. Se acabar com o botão apertado, é preciso soltar para acelerar de
  novo com o que voltou.
- **Curva:** o nariz gira uns 46° por segundo até 1.000 km/h (mais rápido se estiver devagar); daí até 2.500 km/h o caça
  vai ficando pesado, até 28° por segundo. No controle fácil o manche para o lado já faz essa curva (as asas inclinam
  68° sozinhas, só para acompanhar). No profissional é como num caça de verdade: inclinar as asas sozinho não vira;
  incline (← →) e puxe o manche (↓): quanto mais inclinado, mais a puxada vira o nariz.
- **Sem piloto automático no profissional:** o caça fica na posição em que você deixou. Inclinado, de faca ou de cabeça
  para baixo, ele continua assim até você mexer de novo. No fácil, as asas voltam sozinhas ao nível.
- **Estol:** abaixo de 270 km/h as asas perdem sustentação. O nariz cai aos poucos, o caça afunda e aparece o aviso
  ESTOL até ganhar velocidade de novo. Segurando o freio até os 250 km/h, ele estola: é só soltar o freio e baixar o nariz.
- **Teto:** acima de 12.000 m o ar fica rarefeito e o caça perde velocidade.
- **Batida:** bater no chão, numa árvore, numa construção ou na água explode o caça (ou faz o respingo). Perto de bater
  aparece o aviso SUBA e, no controle fácil, a ajuda puxa o nariz sozinha. No voo livre o
  voo recomeça sozinho; na sobrevivência, acaba o voo; no mata-mata, você volta na base da equipe.

O mundo não tem fim: na floresta, a mata e a serra se repetem em todas as direções; em volta da cidade vêm as lavouras e
depois a mata; nas ilhas, o mar continua em volta. As árvores e as nuvens são reposicionadas em volta do avião
enquanto ele voa.

## Testes

Cada erro que aparece no jogo vira um teste, para nunca mais voltar. Eles ficam em `testes/telas/`: cada arquivo abre o jogo num navegador
sem janela e sem som, num celular de mentira, joga e confere. Nenhum usa a conta nem os dados de alguém. Precisa do
[Bun](https://bun.sh/) e do Edge ou do Chrome.

- **Com um clique:** o atalho **Testes Voo Livre** abre uma janela com o botão **Rodar todos os testes**, o resultado de cada um, o que cada
  um confere e o histórico das rodadas. Para pôr o atalho na área de trabalho: `bun testes/programa/programa.js --atalho`.
- **No terminal:** `bun testes/rodar.js` roda todos, um por vez; `bun testes/rodar.js flares`, só os que têm "flares" no nome; com
  `--juntos=3` anda mais depressa e pesa mais no computador. Um só: `bun testes/telas/teste-flares-voltam.ts`.
- **Antes de subir, sempre:** a trava do `git push` separa a versão exata que vai subir e roda todos os testes nela. Se um falhar, ou se
  não der para rodar, a subida para. Num computador novo, instale a trava com `bun testes/programa/programa.js --instalar`.

A janela, o terminal e a trava usam o mesmo motor (`testes/programa/rodadas.js`) e o mesmo histórico (`testes/historico/`, que não vai para
o repositório). O programa roda sempre pelo código: montar um `.exe` dele fez o antivírus isolar o programa e travou o computador.

Erro novo: primeiro o teste que falha mostrando o erro, depois o conserto. As três primeiras linhas de cada teste dizem o nome, o que ele
confere e de onde veio; o DE ONDE VEM começa com a área em que o teste aparece na janela. O que todos usam fica em
`testes/telas/apoio/jogo.js`.

## Como publicar uma versão nova

O site é publicado pelo GitHub Pages a partir da pasta raiz do branch `main`. Qualquer alteração enviada ao `main`
aparece no endereço acima em cerca de um minuto, e só depois de passar pela trava dos testes. O jogo é o `index.html` mais:

| Arquivo | O que é |
| --- | --- |
| `valores.js` | A lista única dos números do jogo |
| `economia.js` | As regras de moedas, peças, caixas, níveis, medalhas e melhorias |
| `hangar.js`, `hangar.css` | As telas do hangar, das caixas, dos prêmios, do perfil e do fim da partida |
| `hangar3d.js`, `trem.js` | O hangar em 3D e o trem de pouso dos caças |
| `armas3d.js` | Os mísseis de cada caça, pendurados nas asas e no ar |
| `tour.js`, `tour.css` | A história, o treino com o comandante e o passeio pelos menus |

A biblioteca 3D (three.js r147) vai junto, em `js/`, para o jogo rodar sem internet. Só as letras ([Teko](https://fonts.google.com/specimen/Teko), da Indian
Type Foundry, e [B612](https://fonts.google.com/specimen/B612), da PolarSys, licença OFL 1.1, que permite vender) vêm do Google: a abertura do jogo não
espera por elas e, sem elas, ele usa as do aparelho.

Se um arquivo do jogo mudar mantendo o mesmo nome (um modelo, uma textura, um som), aumente o número do cache em
`sw.js` (`ARQUIVOS`) e em `index.html` (`CACHE_ARQUIVOS`): assim quem baixou o jogo recebe o arquivo novo. Arquivo novo,
com nome novo, não precisa disso; só precisa entrar na lista de `arquivosDoJogo()` no `index.html`, para o "Baixar
tudo" pegar. Ao mudar o `valores.js`, suba o número de `?v=` no `index.html` (nos dois lugares); ao mudar qualquer outro
da tabela acima, o dele no `index.html` (nos dois lugares). Se alguém esquecer, o teste "Versão nova: o arquivo que mudou chega a quem já tem o jogo" acusa.

**Saíram na versão 12.3:** os modelos e as fotos dos caças com nome `*_12` e `texturas/fotos_12.webp`. Os do F-16D, do F-16C e do F-14 tinham origem duvidosa; os
novos são nossos. Quem já tem o jogo no aparelho perde essas cópias sozinho.

**Arquivos sem uso desde a versão 12.0:** `modelos/*_9.glb`, `modelos/*_91_peq.glb` e `modelos/*_11.webp` (agora são `*_123.glb`,
`*_123_peq.glb` e `*_123.webp`), `texturas/fotos.webp`, `texturas/hangar.webp`, `texturas/hangar_peq.webp` e as miniaturas
`cenarios/*_mini9.jpg` (agora são `*_12.webp`). Quem já tem o jogo no aparelho perde essas cópias sozinho.

**Arquivos sem uso desde a versão 11.0:** as fotos `modelos/*_9.jpg`; agora são `modelos/*_11.webp`.

**Arquivos sem uso desde a versão 9.1:** `modelos/*_9_peq.glb`, `SONS/explosao_pequena.mp3`, `radio/falas_1.json` e
`radio/vozes_1.bin`.

**Arquivos sem uso desde a versão 9.0:** `modelos/f14.glb`, `f16.glb`, `f18.glb` e `viper.glb` com as suas fotos `.jpg`,
`icones/icone-*.png` e as miniaturas `ceu/*_mini.jpg` e `cenarios/*_mini.jpg`. Ficaram na pasta de propósito.
