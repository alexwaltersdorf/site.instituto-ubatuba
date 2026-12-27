# Imagens e documentos do site (storage)

## O que aconteceu (out/2026)

O site ficou **sem nenhuma imagem**. Causa: todas as ~130 imagens e os 12 PDFs de
transparencia eram servidos por `/manus-storage/<chave>`, uma rota do Express que
pede uma URL assinada ao storage da Manus (Forge) e devolve um redirect 307.

A credencial do projeto Manus deixou de valer:

```
GET https://forge.butterfly-effect.dev/v1/storage/presign/get?path=...
-> 401 {"code":16,"message":"invalid project credential"}
```

Com isso o proxy respondia **502 em todos os arquivos** e o site inteiro aparecia
sem imagem. Nao era problema de DNS, de build, nem da Hostinger.

## Como ficou resolvido

`server/_core/storageProxy.ts` agora serve **arquivo local primeiro**:

1. `express.static` em `client/public/manus-storage/` (vai para `dist/public/` no build);
2. so se nao existir arquivo local e que tenta o proxy da Manus.

Vantagem: da para tirar a dependencia da Manus **arquivo por arquivo**, sem
reescrever nenhuma das ~130 referencias espalhadas pelas paginas.

## Como repor uma imagem

Basta commitar o arquivo com o **nome exato da chave** (inclusive o sufixo de hash
e a extensao, respeitando maiusculas) em `client/public/manus-storage/`:

```
client/public/manus-storage/18-Alex_e9820acf.jpg
client/public/manus-storage/tie-sangue_6c95169a.webp
```

Para descobrir as chaves que faltam:

```bash
grep -rhoE 'manus-storage/[A-Za-z0-9_.-]+' client/ | sed 's#manus-storage/##' | sort -u
```

## Regras

- **Nunca** substituir uma foto de evento/pessoa por outra parecida. Trocar a foto de
  `saude_equipe_outubro_rosa` por outra equipe e desinformacao. Foto generica
  (paisagem, mascote, retrato oficial) pode ser reposta; foto de evento, nao.
- Imagem de card entra com largura maxima de ~800 px e JPEG/WebP qualidade ~82.
  Os mascotes vinham em 1200x1800 (~400 KB cada): 29 deles pesavam ~11 MB na pagina.
- Retrato oficial de parlamentar vem da API da Camara (`urlFoto`) ou do Senado;
  nao usar foto de rede social.
- Novos assets do site devem ir **direto para `client/public/`**, nao para o storage
  da Manus. O padrao de `client/public/cursos/` e o certo.

## Documentos da transparencia (dez/2026)

Os 12 PDFs da pagina de transparencia nunca foram repostos: ficaram na Manus e
se perderam. O Instituto reenviou os originais, e eles agora moram em
`client/public/documentos/`, com nome limpo (`estatuto-social.pdf`), fora do
esquema de chave com hash do `manus-storage`. Novos documentos vao para la.

Dois cuidados que valem para qualquer documento que entre nessa pasta:

- **Dado pessoal.** Ata, termo de posse e lista de presenca trazem CPF, RG,
  endereco residencial, assinatura e as vezes copia do RG com foto e digital
  dos integrantes. Isso nao sobe sem tarja. O que a transparencia exige e quem
  dirige a entidade e em que cargo, nao o CPF de cada um. Conferir pagina por
  pagina antes de commitar. Como tarjar: secao abaixo.
- **Validade.** Certidao negativa vence (CRF do FGTS em ~1 mes, CND trabalhista
  em 180 dias, CND estadual em 6 meses). Certidao vencida publicada e pior que
  certidao ausente. A data de validade esta na `desc` de cada item em
  `client/src/pages/Transparencia.tsx`: atualizar junto com o arquivo.

O servidor devolve **404** para um arquivo que falta em `/documentos`
(terminador em `server/_core/vite.ts`), em vez de entregar a pagina do site com
status 200. Sem isso um link quebrado passa despercebido.

Os PDFs digitalizados sao pesados (o estatuto veio com 8,9 MB). Reduzir antes
de commitar, rasterizando em tons de cinza a 150 dpi com lado maior de 1700 px
e JPEG ~72 — o estatuto caiu para 2,8 MB sem perder legibilidade. O script de
tarja ja faz essa reducao.

## Como tarjar um documento (dez/2026)

```bash
apt-get install -y tesseract-ocr tesseract-ocr-por   # o container nao traz

# tarjar:  <entrada> <saida> <paginas a remover> <paginas pretas> <paginas sem tarja>
python3 scripts/redigir-documentos.py entrada.pdf saida.pdf "9,10,11" "" "8,19"
python3 scripts/conferir-documentos.py saida.pdf    # tem de imprimir OK
```

Esses PDFs **nao tem camada de texto**: sao imagem pura. O script rasteriza,
pinta retangulo opaco e regrava, entao a tarja e destrutiva de verdade — nao e
overlay que se remove. O OCR serve so para localizar.

Cuidados que custaram caro e estao resolvidos no script:

- **Pagina manuscrita o OCR nao le.** Lista de presenca e requerimento a mao
  vao em `paginas a remover`, nunca "tarjadas por tentativa". Copia de RG com
  foto e digital idem: remover a pagina.
- **O OCR nao le "@".** Devolve `(O`, `(D`, `%`, `E`. Casar e-mail por "@" nao
  acha nada: casa-se pelo dominio e anda-se para tras.
- **Numero quebra linha.** `33.599.375-` e `8` saem como tokens separados;
  tarjar so o primeiro deixa o digito verificador na pagina.
- **A sede do Instituto fica.** Pessoa juridica nao e titular de dado pessoal e
  o Artigo 1o do Estatuto precisa declarar a sede. So e tarjada quando aparece
  como residencia de alguem ("domiciliado na...").

**Sempre rodar o `conferir`**, que faz OCR do resultado do zero. Foi ele que
pegou tres vazamentos que passaram pela conferencia visual.

## Tarjar um PDF que TEM texto e assinatura digital (dez/2026)

Os demonstrativos financeiros sao outro caso: tem camada de texto de verdade e
vem assinados digitalmente. `redigir-documentos.py` nao serve aqui.

```bash
pip install pymupdf    # o container nao traz

python3 scripts/redigir-pdf-assinado.py entrada.pdf saida.pdf "287.086.128-11" "fulano@exemplo.com"
pdftotext saida.pdf - | grep -c "287.086"    # tem de dar 0
```

- **Retangulo preto nao basta.** Com camada de texto, desenhar por cima nao
  apaga nada: o dado continua selecionavel e sai no `pdftotext`. E preciso
  `apply_redactions`, que remove do content stream antes de pintar.
- **Tarjar quebra a assinatura digital, e nao ha contorno.** Mudar um byte
  coberto pela assinatura a invalida, por definicao. Pior: o `/ByteRange` que
  sobra passa a apontar para fora do arquivo reescrito, e o leitor abre o PDF
  com "pelo menos uma assinatura e invalida" — num documento de transparencia
  isso sugere adulteracao das contas quando o que houve foi protecao de dado
  pessoal. Por isso o script tambem remove os campos de assinatura e zera o
  `/SigFlags`. O carimbo visual ("Assinado de forma digital por...") e conteudo
  de pagina e continua visivel.
- **O original assinado nao se substitui.** Fica arquivado no Instituto e e ele
  que vale para fins legais. O que vai ao site e copia informativa, e a nota de
  LGPD da pagina de transparencia diz isso.
- **Dado de pessoa juridica fica.** CNPJ, CRC, razao social e endereco
  comercial do escritorio contabil permanecem: sao eles que permitem conferir
  quem elaborou as contas. So o e-mail nominal de pessoa fisica foi tarjado.
- O `conferir-documentos.py` ainda aponta o telefone e o site do escritorio.
  E esperado: sao identificadores comerciais da empresa, mantidos de proposito.

## Resgatar o que ainda esta na Manus

Se a credencial do projeto Manus voltar a valer, da para baixar TUDO de uma vez e
encerrar a dependencia:

```bash
BUILT_IN_FORGE_API_URL=https://forge.butterfly-effect.dev \
BUILT_IN_FORGE_API_KEY=<chave nova> \
node scripts/resgatar-assets-manus.mjs
```

O script descobre sozinho as chaves referenciadas no codigo, pula o que ja existe
em `client/public/manus-storage/`, valida o conteudo por magic number (nao grava
pagina de erro como se fosse imagem) e grava com o nome exato da chave. Depois e
so otimizar as imagens grandes, commitar e dar push.

Onde a chave e usada em producao: variaveis de ambiente do app na Hostinger
(`BUILT_IN_FORGE_API_KEY`), conforme `HOSTINGER-DEPLOY.md`.
