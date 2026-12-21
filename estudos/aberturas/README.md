# Aberturas de Sofia Holmes

Três estudos para decidir como entrar no convite. Cada opção pode ser reproduzida, pausada, revista quadro a quadro e pulada. O HTML funciona offline depois de gerado. O convite publicado continua independente deste estudo.

| Ensaio | Duração | Movimento |
| --- | --- | --- |
| O atlas | 5,8 s | Um volume se abre e a folha curva revela uma trilha até o 221B, em uma Londres imaginária. |
| O brasão | 4,8 s | A câmera gira sobre o metal e recua até revelar as iniciais SH e o título. |
| O livro | 5,2 s | O plano começa sobre as iniciais da capa e termina na página ilustrada. Em telas estreitas, a câmera se aproxima dessa página. |

A peça termina em uma reprodução do topo do convite. O mapa é fictício. O leitor não recebe os dados da festa, e a prévia não carrega os scripts de confirmação nem de investigação.

## Gerar a prévia

Com Node.js 22 ou mais recente, a partir desta pasta, execute

```sh
npm ci
npx playwright-core install chromium webkit
npm run build
npm test
```

Abra `aberturas-sofia.html` no navegador. O botão **Pular** vai direto para a imagem final. A barra de tempo aceita toque e as setas movem a animação em intervalos de 0,1 s. A preferência do sistema por movimento reduzido impede a reprodução automática.

O gerador usa as definições SVG da ilustração pública e as fontes locais de `docs`. Um Chromium sem interface desenha os materiais uma vez e os comprime em WebP. A opção `npm run build -- --hd` preserva a resolução integral. O arquivo de saída reúne os materiais, a fonte, as licenças e o código. O navegador não precisa de servidor, biblioteca externa, áudio ou arquivos de vídeo para reproduzir a prévia.

## Onde ajustar o movimento

- `cinema.js` calcula a projeção da folha, a luz, o enquadramento e os três movimentos de câmera.
- `controles.js` trata a seleção de cenas, a pausa e as mudanças de visibilidade da aba.
- `desenho.js` reúne primitivas de desenho, coordenadas e camadas do brasão.
- `materiais.js`, `mapas.js`, `livro.js` e `brasao.js` desenham as superfícies da cena com sementes fixas.

O teste usa Chromium e WebKit nas larguras de 320, 360, 390, 412, 728 e 1366 px. Verifica os controles, os tamanhos de toque, os quadros, o movimento reduzido e a ausência de acessos à rede.
