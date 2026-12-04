# 🛒 Minha Feira

Planejamento de almoços e comparação de listas de compras com preços online de mercados de Cascavel (PR). Funciona no computador, com um servidor que você abre e fecha quando quiser.

## Recursos

- Cardápio por pessoas, dias, orçamento, preferências e despensa.
- Estimativa de 50 g de proteína e 100 g de carboidratos por adulto por almoço, com tolerância de 10%.
- Compras agrupadas por mercado e comparação de uma lista livre em `/lista`.
- Catálogos públicos do Irani Tancredo Neves e Muffatão Cancelli.
- Leitura local dos encartes do Max Tito Muffato (loja 87), com Python e OCR gratuito.

Usa React, TypeScript, Vinext, Cloudflare Workers/D1 local, Python e RapidOCR. Não exige conta Cloudflare nem API de inteligência artificial para execução local.

## Instalação no Windows

Instale Node.js 22.13 ou mais recente, Python 3.11 ou mais recente e Git. No PowerShell, dentro da pasta do projeto:

```powershell
npm ci
python -m venv .venv-ocr
.venv-ocr\Scripts\python.exe -m pip install -r scripts/max_ocr/requirements.txt
npm run build
```

Abra **Iniciar Minha Feira.cmd**. Ele prepara o banco, abre `http://127.0.0.1:5180` e inicia junto o leitor do Max. A primeira leitura pode demorar. Internet é necessária para consultar mercados e instalar dependências/modelos; o OCR executa no computador.

Mantenha a janela aberta durante o uso. Para encerrar, feche a janela, pressione Ctrl+C ou abra **Fechar Minha Feira.cmd**. O iniciador encerra os processos daquela instância. Nada é agendado para iniciar com o Windows.

Depois de alterar código, feche o servidor, execute `npm run build` e inicie novamente. O iniciador completo foi feito para Windows; não há iniciador equivalente para outros sistemas.

## Preços e limites

`GET /api/prices` consulta páginas e serviços públicos, sem login, com limite de coleta por instância. Falhas preservam os últimos preços com sua data. O catálogo é parcial: produtos ausentes ficam sem sugestão. Promoções identificadas sem condição adicional entram na comparação; valores de clube ou atacado não são assumidos como preço comum.

O leitor do Max consulta a loja 87 e faz OCR com cache por imagem. O atualizador verifica pedidos periodicamente e repete a leitura quando solicitado ou depois de seis horas. Filtra origem, validade, identificação e confiança; descarta ambiguidades e condições identificadas. Preços entram como aproximados e podem conter erros. A importação manual com revisão permanece disponível.

As amostras em `data/initial-prices.json` possuem data e podem estar antigas. Valores online podem diferir da loja física. Confira disponibilidade, validade e regras antes de comprar. O aplicativo não realiza compras e não inclui frete ou deslocamento. Alterações nos sites dos mercados podem exigir manutenção dos coletores.

## Privacidade e segurança

Esta distribuição contém código e amostras públicas. Não inclui o histórico do site de origem, credenciais de hospedagem, banco local, listas pessoais, encartes baixados ou logs.

O servidor escuta apenas em `127.0.0.1`. `POST /api/max-feed` exige um token aleatório criado pelo iniciador a cada execução. Sem configuração válida, a escrita é recusada. O token é usado apenas pelo leitor local, fica em `.sites-runtime` e não vai ao navegador. Esse diretório é ignorado pelo Git. Não publique arquivos de execução.

Esta versão foi preparada para uso local. Exposição na internet exige autenticação própria de usuários, limites de requisição e configuração de armazenamento. Não abra as portas no roteador. O token de importação não protege as rotas de leitura.

Planos e preferências ficam no `localStorage` do navegador; preços do Max em `.wrangler/state`; logs e cache em `work`. Esses diretórios, arquivos de ambiente, dependências e `.venv-ocr` são ignorados pelo Git.

Nutrientes são estimados com composição TACO/Unicamp e TBCA e peso cru comestível. Filtros de alergênicos não verificam rótulos ou contaminação cruzada. Porções infantis são proporcionais, sem meta nutricional infantil independente.

## Desenvolvimento

```powershell
node --test scripts/test-*.mjs
node node_modules/typescript/bin/tsc --noEmit
.venv-ocr\Scripts\python.exe -m unittest discover -s scripts/max_ocr -p "test_*.py"
npm run build
```

`npm run dev` serve para desenvolvimento; use o iniciador para executar junto com OCR. Para gerar só a leitura: `.venv-ocr\Scripts\python.exe scripts/max_ocr/reader.py`. O resultado padrão fica em `outputs`, ao lado da pasta do projeto.

O projeto não tem vínculo com os mercados. Materiais de terceiros mantêm seus direitos; imagens dos encartes não são distribuídas neste repositório. Licenças do código incorporado estão em `vendor/` e `scripts/vite/sites-vite-plugin.LICENSE`.

## Pratos preferidos e repetições

Na etapa **Sua vontade**, escreva nomes simples de pratos, um por linha. O aplicativo mostra a correspondência encontrada na base, inclusive batata salteada com mignon suíno. Pedidos não reconhecidos ou incompatíveis são avisados; não há geração livre por IA. O mignon suíno usa a referência USDA SR28, alimento 10060 (cru e sem gordura aparente); proteína também apresentada na [Embrapa, 2019, tabela 1](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1116205/1/final8892.pdf). Não é substituído por mignon bovino nem por bisteca.

Na **Revisão**, escolha a quantidade de pratos diferentes e marque quais deseja. Com seleção vazia, o aplicativo escolhe essa quantidade automaticamente. Com seleção manual, a quantidade marcada deve corresponder ao número solicitado. Três pratos em seis almoços aparecem duas vezes cada; com dias não divisíveis, as frequências diferem no máximo em um dia. A lista de compras soma todas as repetições.

Uma escolha explícita mantém os pratos mesmo com preços ausentes ou orçamento insuficiente, exibindo as pendências. Trocar um prato no cardápio com variedade definida troca todas as suas ocorrências, preservando as frequências. Dieta, alergias, equipamentos, tempo e metas continuam obrigatórios. Configurações anteriores continuam válidas.

## Mais opções com carne bovina

A seleção inclui seis pratos com carne moída, três com coxão mole e três com alcatra nas preferências padrão. Há filtros por carne na revisão. Novos cortes têm correspondência própria de preço: coxão mole não usa o valor de coxão duro ou de carne moída; alcatra não usa o de alcatra suína, maminha ou picanha. Sem preço do corte, a compra fica pendente. As composições cruas de coxão mole (TACO 352) e miolo de alcatra (TACO 369) vêm da [TACO/Unicamp, tabela 1](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf). As porções são ajustadas às mesmas metas; as receitas respeitam dieta, alergênicos, equipamentos e tempo.

## Panquecas de aveia e preparos cremosos

Há 11 preparos adicionais: três panquecas salgadas de aveia (carne moída, frango com requeijão light e queijo com legumes), escondidinho na frigideira, strogonoff de alcatra, molhos rosé e outras combinações cremosas. A revisão tem filtros de **Panquecas de aveia** e **Cremosos**. As novas receitas usam fogão, com quantidades de molho e laticínios incluídas nos nutrientes e nas compras; não há acompanhamento nem ingrediente calórico oculto no preparo. A água usada nas massas, purês e molhos não gera item de compra.

A aveia usada é em flocos finos, hidratada por dez minutos, permitindo fazer a massa sem liquidificador. O ajuste às metas pode produzir várias panquecas por porção; as quantidades indicam a refeição inteira. Não há promessa de poucas calorias nem prescrição de emagrecimento. Creme de leite já fazia parte dos ingredientes e ganhou novos usos. Requeijão light, molho de tomate pronto e aveia em flocos finos têm identificação e correspondência de preço próprias. A coleta do Irani inclui buscas específicas desses itens. Sem preço confirmado, o custo permanece pendente.

Referências: [TACO/Unicamp](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf), alimentos 7 (aveia) e 159 (molho de tomate); [TBCA, BRC0040N](https://tbca.net.br/base-dados/int_composicao_estatistica.php?n0REd3kv7e86D%2BViXWYUnQ%3D%3D=reDp%2FuB5UpUCIk9IgpC%2BOw%3D%3D), requeijão light Danúbio. O requeijão é uma referência específica de composição, usada como estimativa; marcas e rótulos variam. Laticínios são filtrados para restrição de leite/lactose; aveia é tratada conservadoramente como contendo glúten e os molhos como possível fonte de soja. Confira rótulos e contaminação cruzada.

## Cortes de frango e carne moída

Na etapa **Alimentação**, escolha **Sassami** ou **Filé de coxa sem pele** para as receitas de frango da semana. A preferência fica salva no navegador. Ingredientes, porções, preços, despensa e lista de compras seguem o corte escolhido; o cache de ajuste nutricional é separado por corte. O nome do corte aparece nas opções e nos cartões do cardápio. Os pratos mantêm seus identificadores para preservar escolhas anteriores.

As receitas de carne moída usam agora **músculo bovino moído**. Preços genéricos de carne moída, acém ou patinho não são usados como preço confirmado de músculo. Sassami exige identificação do corte; filé de peito genérico não é usado automaticamente. Filé de coxa não usa preço de coxa com osso, com pele, temperada ou misturada com sobrecoxa. Sem correspondência, o preço fica pendente, podendo ser informado manualmente por kg.

A consulta do Irani inclui músculo moído, sassami e filé de coxa. São até cinco páginas simultâneas, preservando os limites por instância e o aviso de coleta parcial. O catálogo continua parcial e depende da resposta das lojas.

Referências de composição por peso cru comestível: [TACO/Unicamp](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf), músculo sem gordura (372) e coxa sem pele (399). Sassami usa peito sem pele cru (409) como referência de composição. Valores são estimativas e não um laudo de cada corte/marca. Para estas receitas, pese frango sem pele e sem osso e a carne bovina sem gordura aparente.
