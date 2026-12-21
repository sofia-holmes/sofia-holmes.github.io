---
name: "Carta de mistério"
description: "Convite vitoriano com gravuras que se podem examinar."
colors:
  verde: "#173e2e"
  vinho: "#761f1c"
  ouro: "#d6ad68"
  papel: "#f9daaa"
  tinta: "#301f14"
  marfim: "#fff6db"
  couro: "#122512"
  bilhete: "#fae2b4"
  filete: "#a27339"
  fechar: "#521911"
typography:
  jornal:
    fontFamily: "UnifrakturMaguntia, Georgia, serif"
    fontWeight: 400
  titulo:
    fontFamily: "Alex Brush, Book Antiqua, Georgia, serif"
    fontSize: "clamp(1.9rem, 11.2cqw, 3.8rem)"
    fontWeight: 400
    lineHeight: 1.05
  leitura:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "100%"
    fontWeight: 500
    lineHeight: 1.3
  acao:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "clamp(1.05rem, 5.42cqw, 1.6rem)"
    fontWeight: 700
    lineHeight: 1.1
  secundaria:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "clamp(.875rem, 4.4cqw, 1.23rem)"
    fontWeight: 700
    lineHeight: 1.1
  pista:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "clamp(1rem, 4.7vw, 1.2rem)"
    fontWeight: 500
    lineHeight: 1.32
  etapa:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: ".85rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: ".09em"
  comando:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.2
rounded:
  placa: "7px"
  continuar: "6px"
  circulo: "50%"
spacing:
  intervalo: "3.3cqw"
  icone: ".49em"
components:
  confirmar:
    backgroundColor: "{colors.verde}"
    textColor: "{colors.marfim}"
    typography: "{typography.acao}"
    rounded: "{rounded.placa}"
    width: "100%"
    padding: ".48em .8em"
  secundaria:
    backgroundColor: "{colors.vinho}"
    textColor: "{colors.marfim}"
    typography: "{typography.secundaria}"
    rounded: "{rounded.placa}"
    padding: ".38em .36em"
  objeto:
    backgroundColor: "transparent"
    padding: "0"
  exame:
    backgroundColor: "{colors.bilhete}"
    width: "min(90%, 26rem)"
    padding: "2.5rem 1.4rem 1.6rem"
  fechar:
    textColor: "{colors.fechar}"
    rounded: "{rounded.circulo}"
    size: "44px"
    padding: "0"
  continuar:
    backgroundColor: "{colors.verde}"
    textColor: "{colors.marfim}"
    typography: "{typography.comando}"
    rounded: "{rounded.continuar}"
    padding: ".7rem 1.35rem"
---

# Design System: Carta de mistério

## Overview

**Creative North Star: "A carta sobre a escrivaninha"**

As flores, o jornal e o mapa ocupam as bordas do papel amarelado. No centro, o espaço livre dá destaque à moldura e à caligrafia.

No modo com mistério, o carimbo “Confidencial” e o convite a resolver o caso ocupam o lugar dos detalhes e das placas. Ao abrir os detalhes da entrega, o leitor vê o carimbo “É aqui”, os nomes das ruas e o acesso ao Google Maps. O modo direto já abre a carta completa. Sem um convite válido, as gravuras ficam inativas e a carta pede o link completo.

**Traços principais**

- Gravuras vitorianas com hachuras e reflexos de metal.
- Leitura centralizada sobre papel texturizado.
- Objetos que se ampliam ao toque, ao clique ou pelo teclado.

## Colors

O verde do esmalte destaca a ação principal. O vinho identifica as placas de endereço e presente. Um filete dourado contorna cada placa por dentro. A tinta escura aparece no papel e o marfim nos rótulos sobre esmalte. O couro verde-escuro enquadra as folhas quando há espaço.

## Typography

A caligrafia de Alex Brush assina a carta e dá nome às gravuras. A Alegreya conduz a leitura em peso 500 e destaca comandos e números em 700. A UnifrakturMaguntia aparece no cabeçalho do jornal ilustrado. As três fontes são locais, com Georgia e serif como alternativas.

O título acompanha a largura da folha. No bilhete, a pista acompanha a largura da tela e ocupa até 29ch. A etapa aparece em maiúsculas entre dois traços finos.

## Layout

O livro aberto permanece sobre a escrivaninha. A folha e a dobra cabem juntas na tela. Em uma folha, as gravuras ficam acima da carta. Em duas, ficam na página esquerda e a carta na direita. O livro usa duas páginas a partir de 480px em paisagem ou de 700px em qualquer orientação.

As gravuras ocupam 12 colunas e 28 linhas na proporção 1000 × 924. No fim do desafio, a frase “Entregue o distintivo à Sofia Holmes” aparece entre o título e a data. Em folhas curtas, a frase ocupa a linha do título. A placa de confirmação ocupa uma linha inteira. A de endereço divide a linha seguinte com a de presente, se houver. As duas linhas ficam acima do envelope e das flores. Em folhas baixas, a data fica mais compacta. Em telas de até 34rem de altura e pelo menos 30rem de largura, o bilhete com pista põe a gravura à esquerda do texto.

O envelope lacrado é uma gravura independente, inclinada e parcialmente cortada pelas bordas esquerda e inferior da página do convite. A cera fica no encontro das abas, com 30px de diâmetro na tela de 390px. Em espaços menores, toda a peça encolhe na mesma proporção. Ao examinar a carta, o leitor vê o envelope inteiro de frente.

## Movimento

Na primeira visita e a cada recarga, a primeira imagem é o livro fechado sobre a mesa. A luz e as asas começam a se mover quando a capa aparece. A carta permanece guardada até a pessoa abrir o livro, inclusive na apresentação estática.

A abertura termina quando a capa chega à mesa. A sombra e a borboleta acompanham a virada. Ao arrastar, a capa segue o dedo e pode voltar ao ponto inicial.

Com um convite válido, a borboleta pousa no aro da lupa antes da primeira pista e mexe as asas a cada cinco segundos. Tocar nela ou na lupa inicia o voo até a margem direita, acima do Big Ben. O bilhete abre ao fim do voo. Ao retomar a investigação ou abrir o livro sem dados, a borboleta já fica à direita. Com movimento reduzido, a abertura e a troca de posição são imediatas e as asas ficam paradas.

## Elevation & Depth

As sombras das gravuras acompanham os contornos em SVG. A folha projeta uma sombra curta e outra difusa sobre o couro. As placas combinam dois filetes internos com uma sombra baixa. Ao examinar uma peça, um fundo castanho com 70% de opacidade separa o bilhete da carta.

## Shapes

As folhas têm cantos retos. As placas têm cantos ligeiramente arredondados e ícones de traço fino com pontas redondas. O botão de fechar e a marca de progresso na lente são circulares.

## Components

- **Placas.** Os botões da carta mantêm pelo menos 44px de altura. Clareiam sob o ponteiro, cedem 1px ao pressionar e recebem contorno escuro ao ganhar foco pelo teclado.
- **Dica de presente.** O bilhete mostra o pacote, os dois tamanhos em colunas e a lista de ideias. Em telas baixas no modo paisagem, o pacote e o título vão para a esquerda dos detalhes.
- **Gravura.** Um botão transparente envolve cada peça. A ilustração cresce sob o ponteiro e encolhe ao pressionar. O foco combina contorno vermelho e halo claro.
- **Ampliação.** O diálogo reaproveita a gravura com outro enquadramento. Abre com foco em fechar e devolve o foco à peça de origem ao sair.
- **Investigação.** A lupa inicia o jogo e mostra o número da pista. “Seguir a pista” fecha o bilhete para investigar a carta. Ao encontrar o selo, o leitor vê o distintivo. “Ver os detalhes da entrega” leva o foco à data e ao local. Fechar o bilhete mantém os dados em sigilo. Uma miniatura em SVG (1,85rem) substitui o número na lupa e permite rever a conquista. No modo direto, o botão final diz “Voltar ao convite”.

## Do's and Don'ts

### Do:

- **Do** Mantenha as áreas de toque nas partes da gravura que ultrapassam a célula.
- **Do** Preserve pelo menos 44px de altura nos comandos do bilhete.

### Don't:

- **Don't** Dependa do ponteiro para revelar uma pista.
- **Don't** Ative as animações de entrada quando o visitante preferir movimento reduzido.
