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
  fechar: "#521911"
  recomecar: "#6b1d0e"
typography:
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
  mapa:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "clamp(.9rem, 4.05cqw, 1.24rem)"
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
    width: "83.333333%"
    padding: ".48em .8em"
  mapa:
    backgroundColor: "{colors.vinho}"
    textColor: "{colors.marfim}"
    typography: "{typography.mapa}"
    rounded: "{rounded.placa}"
    width: "50%"
    padding: ".48em .8em"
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
  recomecar:
    textColor: "{colors.recomecar}"
    typography: "{typography.comando}"
    padding: ".7rem 1.35rem"
---

# Design System: Carta de mistério

## Overview

**Creative North Star: "A carta sobre a escrivaninha"**

As flores, o jornal e o mapa ocupam as bordas do papel amarelado. No centro, o espaço livre dá destaque à moldura e à caligrafia.

No modo com mistério, o carimbo “Confidencial” e o convite a resolver o caso ocupam o lugar dos detalhes e das placas. A carta e o mapa deixam o leitor descobrir por onde começar. O mapa ganha o carimbo “É aqui”, os nomes das ruas e o acesso ao Google Maps quando o caso é resolvido. O modo direto já abre a carta completa.

**Traços principais**

- Gravuras vitorianas com hachuras e reflexos de metal.
- Leitura centralizada sobre papel texturizado.
- Objetos que se ampliam ao toque, ao clique ou pelo teclado.

## Colors

O verde do esmalte destaca a ação principal. O vinho identifica a placa menor e o ouro desenha o filete interno. A tinta escura aparece no papel e o marfim nos rótulos sobre esmalte. O couro verde-escuro enquadra as folhas quando há espaço.

## Typography

A caligrafia de Alex Brush assina a carta e dá nome às gravuras. A Alegreya conduz a leitura em peso 500 e destaca comandos e números em 700. A UnifrakturMaguntia aparece no cabeçalho do jornal ilustrado. As três fontes são locais, com Georgia e serif como alternativas.

O título acompanha a largura da folha. No bilhete, a pista acompanha a largura da tela e ocupa até 29ch. A etapa aparece em maiúsculas entre dois traços finos.

## Layout

O livro aberto permanece sobre a escrivaninha. A folha, a dobra e a aba de fechar cabem juntas na tela. Em uma folha, as gravuras ficam acima da carta. Em duas, ficam na página esquerda e a carta na direita. O livro usa duas páginas a partir de 480px em paisagem ou de 700px em qualquer orientação.

As gravuras ocupam 12 colunas e 28 linhas na proporção 1000 × 924. A carta reserva a mesma posição para o título antes e depois de resolver o caso. Quando falta altura, as placas de confirmação e mapa ficam lado a lado. Em telas de até 34rem de altura e pelo menos 30rem de largura, o bilhete com pista põe a gravura à esquerda do texto.

## Movimento

A abertura termina quando a capa chega à mesa. A sombra, a borboleta e o marcador acompanham a mesma virada. Ao arrastar, a capa segue o dedo e pode voltar ao ponto inicial. Com a preferência de movimento reduzido, abrir e fechar por toque ou teclado leva diretamente à posição final.

## Elevation & Depth

As sombras das gravuras acompanham os contornos em SVG. A folha projeta uma sombra curta e outra difusa sobre o couro. As placas combinam dois filetes internos com uma sombra baixa. Ao examinar uma peça, um fundo castanho com 70% de opacidade separa o bilhete da carta.

## Shapes

As folhas têm cantos retos. As placas têm cantos ligeiramente arredondados e ícones de traço fino com pontas redondas. O botão de fechar e a marca de progresso na lente são circulares.

## Components

- **Placas.** Os links mantêm pelo menos 46px de altura. Clareiam sob o ponteiro, cedem 1px ao pressionar e recebem contorno escuro ao ganhar foco pelo teclado.
- **Gravura.** Um botão transparente envolve cada peça. A ilustração cresce sob o ponteiro e encolhe ao pressionar. O foco combina contorno vermelho e halo claro.
- **Ampliação.** O diálogo reaproveita a gravura com outro enquadramento. Abre com foco em fechar e devolve o foco à peça de origem ao sair.
- **Investigação.** A lupa inicia o jogo e mostra o número da pista. O comando verde retorna à carta. Depois da terceira pista, o distintivo aparece no bilhete e uma miniatura em SVG (1,85rem) substitui o número na lupa. Um comando sublinhado permite recomeçar.

## Do's and Don'ts

### Do:

- **Do** Mantenha as áreas de toque nas partes da gravura que ultrapassam a célula.
- **Do** Preserve pelo menos 44px de altura nos comandos do bilhete.

### Don't:

- **Don't** Dependa do ponteiro para revelar uma pista.
- **Don't** Ative as animações de entrada quando o visitante preferir movimento reduzido.
