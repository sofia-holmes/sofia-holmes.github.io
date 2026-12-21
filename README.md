# Sofia Holmes

[Convite do aniversário da Sofia](https://sofia-holmes.github.io/), publicado pelo GitHub Pages a partir de `main`, na pasta [docs](docs/). É uma página estática, sem servidor próprio, cadastro ou dependências de execução.

## Compartilhar com os convidados

A família escolhe como abrir o convite inserindo o parâmetro antes do `#` no endereço de `.private/link.txt`. Mantenha o trecho depois de `#` intacto.

- `?mostrarDados=TRUE` exibe os detalhes e os botões de imediato. O jogo continua disponível.
- `?mostrarDados=FALSE` libera os dados ao resolver o caso. Até lá, o mapa mostra apenas o traçado, sem nomes nem marcação do destino. Ao escolher “Jogar de novo”, os detalhes voltam a ficar ocultos.

O modo com mistério é o padrão quando o parâmetro está ausente ou é inválido. O valor aceita maiúsculas e minúsculas. Qualquer pessoa com o link pode mudar o modo e repassar o convite. Ambos exigem a chave válida. Sem ela, a página pública mostra a ilustração e o mistério.

O navegador usa a chave do fragmento para abrir os dados da festa com Web Crypto (AES-GCM). O fragmento não faz parte da requisição ao GitHub Pages. O número e o endereço entram nos links do WhatsApp e do Google Maps quando o convite é aberto. Cada serviço recebe os dados do seu link ao ser acionado. A pessoa ainda precisa enviar a mensagem no WhatsApp para confirmar presença.

## Atualizar os dados

Use Node.js 22 ou mais recente. O diretório local `.private/` está no `.gitignore`. Mantenha uma cópia do link e do arquivo da festa em local privado.

1. Em `.private/festa.json`, preencha como texto os campos `data` (AAAA-MM-DD), `hora` (HH:MM), `local`, `rua` com o número, `bairro`, `cidade`, `uf`, `cep` (00000-000) e `telefone` (55, DDD e número, só dígitos).
2. Mantenha o endereço completo em `.private/link.txt`. Em um novo clone, recupere-o da cópia privada. O script se recusa a trocar a chave de um convite já publicado se o link estiver ausente.
3. Execute `node scripts/selar.mjs`. Ele atualiza o atributo `data-lacre` em [docs/index.html](docs/index.html) e mantém o link dos convidados.
4. Execute `node --test` e confira as alterações antes de publicar. Deixe o conteúdo de `.private/` fora do Git.

## Ilustração e mistério

O topo é composto por desenhos SVG, com as matrizes em `svg.gravuras` na própria página para que o WebKit também resolva as tintas, máscaras e recortes. Cada botão `data-objeto` referencia um desenho por ID e usa `data-quadro` para enquadrá-lo na ampliação. A [arte original](docs/assets/convite.jpg) aparece nos metadados de compartilhamento.

O jornal abre o primeiro capítulo do folhetim. No link completo, a planta da festa substitui o mapa de Londres. O traçado foi adaptado de dados © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright), sob a ODbL. O desenho é carregado localmente, sem consultar um serviço de mapas. A leitura do jornal e a consulta ao local preservam a pista atual.

O campo opcional `mapa` de `.private/festa.json` guarda os caminhos SVG de `ruas`, `avenidas`, `acessos`, `trilhos`, `referencias` e `destino` em coordenadas inteiras do papel (comandos `M` e `Z`). Cada entrada de `rotulos` contém `[texto, x, y, rotação em graus, tamanho]`. A entrada do local corresponde à marca em `(760, 131)`. Se o endereço mudar, ajuste a planta ou remova o campo para manter apenas a ilustração de Londres e o link normal do Google Maps.

[examinar.js](docs/examinar.js) controla as ampliações e o mistério. A lista `riddles` associa cada charada a um identificador de objeto. A lupa inicia o jogo ou relembra a pista atual. O progresso fica na aba, em `sessionStorage`, ou em memória se o navegador bloquear o armazenamento. O evento `sofia:examinar` informa o objeto em `event.detail.objeto`. O evento `sofia:caso` comunica a solução, a restauração do caso resolvido e o reinício em `event.detail.resolvido`.

Os estilos do [convite](docs/convite.css) e da [inspeção](docs/exame.css) estão separados. A página aceita toque, mouse e teclado. Enter ou Espaço abre o objeto, e Escape fecha a ampliação.

As fontes Alegreya, Alex Brush e UnifrakturMaguntia são servidas localmente com suas [licenças](docs/fonts/).
