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

export function MapaPercurso({ de }: { de: string }) {
  const p = PERCURSOS[de];
  if (!p) return null;

  const nomeada = p.confianca === "via_nomeada";

  return (
    /* Largura travada: o mapa é quadrado, e num cartão de largura inteira um
       quadrado de 1200 px engoliria o texto da trilha. Na coluna estreita das
       cachoeiras ele ocupa a coluna toda. */
    <figure className="mt-5 w-full max-w-[340px] rounded-xl overflow-hidden border border-gray-200 bg-white">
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
