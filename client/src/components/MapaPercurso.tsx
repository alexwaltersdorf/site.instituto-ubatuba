/* Cartão com a imagem de satélite e o percurso traçado em verde-claro.
   Serve as trilhas e as cachoeiras que precisam de caminhada.

   As imagens são geradas por scripts/gerar-mapa-percurso.py, a partir de duas
   fontes de licença livre: o fundo de satélite é o World Imagery da Esri e o
   traçado vem das vias do OpenStreetMap listadas em
   references/percursos/percursos.json. Nenhuma linha é desenhada à mão.

   A procedência aparece no cartão, e não só no código, porque ela muda o que
   o visitante pode concluir: numa via que o OpenStreetMap nomeia com o nome
   da trilha, a linha é aquela trilha; num caminho sem nome que chega à queda,
   a linha é o caminho mapeado ali, e qual deles é a entrada oficial não está
   conferido. Quem vai andar na Serra do Mar precisa saber de qual das duas se
   trata. */

type Confianca = "via_nomeada" | "via_proxima";

type Percurso = {
  arquivo: string;
  alt: string;
  confianca: Confianca;
  /** Nome da via no OpenStreetMap, quando ela é nomeada. */
  nomeOsm?: string;
  /** Distância entre a ponta do caminho mapeado e a queda, em metros. */
  chegaA?: number;
};

export const PERCURSOS: Record<string, Percurso> = {
  "Trilha das Sete Praias": {
    arquivo: "/imagens/percursos/trilha-sete-praias.webp",
    alt: "Imagem de satélite do litoral com o percurso da Trilha das Sete Praias traçado em verde, acompanhando a costa entre as praias",
    confianca: "via_nomeada",
    nomeOsm: "Trilha das 7 Praias",
  },
  "Trilha da Praia do Sul (Ilha Anchieta)": {
    arquivo: "/imagens/percursos/trilha-praia-do-sul.webp",
    alt: "Imagem de satélite da Ilha Anchieta com o percurso da Trilha da Praia do Sul traçado em verde, da praia para o interior da mata",
    confianca: "via_nomeada",
    nomeOsm: "Trilha da Praia do Sul",
  },
  "Cachoeira do Prumirim": {
    arquivo: "/imagens/percursos/cachoeira-prumirim.webp",
    alt: "Imagem de satélite com os caminhos mapeados na região da Cachoeira do Prumirim traçados em verde, e a queda marcada em laranja",
    confianca: "via_proxima",
    chegaA: 23,
  },
  "Cachoeira da Renata": {
    arquivo: "/imagens/percursos/cachoeira-renata.webp",
    alt: "Imagem de satélite com os caminhos mapeados na região da Cachoeira da Renata traçados em verde, e a queda marcada em laranja",
    confianca: "via_proxima",
    chegaA: 18,
  },
  "Cachoeira da Água Branca": {
    arquivo: "/imagens/percursos/cachoeira-agua-branca.webp",
    alt: "Imagem de satélite do vale com o caminho mapeado até a Cachoeira da Água Branca traçado em verde, e a queda marcada em laranja",
    confianca: "via_proxima",
    chegaA: 33,
  },
};

/* Foto real do lugar, quando existe uma de licença livre que seja mesmo dele.
   Como nas fotos do resto da página, o crédito fica ao lado da imagem.

   Entram poucas, e de propósito: a maior parte das trilhas e cachoeiras de
   Ubatuba não tem foto livre, e uma foto de outro lugar com a legenda deste
   seria uma afirmação falsa sobre onde a pessoa vai chegar. Duas candidatas
   foram descartadas pelo que mostravam, não pelo nome: a chamada "Por-do-sol
   no pico do Corcovado" é um rio com pedras, e a "No topo da Trilha para a
   Fortaleza" é a praia vista da areia. */

/* De onde veio a foto, com link para a página dela.
 *
 * As licenças Creative Commons pedem que se aponte para o original, e não só
 * para o texto da licença. Enquanto todas as fotos vinham do Wikimedia
 * Commons, a legenda trazia esse nome escrito à mão; agora que há fotos do
 * Flickr, cada uma diz de onde veio e leva à página de origem. Sem o campo, a
 * legenda segue dizendo Wikimedia Commons, como antes. */
type Fonte = { rotulo: string; url: string };

type Foto = {
  src: string;
  alt: string;
  autor: string;
  licenca: string;
  url: string;
  fonte?: Fonte;
  /* Largura real do arquivo cheio, em pixels, quando não for 2000. O srcset
     precisa dizer a verdade: anunciar 2000w num arquivo de 1024 faz o
     navegador escolher errado, achando que há mais detalhe do que existe. */
  larguraCheia?: number;
};

const CC_BY_2 = "https://creativecommons.org/licenses/by/2.0/";
const CC_BY_3 = "https://creativecommons.org/licenses/by/3.0/";
const CC_BY_4 = "https://creativecommons.org/licenses/by/4.0/";
const CC_BY_SA_2 = "https://creativecommons.org/licenses/by-sa/2.0/";
const CC_BY_SA_3 = "https://creativecommons.org/licenses/by-sa/3.0/";
const CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";

/** A origem no Flickr, pela URL da página da foto. */
const flickr = (url: string): Fonte => ({ rotulo: "Flickr", url });

const FOTOS: Record<string, Foto> = {
  "Pico do Corcovado": {
    src: "/imagens/ubatuba/pico-do-corcovado.webp",
    alt: "O cume pontiagudo do Pico do Corcovado acima da mata, visto de baixo em dia de céu azul",
    autor: "Rafael Rodrigues Camargo",
    licenca: "CC BY-SA 4.0",
    url: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  "Trilha Brava da Almada": {
    src: "/imagens/ubatuba/trilha-brava-da-almada.webp",
    alt: "Vista do alto sobre a praia e a ponta de mata da Almada, enquadrada por folhagem",
    autor: "Gustavo Asciutti",
    licenca: "CC BY-SA 4.0",
    url: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  "Cachoeira da Escada": {
    src: "/imagens/ubatuba/cachoeira-da-escada.webp",
    alt: "Queda d'água caindo num poço de banho entre pedras, sob a mata fechada",
    autor: "Marianaamorimello",
    licenca: "CC BY-SA 3.0",
    url: CC_BY_SA_3,
  },
  "Praia do Félix": {
    src: "/imagens/ubatuba/praia-do-felix.webp",
    alt: "A areia e o mar do Félix vistos sob os galhos de uma árvore, com a serra ao fundo",
    autor: "oscar fava",
    licenca: "CC BY 3.0",
    url: CC_BY_3,
  },
  "Praia da Lagoinha": {
    src: "/imagens/ubatuba/praia-da-lagoinha.webp",
    alt: "Costão de pedra e mar aberto da Lagoinha, enquadrados pela mata",
    autor: "Ivan Cintra",
    licenca: "CC BY-SA 3.0",
    url: CC_BY_SA_3,
  },
  "Praia da Fazenda": {
    src: "/imagens/ubatuba/praia-da-fazenda.webp",
    alt: "A enseada calma da Praia da Fazenda, com a Serra do Mar ao fundo e uma canoa ao longe",
    autor: "Ricardosdag",
    licenca: "CC BY-SA 3.0",
    url: CC_BY_SA_3,
  },
  "Praia de Domingas Dias": {
    src: "/imagens/ubatuba/praia-domingas-dias.webp",
    alt: "Blocos de pedra na areia de Domingas Dias sob céu azul, com a mata na ponta",
    autor: "Rafael Vianna Croffi",
    licenca: "CC BY 2.0",
    url: CC_BY_2,
  },
  "Praia do Camburi": {
    src: "/imagens/ubatuba/praia-do-camburi.webp",
    alt: "Água clara e areia do Camburi, com árvores na praia e a ponta de mata ao fundo",
    autor: "Niceia Lira",
    licenca: "CC BY-SA 4.0",
    url: CC_BY_SA_4,
  },
  "Praia do Lázaro": {
    src: "/imagens/ubatuba/praia-do-lazaro.webp",
    alt: "Pedras e vegetação emoldurando a enseada do Lázaro",
    autor: "Rafael Vianna Croffi",
    licenca: "CC BY 2.0",
    url: CC_BY_2,
  },
  "Ilha do Prumirim": {
    src: "/imagens/ubatuba/ilha-do-prumirim.webp",
    alt: "Vista de cima das pedras da Ilha do Prumirim sobre água turquesa transparente",
    autor: "Bruno Amir",
    licenca: "CC BY 4.0",
    url: CC_BY_4,
  },
  "Trilha da Praia do Sul (Ilha Anchieta)": {
    src: "/imagens/ubatuba/trilha-praia-do-sul.webp",
    alt: "A enseada da Praia do Sul na Ilha Anchieta, cercada de mata fechada",
    autor: "Deyves Martins",
    licenca: "CC BY-SA 4.0",
    url: CC_BY_SA_4,
  },

  /* As quatro abaixo vêm do Flickr, com filtro de licença, e não do Commons.
     Ficaram em 1024 px no lado maior porque é o tamanho em que foram
     enviadas — não existe versão maior para pedir, e ampliar só inventaria
     pixels. No cartão a imagem aparece com cerca de 300 px de largura, então
     1024 sobra. Por isso também não têm variante -800: o arquivo inteiro já
     é leve. */

  "Praia de Itamambuca": {
    src: "/imagens/ubatuba/praia-de-itamambuca-rio.webp",
    alt: "A foz do rio Itamambuca encontrando o mar, com a Serra do Mar coberta de nuvens ao fundo",
    autor: "Diego Torres Silvestre",
    licenca: "CC BY 2.0",
    url: CC_BY_2,
    fonte: flickr("https://www.flickr.com/photos/3336/2426398054/"),
    larguraCheia: 1024,
  },
  "Praia do Prumirim": {
    src: "/imagens/ubatuba/praia-do-prumirim.webp",
    alt: "Ondas quebrando sobre as pedras da Praia do Prumirim, com a ponta de mata ao fundo",
    autor: "Rafael Acorsi",
    licenca: "CC BY-SA 2.0",
    url: CC_BY_SA_2,
    fonte: flickr("https://www.flickr.com/photos/acorsi/3618976219/"),
    larguraCheia: 1024,
  },
  "Ilha Anchieta": {
    src: "/imagens/ubatuba/ilha-anchieta-praia.webp",
    alt: "Árvore coberta de bromélias inclinada sobre a areia e a água esverdeada de uma praia da Ilha Anchieta",
    autor: "Talita Ribeiro",
    licenca: "CC BY 2.0",
    url: CC_BY_2,
    fonte: flickr("https://www.flickr.com/photos/talitaribeiro/3604408706/"),
    larguraCheia: 1024,
  },
  /* Entrou o panorama da enseada, e não a foto mais nítida do mesmo
     fotógrafo: nela um banhista aparece em primeiro plano, e ninguém pediu a
     ele para ilustrar o site de uma organização. Aqui as pessoas são
     pequenas e distantes, e a vista é a que identifica a ilha. */
  "Ilha das Couves": {
    src: "/imagens/ubatuba/ilha-das-couves-enseada.webp",
    alt: "A enseada da Ilha das Couves em panorama: areia clara, água rasa e transparente, pedras e mata fechada dos dois lados",
    autor: "Marcio Okabe",
    licenca: "CC BY 2.0",
    url: CC_BY_2,
    fonte: flickr("https://www.flickr.com/photos/marciookabe/15570386253/"),
    larguraCheia: 1024,
  },
};

export function FotoLocal({ de }: { de: string }) {
  const f = FOTOS[de];
  if (!f) return null;

  return (
    <figure className="w-full max-w-[340px] rounded-xl overflow-hidden border border-gray-200 bg-white">
      {/* Dois tamanhos do mesmo arquivo. O cartão mede 340 px, então o celular
          baixa a versão de 800 px; a de resolução cheia fica para tela grande,
          zoom e para quem abrir a imagem direto. Sem isto a página pediria 3 MB
          de foto para mostrar miniaturas. */}
      <img
        src={f.src}
        srcSet={`${f.src.replace(/\.webp$/, "-800.webp")} 800w, ${f.src} ${f.larguraCheia ?? 2000}w`}
        sizes="(max-width: 767px) 92vw, 340px"
        alt={f.alt}
        className="w-full aspect-square object-cover"
        loading="lazy"
        decoding="async"
      />
      <figcaption className="px-3 py-2 bg-gray-50">
        <p className="text-[11px] leading-snug text-gray-500">
          Foto: {f.autor} ·{" "}
          <a
            href={f.url}
            target="_blank"
            rel="noopener noreferrer license"
            className="underline hover:text-gray-700"
          >
            {f.licenca}
          </a>{" "}
          · <Origem de={f.fonte} />
        </p>
      </figcaption>
    </figure>
  );
}

/* A foto no topo de um cartão, de borda a borda.
 *
 * Os cartões de praia e de ilha são caixas estreitas de texto com recuo
 * interno. A figura de largura travada em 340 px ficaria boiando dentro
 * deles; aqui a imagem ocupa o cartão inteiro, e o recuo é desfeito pela
 * classe que a página passa em `recuo`. */
export function FotoCartao({ de, recuo }: { de: string; recuo: string }) {
  const f = FOTOS[de];
  if (!f) return null;

  return (
    <figure className={`${recuo} mb-4 overflow-hidden rounded-t-xl bg-gray-100`}>
      <img
        src={f.src}
        srcSet={`${f.src.replace(/\.webp$/, "-800.webp")} 800w, ${f.src} ${f.larguraCheia ?? 2000}w`}
        sizes="(max-width: 767px) 92vw, 300px"
        alt={f.alt}
        className="w-full h-40 object-cover"
        loading="lazy"
        decoding="async"
      />
      <figcaption className="px-3 py-1.5 text-[11px] leading-snug text-gray-500 bg-gray-50">
        Foto: {f.autor} ·{" "}
        <a
          href={f.url}
          target="_blank"
          rel="noopener noreferrer license"
          className="underline hover:text-gray-700"
        >
          {f.licenca}
        </a>{" "}
        · <Origem de={f.fonte} />
      </figcaption>
    </figure>
  );
}

/* De onde a foto veio, com link quando há um.
 *
 * Sem o campo `fonte` diz "Wikimedia Commons" sem link, que é como a legenda
 * sempre foi — o acervo inteiro vinha de lá e o link ficava só na licença. */
function Origem({ de }: { de?: Fonte }) {
  if (!de) return <>via Wikimedia Commons</>;
  return (
    <>
      via{" "}
      <a
        href={de.url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-gray-700"
      >
        {de.rotulo}
      </a>
    </>
  );
}

/** Põe a foto e o mapa lado a lado, e some sozinho quando não há nenhum dos dois. */
export function FotoEMapa({ de }: { de: string }) {
  if (!FOTOS[de] && !PERCURSOS[de]) return null;
  return (
    <div className="mt-5 flex flex-wrap gap-4">
      <FotoLocal de={de} />
      <MapaPercurso de={de} />
    </div>
  );
}

export function MapaPercurso({ de }: { de: string }) {
  const p = PERCURSOS[de];
  if (!p) return null;

  const nomeada = p.confianca === "via_nomeada";

  return (
    /* Largura travada: o mapa é quadrado, e num cartão de largura inteira um
       quadrado de 1200 px engoliria o texto da trilha. Na coluna estreita das
       cachoeiras ele ocupa a coluna toda. */
    <figure className="w-full max-w-[340px] rounded-xl overflow-hidden border border-gray-200 bg-white">
      <img
        src={p.arquivo}
        alt={p.alt}
        className="w-full aspect-square object-cover"
        loading="lazy"
        decoding="async"
      />

      <figcaption className="px-3 py-2 bg-gray-50 space-y-1">
        <p className="text-[11px] leading-snug text-gray-700">
          {nomeada ? (
            <>
              <span className="font-medium">Percurso traçado</span> a partir da
              via “{p.nomeOsm}” do OpenStreetMap.
            </>
          ) : (
            <>
              <span className="font-medium">Caminhos mapeados na região</span>{" "}
              da queda, que chegam a {p.chegaA} m dela. Qual deles é a entrada
              usada não está conferido.
            </>
          )}
        </p>
        <p className="text-[11px] leading-snug text-gray-500">
          Para se orientar, não para navegar: o traçado não substitui guia,
          sinalização nem as condições do dia. Imagem de satélite:{" "}
          <span className="whitespace-nowrap">Esri World Imagery</span> · Traçado:{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer license"
            className="underline hover:text-gray-700"
          >
            © colaboradores do OpenStreetMap
          </a>
        </p>
      </figcaption>
    </figure>
  );
}
