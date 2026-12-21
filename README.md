# Sofia Holmes

[Convite do aniversário da Sofia](https://sofia-holmes.github.io/), publicado pelo GitHub Pages a partir de `main`, na pasta [docs](docs/). É uma página estática, sem servidor próprio, cadastro ou dependências de execução.

## Compartilhar com os convidados

A família pode copiar um dos dois links gerados na pasta local `.private/`. A parte pública `?v=livro` identifica a prévia com a capa de Sofia Holmes. Os links anteriores continuam abrindo o convite.

- **Com desafio** · `convite.txt` termina em `#dados=…`. O selo revela o distintivo. Ao tocar em “Ver os detalhes da entrega”, a pessoa vê “Entregue o distintivo à Sofia Holmes”, a data, o horário, o endereço, os botões e o destino no mapa. Se fechar o bilhete antes, pode retomá-lo pela lupa ou pelo selo.
- **Direto** · `convite-direto.txt` acrescenta `&mostrarDados=TRUE`. Os detalhes aparecem imediatamente e o jogo continua disponível.

O primeiro parâmetro do fragmento, `dados`, é um JSON em UTF-8 codificado em Base64URL. Ele inclui a data, o horário, o local, o endereço completo e o telefone. O campo opcional `planta` traz a chave para abrir a planta ilustrada e as dicas de presente no lacre da página. O desenho, os tamanhos e a lista de ideias ficam fora do link. O segundo parâmetro, `mostrarDados`, é opcional. Só o valor `TRUE` pula o desafio, com qualquer combinação de maiúsculas e minúsculas.

Sem dados válidos, a capa abre, as 11 gravuras ficam inativas e a carta orienta a pessoa a abrir o link completo. Usar apenas `mostrarDados=TRUE` mantém as gravuras inativas.

**Compartilhe os links só com os convidados.** Os dados da festa ficam após o `#`, fora da requisição ao GitHub Pages. Base64 é reversível. Quem recebe o link pode ler, alterar ou repassar os dados e pular o desafio. O WhatsApp e o Google Maps só são abertos ao tocar nos respectivos botões. A pessoa ainda precisa enviar a mensagem no WhatsApp para confirmar presença.

Os links antigos com a chave logo após o `#` continuam funcionando, inclusive com `?mostrarDados=TRUE` antes do fragmento. Eles leem os dados, a planta e as dicas do lacre da página com Web Crypto (AES-GCM).

## Atualizar os dados

Use Node.js 22.7 ou mais recente. O diretório local `.private/` está no `.gitignore`. Guarde uma cópia privada do arquivo da festa e da chave original.

1. Em `.private/festa.json`, preencha como texto os campos `data` (AAAA-MM-DD), `hora` (HH:MM), `local`, `rua` com o número, `bairro`, `cidade`, `uf`, `cep` (00000-000) e `telefone` (55, DDD e número, só dígitos).
2. Preserve `.private/link.txt`, o link original com a chave do lacre. Em um novo clone, recupere-o da cópia privada.
3. Execute `node scripts/selar.mjs`. O script gera os dois links e só atualiza o atributo `data-lacre` em [docs/index.html](docs/index.html) quando há mudanças nos dados, no mapa ou nas dicas.
4. Execute `node --test` e confira as alterações antes de publicar. Se mudar algum dado codificado no link, envie aos convidados a nova versão. Cada link com `#dados=` conserva as informações da época em que foi gerado.

## Dica de presente

Para exibir o botão, inclua o objeto opcional `presentes` em `.private/festa.json`. Use os campos de texto `roupas` e `sapatos` para os tamanhos e uma lista de textos em `ideias`. Execute o gerador novamente. Os convites que já incluem a chave `planta` recebem as dicas quando a página é atualizada.

**Confirmar presença** ocupa a primeira linha. **Ver endereço** e **Dica de presente** ficam juntos abaixo. O bilhete abre sobre a carta e preserva a investigação. Sem dicas, o botão de endereço ocupa a segunda linha inteira.

## Ilustração e mistério

O convite começa com o livro fechado sobre a mesa, inclusive ao recarregar a página. Toque na capa, arraste-a para a esquerda ou use Enter ou Espaço para abrir. A carta continua sobre a mesa, em uma ou duas páginas conforme o espaço disponível.

O HTML guarda a carta em um elemento `details` fechado. O [script do livro](docs/livro.js) inicia no cabeçalho e monta a capa assim que o navegador termina de ler o HTML, sem esperar pelos dados da festa. A primeira exibição aguarda a textura da mesa e a fonte da capa. Se a animação estiver indisponível, tocar na capa estática revela a mesma carta.

O topo é composto por desenhos SVG, com as matrizes em `svg.gravuras` na própria página para que o WebKit também resolva as tintas, máscaras e recortes. Cada botão `data-objeto` referencia um desenho por ID e usa `data-quadro` para enquadrá-lo na ampliação. A [capa do livro](docs/assets/capa-sofia-holmes.jpg) aparece nos metadados de compartilhamento.

A carta lacrada no rodapé também abre ampliada. A gravura reúne duas peças renderizadas no Blender, o [envelope](docs/assets/envelope.webp) e o [lacre](docs/assets/lacre.webp). A cera acompanha a aba quando a carta muda de escala. O selo postal permanece uma peça distinta da investigação.

O jornal abre o primeiro capítulo do folhetim. No link completo, a planta da festa substitui o mapa de Londres. O traçado foi adaptado de dados © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright), sob a ODbL. O desenho é carregado localmente, sem consultar um serviço de mapas. A leitura do jornal e a consulta ao local preservam a pista atual.

O campo opcional `mapa` de `.private/festa.json` guarda os caminhos SVG de `ruas`, `avenidas`, `acessos`, `trilhos`, `referencias` e `destino` em coordenadas inteiras do papel (comandos `M` e `Z`). Cada entrada de `rotulos` contém `[texto, x, y, rotação em graus, tamanho]`. A entrada do local corresponde à marca em `(760, 131)`. Se o endereço mudar, ajuste a planta ou remova o campo para manter apenas a ilustração de Londres e o link normal do Google Maps.

[examinar.js](docs/examinar.js) controla as ampliações e o mistério. A lista `riddles` associa cada charada a um identificador de objeto. A lupa inicia o jogo ou relembra a pista atual. O relógio de bolso marca o horário do convite mesmo antes da solução. Cada entrada do histórico guarda apenas o número da etapa em `history.state.pistaSofia`. Assim, a pessoa pode recarregar a página sem perder o progresso e abrir outro convite na mesma aba sem pular pistas.

Ao carregar o convite, `sofia:pouso` posiciona a borboleta de acordo com a etapa salva. Ao iniciar o caso, a lupa emite `sofia:iniciar`. O livro fornece em `event.detail.voo` a promessa que adia o bilhete até a borboleta pousar à direita. O evento `sofia:examinar` informa o objeto em `event.detail.objeto`. No desafio, `sofia:caso` informa `event.detail.resolvido` como `false` ao encontrar o distintivo e `true` ao abrir os detalhes da entrega.

Os estilos do [convite](docs/convite.css) e da [inspeção](docs/exame.css) estão separados. A página aceita toque, mouse e teclado. Enter ou Espaço abre o objeto, e Escape fecha a ampliação.

As fontes Alegreya, Alex Brush e UnifrakturMaguntia são servidas localmente com suas [licenças](docs/fonts/).

## Testar a abertura

Execute `node --test` para os testes sem navegador. Os [testes de interação](tests/livro.browser.mjs) usam dados fictícios e leem a pasta `docs` sem iniciar um servidor. Eles exigem `playwright-core` e o navegador correspondente. No Linux, você pode manter essas ferramentas em uma pasta local ignorada pelo Git.

```sh
npm install --prefix .private/testes-livro --no-save playwright-core@1.59.1
export NODE_PATH="$PWD/.private/testes-livro/node_modules"
"$NODE_PATH/.bin/playwright-core" install chromium webkit
node --test tests/livro.browser.mjs
BROWSER=webkit node --test tests/livro.browser.mjs
```

Se já tiver o Chromium instalado, defina `CHROMIUM_PATH` com o caminho do executável para usá-lo nos testes.
