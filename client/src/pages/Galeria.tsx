import { useState } from "react";
import { X, ZoomIn, Leaf } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { useSEO } from "@/components/SEOHead";


const HERO_IMAGE = "/manus-storage/ubatuba-natureza.jpg";

/* A galeria mostrava oito fotos, e cinco delas estavam quebradas: apontavam
   para arquivos de "/manus-storage/" que nao existem no repositorio. Na pagina
   isso aparecia como caixas vazias com o texto alternativo a mostra —
   "Transparencia em Acao", "Acoes de Saude", "Reconhecimento Oficial".

   Entram as 62 fotos do proprio Instituto que ja estao no repositorio. As
   legendas nao foram reescritas aqui: foram extraidas das que ja existiam em
   Home.tsx e Programas.tsx, onde cada foto foi conferida uma a uma quando
   entrou no site. So as seis laminas de capa ganharam legenda nova, porque la
   nao tinham.

   Duas fotos ficaram de fora por serem repetidas: "ambiente/guardioes-no-arco"
   e "esporte/futebol-turma-serra" sao as mesmas imagens de
   "capa/hero-1-santuario" e "capa/hero-4-futebol" (medi: diferenca de 0,004
   numa escala em que as outras ficam entre 0,27 e 0,36). Ficaram as de capa,
   que tem 2000x1500 contra 1200x900 — a galeria amplia a foto no lightbox,
   entao a resolucao conta.

   As quatro imagens de "transparencia/" tambem ficaram de fora: sao fundos
   ilustrativos dos cartoes de documentos, nao registros das acoes. */
const galeriaDemo = [
  { id: 1, imageUrl: "/imagens/capa/hero-1-santuario.webp", title: "Guardiões da Natureza", category: "Meio Ambiente", description: "Turma dos Guardiões da Natureza sob o arco inflável do Instituto, na praia" },
  { id: 2, imageUrl: "/imagens/capa/hero-2-escolinhas.webp", title: "As escolinhas", category: "Esporte", description: "Alunos e instrutores das escolinhas reunidos na areia, com as camisas das modalidades" },
  { id: 3, imageUrl: "/imagens/acoes/acao-na-praia.webp", title: "Ação na praia", category: "Meio Ambiente", description: "Dia de ação na praia — a tenda do Instituto e os coletes dos Guardiões" },
  { id: 4, imageUrl: "/imagens/saude/avaliacao-corporal.webp", title: "Avaliação corporal", category: "Saúde", description: "Avaliação de composição corporal durante atendimento" },
  { id: 5, imageUrl: "/imagens/feira/feira-bate-papo-com-o-autor.webp", title: "Feira Literária", category: "Cultura", description: "Bate-papo com o autor convidado, de microfone na mão, durante a Feira" },
  { id: 6, imageUrl: "/imagens/capa/hero-4-futebol.webp", title: "Escolinha de Futebol", category: "Esporte", description: "Turma da Escolinha de Futebol posada no gramado, com a serra ao fundo" },
  { id: 7, imageUrl: "/imagens/acoes/limpeza-de-praia.webp", title: "Limpeza de praia", category: "Meio Ambiente", description: "Limpeza de praia — o que a turma recolheu em uma manhã" },
  { id: 8, imageUrl: "/imagens/saude/conferencia-de-saude.webp", title: "Conferência de Saúde", category: "Saúde", description: "Representantes do Instituto na 9ª Conferência Municipal de Saúde" },
  { id: 9, imageUrl: "/imagens/feira/feira-equipe-e-parceiros.webp", title: "Feira Literária", category: "Cultura", description: "Equipe e parceiros da Feira Literária com as camisetas da edição, no pátio da escola" },
  { id: 10, imageUrl: "/imagens/esporte/futebol-treino-com-os-tecnicos.webp", title: "Escolinha de Futebol", category: "Esporte", description: "Escolinha de Futebol — professores orientando a turma em roda, no meio do treino" },
  { id: 11, imageUrl: "/imagens/ambiente/bitucaqui-coletor-instalado.webp", title: "BitucAqui", category: "Meio Ambiente", description: "Equipe e parceiro ao lado de um coletor do BitucAqui recém-instalado" },
  { id: 12, imageUrl: "/imagens/saude/encontro-sus.webp", title: "Em defesa do SUS", category: "Saúde", description: "Encontro de conselheiros e movimentos em defesa do SUS" },
  { id: 13, imageUrl: "/imagens/feira/feira-montagem-das-oficinas.webp", title: "Feira Literária", category: "Cultura", description: "Montagem das oficinas: uma das maquetes de papelão sendo preparada antes da abertura" },
  { id: 14, imageUrl: "/imagens/esporte/futebol-treino-cones.webp", title: "Escolinha de Futebol", category: "Esporte", description: "Escolinha de Futebol — treino de condução de bola entre cones" },
  { id: 15, imageUrl: "/imagens/ambiente/bitucaqui-coletor-na-arvore.webp", title: "BitucAqui", category: "Meio Ambiente", description: "Coletor do BitucAqui instalado no tronco de uma árvore, na beira da praia" },
  { id: 16, imageUrl: "/imagens/saude/outubro-rosa-comunidade.webp", title: "Outubro Rosa", category: "Saúde", description: "Encontro do Outubro Rosa reunindo equipe de saúde e mulheres da comunidade" },
  { id: 17, imageUrl: "/imagens/feira/feira-oficina-com-as-criancas.webp", title: "Feira Literária", category: "Cultura", description: "Oficina com as crianças durante a Feira, com as peças de papel sobre a mesa" },
  { id: 18, imageUrl: "/imagens/esporte/futebol-turma-campo.webp", title: "Escolinha de Futebol", category: "Esporte", description: "Escolinha de Futebol — turma reunida no gramado no fim do treino" },
  { id: 19, imageUrl: "/imagens/ambiente/bitucaqui-montagem-da-placa.webp", title: "BitucAqui", category: "Meio Ambiente", description: "Montagem da placa do BitucAqui, com o coletor fixado antes da instalação" },
  { id: 20, imageUrl: "/imagens/saude/outubro-rosa-equipe.webp", title: "Outubro Rosa", category: "Saúde", description: "Equipe e participantes do Outubro Rosa na clínica parceira" },
  { id: 21, imageUrl: "/imagens/feira/feira-tenda-da-semana-literaria.webp", title: "Feira Literária", category: "Cultura", description: "A tenda da Semana Literária montada com tecidos coloridos no pátio da escola" },
  { id: 22, imageUrl: "/imagens/esporte/futebol-turma-com-as-bolas.webp", title: "Escolinha de Futebol", category: "Esporte", description: "Turma da Escolinha de Futebol posada com as bolas e os dois professores, no campo" },
  { id: 23, imageUrl: "/imagens/ambiente/bitucas-instalacao-artistica.webp", title: "BitucAqui", category: "Meio Ambiente", description: "Bitucas recolhidas na areia, reunidas em uma instalação artística sobre uma peneira" },
  { id: 24, imageUrl: "/imagens/saude/oximetro.webp", title: "Atendimento na praia", category: "Saúde", description: "Oximetria em uma criança durante atendimento na praia" },
  { id: 25, imageUrl: "/imagens/festivais/batuque-apresentacao.webp", title: "Batuque", category: "Cultura", description: "Grupo de percussão se apresentando em uma ação cultural do Instituto" },
  { id: 26, imageUrl: "/imagens/esporte/futebol-turma-perfilada.webp", title: "Escolinha de Futebol", category: "Esporte", description: "Escolinha de Futebol — turma perfilada de braços cruzados, com as bolas na linha" },
  { id: 27, imageUrl: "/imagens/ambiente/coleta-seletiva-no-evento.webp", title: "Coleta seletiva", category: "Meio Ambiente", description: "Sacos de coleta seletiva alinhados na areia durante uma ação aberta ao público" },
  { id: 28, imageUrl: "/imagens/saude/posto-na-praia.webp", title: "Posto na praia", category: "Saúde", description: "Aferição de pressão em um posto de saúde do Instituto montado na praia, com fila de moradores" },
  { id: 29, imageUrl: "/imagens/festivais/escultura-criancas-na-areia.webp", title: "Esculturas de areia", category: "Cultura", description: "Crianças do Instituto esculpindo na areia, cada equipe em sua quadra demarcada" },
  { id: 30, imageUrl: "/imagens/esporte/futevolei-cabeceio.webp", title: "Escolinha de Futevôlei", category: "Esporte", description: "Escolinha de Futevôlei — treino de cabeceio na beira da praia" },
  { id: 31, imageUrl: "/imagens/ambiente/ecoturismo-muda.webp", title: "Encontro de Ecoturismo", category: "Meio Ambiente", description: "Representante do Instituto com uma muda no II Encontro de Ecoturismo de Ubatuba, em agosto de 2022" },
  { id: 32, imageUrl: "/imagens/saude/teste-itagua-azul.webp", title: "Itaguá Azul", category: "Saúde", description: "Teste rápido de glicemia durante uma ação do Itaguá Azul, na orla" },
  { id: 33, imageUrl: "/imagens/festivais/escultura-elefante.webp", title: "Esculturas de areia", category: "Cultura", description: "Escultura de areia de um elefante deitado, acabada, com os detalhes talhados" },
  { id: 34, imageUrl: "/imagens/esporte/futevolei-retrato.webp", title: "Escolinha de Futevôlei", category: "Esporte", description: "Escolinha de Futevôlei — aluno com a camisa da modalidade, na orla" },
  { id: 35, imageUrl: "/imagens/ambiente/guardioes-cartazes-do-plantio.webp", title: "Guardiões da Natureza", category: "Meio Ambiente", description: "Estudantes dos Guardiões com os cartazes que fizeram para a ação de plantio" },
  { id: 36, imageUrl: "/imagens/festivais/pipas-equipe-no-arco.webp", title: "Festival de Pipas", category: "Cultura", description: "Equipe e parceiros do Festival diante do arco do Instituto, na praia" },
  { id: 37, imageUrl: "/imagens/esporte/futevolei-turma-praia.webp", title: "Escolinha de Futevôlei", category: "Esporte", description: "Turma da Escolinha de Futevôlei na areia, antes do treino" },
  { id: 38, imageUrl: "/imagens/ambiente/guardioes-catando-na-areia.webp", title: "Guardiões da Natureza", category: "Meio Ambiente", description: "Crianças dos Guardiões catando resíduos na areia com pegadores e baldes" },
  { id: 39, imageUrl: "/imagens/festivais/pipas-oficina-nas-mesas.webp", title: "Festival de Pipas", category: "Cultura", description: "Mesas da oficina de pipas, com as varetas e o papel de seda sendo montados" },
  { id: 40, imageUrl: "/imagens/esporte/skate-alongamento.webp", title: "Escolinha de Skate", category: "Esporte", description: "Escolinha de Skate — alongamento em roda antes de subir no skate" },
  { id: 41, imageUrl: "/imagens/ambiente/guardioes-com-os-sacos.webp", title: "Guardiões da Natureza", category: "Meio Ambiente", description: "Guardiões da Natureza com os sacos de lixo e os recicláveis separados, no fim do mutirão" },
  { id: 42, imageUrl: "/imagens/festivais/pipas-oficina-sob-o-arco.webp", title: "Festival de Pipas", category: "Cultura", description: "Oficina de pipas do Festival, montada na areia sob o arco do Instituto" },
  { id: 43, imageUrl: "/imagens/esporte/skate-aquecimento-bowl.webp", title: "Escolinha de Skate", category: "Esporte", description: "Escolinha de Skate — aquecimento no bowl, cercado pela mata" },
  { id: 44, imageUrl: "/imagens/ambiente/guardioes-fim-do-mutirao.webp", title: "Guardiões da Natureza", category: "Meio Ambiente", description: "A turma reunida com os sacos cheios, no fim do mutirão de limpeza" },
  { id: 45, imageUrl: "/imagens/festivais/pipas-pronta-para-soltar.webp", title: "Festival de Pipas", category: "Cultura", description: "Pipa montada com as cores da bandeira de Ubatuba, pronta para subir" },
  { id: 46, imageUrl: "/imagens/esporte/skate-primeiros-passos.webp", title: "Escolinha de Skate", category: "Esporte", description: "Escolinha de Skate — os primeiros metros, de mãos dadas com o professor" },
  { id: 47, imageUrl: "/imagens/ambiente/guardioes-limpeza-com-sacos.webp", title: "Guardiões da Natureza", category: "Meio Ambiente", description: "Guardiões recolhendo resíduos na areia, com a serra do mar ao fundo" },
  { id: 48, imageUrl: "/imagens/esporte/skate-turma-pista.webp", title: "Escolinha de Skate", category: "Esporte", description: "Escolinha de Skate — turma da pista, cada um com o seu skate" },
  { id: 49, imageUrl: "/imagens/ambiente/itagua-canoa-havaiana.webp", title: "Itaguá Azul", category: "Meio Ambiente", description: "Voluntárias do Itaguá Azul carregando a canoa havaiana na areia" },
  { id: 50, imageUrl: "/imagens/esporte/surfe-na-onda.webp", title: "Escolinha de Surfe", category: "Esporte", description: "Escolinha de Surfe — aluno de pé na prancha, na onda" },
  { id: 51, imageUrl: "/imagens/ambiente/itagua-entrega-de-luvas.webp", title: "Itaguá Azul", category: "Meio Ambiente", description: "Entrega de luvas às crianças antes de começar a limpeza, com as canoas ao fundo" },
  { id: 52, imageUrl: "/imagens/esporte/surfe-parafina.webp", title: "Escolinha de Surfe", category: "Esporte", description: "Escolinha de Surfe — parafinando as pranchas antes de entrar no mar" },
  { id: 53, imageUrl: "/imagens/ambiente/itagua-mutirao-voluntarios.webp", title: "Itaguá Azul", category: "Meio Ambiente", description: "Mutirão do Itaguá Azul reunido na praia, com os sacos do que foi recolhido" },
  { id: 54, imageUrl: "/imagens/esporte/surfe-saindo-do-mar.webp", title: "Escolinha de Surfe", category: "Esporte", description: "Escolinha de Surfe — saindo da água com a prancha, no fim da aula" },
  { id: 55, imageUrl: "/imagens/ambiente/plantio-entrega-de-mudas.webp", title: "Plantio de nativas", category: "Meio Ambiente", description: "Entrega das mudas aos estudantes, no início da ação de plantio" },
  { id: 56, imageUrl: "/imagens/esporte/surfe-turma-praia.webp", title: "Escolinha de Surfe", category: "Esporte", description: "Turma e instrutores da Escolinha de Surfe na praia, depois da aula" },
  { id: 57, imageUrl: "/imagens/ambiente/plantio-grupo-no-calcadao.webp", title: "Plantio de nativas", category: "Meio Ambiente", description: "Todos os participantes da ação de plantio reunidos no calçadão da orla" },
  { id: 58, imageUrl: "/imagens/ambiente/plantio-muda-na-terra.webp", title: "Plantio de nativas", category: "Meio Ambiente", description: "Plantio de uma muda nativa, com as mãos firmando a terra em volta do caule" },
  { id: 59, imageUrl: "/imagens/ambiente/plantio-mudas-na-mao.webp", title: "Plantio de nativas", category: "Meio Ambiente", description: "Guardiões da Natureza e voluntários com as mudas nativas na mão, antes do plantio" },
  { id: 60, imageUrl: "/imagens/capa/hero-3-ubatuba.webp", title: "A baía e a Serra", category: "Meio Ambiente", description: "Vista aérea da baía de Ubatuba e da Serra do Mar" },
  { id: 61, imageUrl: "/imagens/capa/hero-5-plantio.webp", title: "Plantio de nativas", category: "Meio Ambiente", description: "Voluntários do Instituto com as mudas, sob a tenda montada para a ação de plantio" },
  { id: 62, imageUrl: "/imagens/capa/hero-6-ciclovia.webp", title: "Mobilidade por bicicleta", category: "Meio Ambiente", description: "Ação pela ciclovia: participantes com os cartazes que fizeram, e as bicicletas ao fundo" },
];

/* As categorias acompanham o que o acervo tem de fato. As antigas —
   "Eventos", "Institucional", "Natureza", "Acoes" — sobraram da galeria de
   demonstracao e tres delas ficariam vazias ou com uma foto so. */
const categorias = ["Todos", "Esporte", "Meio Ambiente", "Saúde", "Cultura"];

export default function Galeria() {
  useSEO({
    title: "Galeria de Fotos | Instituto Ubatuba Santuário Ecológico",
    description: "Veja fotos das atividades do Instituto Ubatuba: esportes, ações de saúde, conservação ambiental, festivais culturais e muito mais.",
    keywords: "galeria fotos ubatuba, fotos esporte social, fotos conservação ambiental, instituto ubatuba fotos",
    canonical: "/galeria",
    ogTitle: "Galeria de Fotos | Instituto Ubatuba",
    ogDescription: "Registros fotográficos das nossas ações em esporte, saúde e meio ambiente em Ubatuba.",
  });

  const [categoriaAtiva, setCategoriaAtiva] = useState("Todos");
  type LightboxItem = { id: number; imageUrl: string; title?: string | null; category?: string | null; description?: string | null };
  const [lightboxItem, setLightboxItem] = useState<LightboxItem | null>(null);

  const { data: galleryData } = trpc.gallery.list.useQuery({ category: categoriaAtiva === "Todos" ? undefined : categoriaAtiva });

  type GalleryItem = { id: number; imageUrl: string; title?: string | null; category?: string | null; description?: string | null };
  const itens: GalleryItem[] = galleryData && galleryData.length > 0 ? galleryData : galeriaDemo;
  const itensFiltrados = categoriaAtiva === "Todos" ? itens : itens.filter(item => item.category === categoriaAtiva);

  return (
    <div className="pt-20">
      {/* ── Hero ── */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Galeria" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-forest-dark/80" />
        </div>
        <div className="relative container text-center text-white">
          <span className="section-label block mb-4 text-white/60">Memórias e Registros</span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            Galeria
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            Registros do santuário, das atividades e das pessoas que fazem parte da história do Instituto Ubatuba.
          </p>
        </div>
      </section>

      {/* ── Filtros ── */}
      <section className="py-10 bg-cream border-b border-border/40">
        <div className="container">
          <div className="flex flex-wrap gap-3 justify-center">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaAtiva(cat)}
                className={cn(
                  "px-6 py-2.5 rounded-full text-sm font-medium border transition-all duration-200",
                  categoriaAtiva === cat
                    ? "bg-forest text-white border-forest shadow-sm"
                    : "border-border text-muted-foreground hover:border-forest/40 hover:text-forest bg-white"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Grid de Fotos ── */}
      <section className="section-padding bg-background">
        <div className="container">
          {itensFiltrados.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {itensFiltrados.map((item, i) => (
                <div
                  key={item.id}
                  className={cn(
                    "group relative overflow-hidden rounded-lg cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500",
                    i === 0 ? "sm:col-span-2 sm:row-span-2" : ""
                  )}
                  onClick={() => setLightboxItem(item)}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.description || item.title || "Galeria"}
                    loading={i < 6 ? "eager" : "lazy"}
                    decoding="async"
                    className={cn(
                      "w-full object-cover transition-transform duration-700 group-hover:scale-110",
                      i === 0 ? "h-[500px]" : "h-64"
                    )}
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {/* Ícone de zoom */}
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100">
                    <ZoomIn className="w-4 h-4 text-white" />
                  </div>
                  {/* Info */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    {item.category && (
                      <span className="text-xs font-semibold tracking-widest uppercase text-white/70 block mb-1">{item.category}</span>
                    )}
                    {item.title && (
                      <h3 className="text-lg font-extrabold text-white">{item.title}</h3>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <Leaf className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-xl font-semibold">Galeria em construção</p>
              <p className="text-sm mt-2">Em breve, registros do santuário e das atividades do instituto</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Lightbox ── */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <button
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
            onClick={() => setLightboxItem(null)}
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <div
            className="max-w-5xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.title || ""}
              className="w-full max-h-[80vh] object-contain rounded-lg"
            />
            {(lightboxItem.title || lightboxItem.description) && (
              <div className="mt-4 text-center">
                {lightboxItem.title && (
                  <h3 className="text-xl font-bold text-white mb-1">{lightboxItem.title}</h3>
                )}
                {lightboxItem.description && (
                  <p className="text-white/60 text-sm">{lightboxItem.description}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
