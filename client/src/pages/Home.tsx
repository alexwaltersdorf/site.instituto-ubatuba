import { Link } from "wouter";
import { LinkAncora } from "@/components/LinkAncora";
import { ArrowRight, Leaf, Users, Heart, BookOpen, Fish, TreePine, Waves, ChevronDown, ChevronLeft, ChevronRight, Droplets, GraduationCap, Stethoscope, Trophy, Music } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSEO } from "@/components/SEOHead";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import WaveDivider from "@/components/WaveDivider";
import FloatingSidebar from "@/components/FloatingSidebar";

/* Capas do carrossel. Cada uma tem duas versoes: a horizontal, para desktop, e
   um recorte vertical proprio para celular.

   Por que duas. A area que a capa precisa preencher muda muito de forma: no
   desktop e 1,37:1 deitada, no celular e 0,46:1 em pe. Com um arquivo so, o
   object-cover resolvia isso cortando as laterais, e no celular sobrava a
   faixa central de 20% da largura — a foto chegava irreconhecivel em quem
   acessa pelo telefone, que e a maioria. O recorte de celular e enquadrado a
   mao em 0,46:1, que e a proporcao de tela de praticamente todo aparelho, e
   por isso aparece inteiro. */
const HERO_1 = "/imagens/capa/hero-1-santuario.webp";
const HERO_1_MOBILE = "/imagens/capa/hero-1-santuario-mobile.webp";
const HERO_2 = "/imagens/capa/hero-2-escolinhas.webp";
const HERO_2_MOBILE = "/imagens/capa/hero-2-escolinhas-mobile.webp";
const HERO_3 = "/imagens/capa/hero-3-ubatuba.webp";
const HERO_3_MOBILE = "/imagens/capa/hero-3-ubatuba-mobile.webp";
const HERO_4 = "/imagens/capa/hero-4-futebol.webp";
const HERO_4_MOBILE = "/imagens/capa/hero-4-futebol-mobile.webp";
const HERO_5 = "/imagens/capa/hero-5-plantio.webp";
const HERO_5_MOBILE = "/imagens/capa/hero-5-plantio-mobile.webp";
const HERO_6 = "/imagens/capa/hero-6-ciclovia.webp";
const HERO_6_MOBILE = "/imagens/capa/hero-6-ciclovia-mobile.webp";

/* Imagens da secao Causas, que nao mudam aqui. A primeira era ate entao a capa
   do carrossel e se chamava HERO_IMAGE; ficou com nome proprio para que trocar
   a capa nao troque junto, sem querer, o card de Saude. */
const CAUSA_SAUDE_IMAGE = "/manus-storage/ubatuba-hero_110ea313.jpg";
const PRAIA_IMAGE = "/manus-storage/ubatuba-praia_8ed0b366.jpg";
const NATUREZA_IMAGE = "/manus-storage/ubatuba-natureza.jpg";

/* Galeria da area de Saude. Vive numa constante porque a home mostra a mesma
   lista em dois lugares: o card de Areas de Atuacao e a secao de Programas
   logo abaixo. Antes as duas repetiam uma foto so, e so uma delas teria sido
   atualizada se a lista estivesse escrita duas vezes. */
const SAUDE_GALERIA = [
  { src: "/imagens/saude/posto-na-praia.webp", alt: "Aferição de pressão em um posto de saúde do Instituto montado na praia, com fila de moradores" },
  { src: "/imagens/saude/conferencia-de-saude.webp", alt: "Representantes do Instituto na 9ª Conferência Municipal de Saúde" },
  { src: "/imagens/saude/outubro-rosa-comunidade.webp", alt: "Encontro do Outubro Rosa reunindo equipe de saúde e mulheres da comunidade" },
  { src: "/imagens/saude/outubro-rosa-equipe.webp", alt: "Equipe e participantes do Outubro Rosa na clínica parceira" },
  { src: "/imagens/saude/encontro-sus.webp", alt: "Encontro de conselheiros e movimentos em defesa do SUS" },
  { src: "/imagens/saude/teste-itagua-azul.webp", alt: "Teste rápido de glicemia durante uma ação do Itaguá Azul, na orla" },
  { src: "/imagens/saude/avaliacao-corporal.webp", alt: "Avaliação de composição corporal durante atendimento" },
  { src: "/imagens/saude/oximetro.webp", alt: "Oximetria em uma criança durante atendimento na praia" },
];

/* ── Dados ── */

const heroSlides = [
  {
    /* Texto escrito pelo Instituto, usado como veio: sem ponto final, que e
       escolha dele. O anterior falava em "quadra" sobre uma foto de turma de
       surfe na areia. O numero de 7.500 aulas, que saiu daqui, continua no
       carrossel, no subtitulo da lamina do futebol. */
    title: "O mar é a nossa sala de aula",
    subtitle: "Cada sorriso na areia é uma onda de futuro",
    cta: "Veja nosso impacto",
    ctaHref: "/#acoes",
    image: HERO_2,
    imageMobile: HERO_2_MOBILE,
    alt: "Turma da escolinha de surfe do Instituto reunida na areia depois da aula",
  },
  {
    title: "Um santuário que cuida de gente e de natureza.",
    subtitle: "Saúde, esporte e meio ambiente para as comunidades de Ubatuba. Some com a gente e faça parte da rede.",
    cta: "Conhecer as ações",
    ctaHref: "/#acoes",
    image: HERO_1,
    imageMobile: HERO_1_MOBILE,
    alt: "Crianças do projeto Guardiões da Natureza reunidas sob a tenda do Instituto, na praia",
  },
  {
    title: "Ubatuba cresce com cuidado.",
    subtitle: "Parcerias entre poder público, institutos e comunidade. Sua contribuição preserva ecossistemas e transforma vidas.",
    cta: "Quero ser voluntário",
    ctaHref: "/apoie",
    image: HERO_3,
    imageMobile: HERO_3_MOBILE,
    alt: "Vista aérea de Ubatuba ao entardecer, com a enseada, a cidade e a serra do mar",
  },
  {
    title: "O time começa antes do apito.",
    subtitle: "A escolinha de futebol é uma das modalidades que somam mais de 7.500 aulas ministradas pelo Instituto.",
    cta: "Veja nosso impacto",
    ctaHref: "/#acoes",
    image: HERO_4,
    imageMobile: HERO_4_MOBILE,
    alt: "Turma da escolinha de futebol do Instituto no campo, com os coletes do Instituto",
  },
  {
    title: "Cada muda plantada é um pedaço de mata que volta.",
    subtitle: "Reflorestamento da Mata Atlântica com escolas e voluntários de Ubatuba.",
    cta: "Conhecer as ações",
    ctaHref: "/#acoes",
    image: HERO_5,
    imageMobile: HERO_5_MOBILE,
    alt: "Estudantes segurando mudas nativas durante uma ação de plantio do Instituto",
  },
  {
    /* Esta lamina ja afirmou que o Instituto faz "mobilizacao por mais
       ciclovias em Ubatuba". A frase saiu da foto, nao de um programa: o site
       nao descreve nenhuma frente de mobilidade urbana em lugar algum, e uma
       capa nao e lugar de estrear uma atuacao que as outras paginas nao
       sustentam. O texto agora diz o que da para conferir na propria casa — a
       pagina /emendas-parlamentares, que publica a execucao das Emendas PIX
       recebidas por Ubatuba, com valor, situacao e link para o Transferegov.
       A revitalizacao da ciclovia da Regiao Sul e uma delas, o que liga o
       texto a foto sem inventar nada. */
    title: "Acompanhamos onde o dinheiro público chega.",
    subtitle: "Publicamos a execução das emendas PIX recebidas por Ubatuba de 2020 a 2026, com valor, situação e link para a fonte oficial.",
    cta: "Ver as emendas",
    ctaHref: "/emendas-parlamentares",
    image: HERO_6,
    imageMobile: HERO_6_MOBILE,
    alt: "Moradores de Ubatuba com cartazes pedindo mais ciclovias, em ação pela mobilidade urbana",
  },
];

/* Uma cor por número: azul, amarelo, branco, laranja.
 *
 * O pedido era azul, amarelo, branco e preto. Os dois primeiros e o branco
 * ficaram; o azul mudou de tom e o preto deu lugar ao laranja da marca,
 * porque sobre o verde desta faixa os originais não se leem. Contraste
 * medido sobre bg-forest (#2a502b), onde um número grande e negrito precisa
 * de 3:1 e texto corrido precisa de 4,5:1:
 *
 *   branco          #ffffff   9,21:1
 *   amarelo-sol     #f4c42e   5,60:1
 *   azul claro      #7dd3fc   5,52:1   (azul-oceano dava 2,41:1)
 *   laranja-praia   #ec9939   4,03:1   (preto dava 2,28:1)
 *
 * Preto legível sobre este verde não existe: é quase o mesmo tom, e o
 * número some no sol do celular e para quem enxerga pouco. O laranja entrou
 * no lugar por já ser cor da marca e ser a única restante que se distingue
 * das outras três.
 *
 * O azul claro não é cor de manual: é o próprio azul-oceano clareado, com o
 * mesmo matiz, para onde o original não pode ir. Está definido no tema como
 * --color-azul-oceano-claro, com a nota de que serve só para fundo escuro. */
const impactNumbers = [
  { value: "7.500+", label: "Aulas ministradas nas escolinhas", icon: Users, cor: "text-azul-oceano-claro" },
  { value: "5.000+", label: "Exames e atendimentos realizados", icon: Stethoscope, cor: "text-amarelo-sol" },
  { value: "8", label: "Projetos socioambientais ativos", icon: TreePine, cor: "text-white" },
  { value: "120", label: "Bolsas de estudo concedidas", icon: GraduationCap, cor: "text-earth" },
];

/* Fotos do proprio Instituto, nas quatro modalidades que ele fotografou:
   futebol, surfe, skate e futevolei. Neste carrossel o `alt` aparece como
   legenda escrita sobre a foto, entao cada um nomeia a modalidade e descreve
   so o que da para ver no enquadramento.

   A ordem alterna as modalidades de proposito: quem deixa o carrossel correr
   ve as quatro logo nas quatro primeiras laminas, em vez de quatro fotos de
   futebol seguidas. Abre pela turma de futebol posada com as bolas, a unica
   em que aparecem de uma vez a turma inteira, os dois professores, os coletes
   do Instituto e a paisagem de Ubatuba.

   O futebol ganhou tres fotos novas. Saiu daqui "futebol-turma-serra": era
   outra turma posada em dia de ceu azul, muito parecida com a que abre agora,
   so que menor e menos nitida. O arquivo continua no repositorio.

   A lista anterior saiu inteira: cinco das sete fotos eram de banco de
   imagens e a setima tinha a legenda "Guardioes do Litoral", um nome de
   programa que nao existe em lugar nenhum do site. */
const esporteImages = [
  { src: "/imagens/esporte/futebol-turma-com-as-bolas.webp", alt: "Escolinha de Futebol — turma posada com as bolas e os dois professores, no campo" },
  { src: "/imagens/esporte/surfe-turma-praia.webp", alt: "Escolinha de Surfe — turma e instrutores na praia, depois da aula" },
  { src: "/imagens/esporte/skate-turma-pista.webp", alt: "Escolinha de Skate — turma da pista, cada um com o seu skate" },
  { src: "/imagens/esporte/futevolei-turma-praia.webp", alt: "Escolinha de Futevôlei — turma na areia, antes do treino" },
  { src: "/imagens/esporte/futebol-treino-com-os-tecnicos.webp", alt: "Escolinha de Futebol — professores orientando a turma em roda, no meio do treino" },
  { src: "/imagens/esporte/surfe-na-onda.webp", alt: "Escolinha de Surfe — aluno de pé na prancha, na onda" },
  { src: "/imagens/esporte/skate-primeiros-passos.webp", alt: "Escolinha de Skate — os primeiros metros, de mãos dadas com o professor" },
  { src: "/imagens/esporte/futevolei-cabeceio.webp", alt: "Escolinha de Futevôlei — treino de cabeceio na beira da praia" },
  { src: "/imagens/esporte/futebol-turma-perfilada.webp", alt: "Escolinha de Futebol — turma perfilada de braços cruzados, com as bolas na linha" },
  { src: "/imagens/esporte/surfe-parafina.webp", alt: "Escolinha de Surfe — parafinando as pranchas antes de entrar no mar" },
  { src: "/imagens/esporte/skate-alongamento.webp", alt: "Escolinha de Skate — alongamento em roda antes de subir no skate" },
  { src: "/imagens/esporte/futevolei-retrato.webp", alt: "Escolinha de Futevôlei — aluno com a camisa da modalidade, na orla" },
  { src: "/imagens/esporte/futebol-treino-cones.webp", alt: "Escolinha de Futebol — treino de condução de bola entre cones" },
  { src: "/imagens/esporte/surfe-saindo-do-mar.webp", alt: "Escolinha de Surfe — saindo da água com a prancha, no fim da aula" },
  { src: "/imagens/esporte/skate-aquecimento-bowl.webp", alt: "Escolinha de Skate — aquecimento no bowl, cercado pela mata" },
  { src: "/imagens/esporte/futebol-turma-campo.webp", alt: "Escolinha de Futebol — turma reunida no gramado no fim do treino" },
];

const causasData = [
  {
    id: "saude",
    label: "Saúde",
    icon: Stethoscope,
    title: "Saúde",
    description: "Mutirões e exames gratuitos com clínicas parceiras. Já realizamos mais de 5.000 exames e atendimentos para a comunidade em parceria com a Total Quality Medicina Diagnóstica. Prevenção e políticas públicas que cuidam de quem mais precisa.",
    image: CAUSA_SAUDE_IMAGE,
    link: "#acoes",
    /* Fotos do proprio Instituto. Abre com o posto na praia porque e a unica
       em que da para ver, de uma vez, quem atende, quem e atendido e a marca
       do Instituto — as outras mostram encontros e equipes, que dizem menos
       sobre o que a area faz. */
    gallery: SAUDE_GALERIA,
  },
  {
    id: "esporte",
    label: "Esporte Social",
    icon: Waves,
    title: "Esporte Social",
    description: "Surfe, futebol, jiu-jitsu, futevôlei, skate e natação para crianças em vulnerabilidade. + de 7.500 aulas ministradas nas escolinhas, promovendo disciplina, saúde e conexão com o oceano. O esporte abre portas e constrói cidadania.",
    image: PRAIA_IMAGE,
    link: "#acoes",
    gallery: esporteImages,
  },
  {
    id: "meioambiente",
    label: "Meio Ambiente",
    icon: Fish,
    title: "Meio Ambiente",
    description: "Limpeza de praias, reflorestamento da Mata Atlântica e a Bituqueira Ecológica. Com o Projeto Itaguá Azul, protegemos os ecossistemas marinhos e terrestres de Ubatuba para as próximas gerações.",
    image: NATUREZA_IMAGE,
    link: "#acoes",
    /* Tres frentes se alternam a cada lamina — limpeza de praia, BitucAqui e
       plantio — para que as tres aparecam logo no comeco, em vez de seis
       fotos de limpeza seguidas. Abre pelos Guardioes com os sacos: e a unica
       em que aparecem de uma vez as criancas, o que foi recolhido, a separacao
       dos reciclaveis e a paisagem de Ubatuba.

       O plantio entra aqui pela primeira vez. A descricao deste card promete
       "reflorestamento da Mata Atlantica" desde sempre, e nenhuma das nove
       fotos antigas mostrava uma muda.

       Saiu daqui o card "PROIBIDO FUMAR E JOGAR BITUCA DE CIGARRO", que e
       uma peca grafica de rede social, nao uma foto: num carrossel de fotos
       de acao ele parecia um anuncio. O arquivo continua no repositorio.

       As fotos que nao couberam neste carrossel estao nos cartoes de programa
       logo abaixo, no Projeto Itagua Azul e na Bituqueira Ecologica. */
    gallery: [
      { src: "/imagens/ambiente/guardioes-com-os-sacos.webp", alt: "Guardiões da Natureza com os sacos de lixo e os recicláveis separados, no fim do mutirão" },
      { src: "/imagens/ambiente/bitucaqui-coletor-na-arvore.webp", alt: "Coletor do BitucAqui instalado no tronco de uma árvore, na beira da praia" },
      { src: "/imagens/ambiente/plantio-mudas-na-mao.webp", alt: "Guardiões da Natureza e voluntários com as mudas nativas na mão, antes do plantio" },
      { src: "/imagens/ambiente/itagua-mutirao-voluntarios.webp", alt: "Mutirão do Itaguá Azul reunido na praia, com os sacos do que foi recolhido" },
      { src: "/imagens/ambiente/bitucaqui-coletor-instalado.webp", alt: "Equipe e parceiro ao lado de um coletor do BitucAqui recém-instalado" },
      { src: "/imagens/ambiente/plantio-muda-na-terra.webp", alt: "Plantio de uma muda nativa, com as mãos firmando a terra em volta do caule" },
      { src: "/imagens/ambiente/guardioes-catando-na-areia.webp", alt: "Crianças dos Guardiões catando resíduos na areia com pegadores e baldes" },
      { src: "/imagens/ambiente/bitucas-instalacao-artistica.webp", alt: "Bitucas recolhidas na areia, reunidas em uma instalação artística sobre uma peneira" },
      { src: "/imagens/ambiente/plantio-entrega-de-mudas.webp", alt: "Entrega das mudas aos estudantes, no início da ação de plantio" },
      { src: "/imagens/ambiente/guardioes-limpeza-com-sacos.webp", alt: "Guardiões recolhendo resíduos na areia, com a serra do mar ao fundo" },
      /* O alt deste arquivo dizia "coletor fixado em arvore". Nao e: aqui o
         coletor esta sendo parafusado no pilar azulejado de um quiosque.
         A foto de coletor em arvore chegou depois e esta oito linhas acima,
         e a da instalacao artistica, que estava noutro arquivo errado, esta
         tres linhas acima. As duas legendas existiam antes das fotos. */
      { src: "/manus-storage/bituqueira_coletor_arvore_6c62721b.jpg", alt: "Instalação de um coletor do BitucAqui no pilar azulejado de um quiosque" },
      { src: "/imagens/ambiente/guardioes-cartazes-do-plantio.webp", alt: "Estudantes dos Guardiões com os cartazes que fizeram para a ação de plantio" },
      { src: "/imagens/ambiente/guardioes-no-arco.webp", alt: "Turma dos Guardiões da Natureza sob o arco inflável do Instituto, na praia" },
      { src: "/imagens/ambiente/bitucaqui-montagem-da-placa.webp", alt: "Montagem da placa do BitucAqui, com o coletor fixado antes da instalação" },
      { src: "/imagens/ambiente/plantio-grupo-no-calcadao.webp", alt: "Todos os participantes da ação de plantio reunidos no calçadão da orla" },
      { src: "/imagens/acoes/limpeza-de-praia.webp", alt: "Limpeza de praia — o que a turma recolheu em uma manhã" },
      { src: "/imagens/ambiente/coleta-seletiva-no-evento.webp", alt: "Sacos de coleta seletiva alinhados na areia durante uma ação aberta ao público" },
      { src: "/imagens/ambiente/ecoturismo-muda.webp", alt: "Representante do Instituto com uma muda no II Encontro de Ecoturismo de Ubatuba, em agosto de 2022" },
    ],
  },
];

const parceiros = [
  { name: "Projeto Itaguá Azul", initials: "IA" },
  { name: "Total Quality Medicina", initials: "TQ" },
  { name: "Escola Marina Nepomuceno", initials: "MN" },
  { name: "Assoc. Moradores Perequê-Açu", initials: "AM" },
  { name: "Prefeitura de Ubatuba", initials: "PU" },
  { name: "Clínica Total Quality", initials: "CQ" },
];

const postsDestaque = [
  {
    id: 1,
    slug: "instituto-ubatuba-realiza-capacitacao-com-parceiros-em-dezembro-2025",
    title: "Instituto Ubatuba realiza grande capacitação com parceiros em dezembro de 2025",
    excerpt: "O Instituto Ubatuba reuniu sua equipe e parceiros estratégicos em um evento de capacitação realizado em dezembro de 2025, reforçando o compromisso com a transparência e a governança.",
    coverImage: "/manus-storage/ig_foto3_24660931.jpg",
    category: "Institucional",
    publishedAt: new Date("2025-12-10"),
  },
  {
    id: 2,
    slug: "capacitacao-em-saude-fortalece-parceria-com-o-sus",
    title: "Capacitação em saúde fortalece parceria do instituto com o SUS",
    excerpt: "O Instituto Ubatuba participou de capacitação sobre certificação de entidades de saúde. A parceria com a Total Quality já realizou mais de 5.000 exames gratuitos para a comunidade.",
    coverImage: "/manus-storage/ig_foto1_2593cca7.jpg",
    category: "Saúde",
    publishedAt: new Date("2025-09-20"),
  },
  {
    id: 3,
    slug: "escolinhas-esportivas-ultrapassam-7500-aulas",
    title: "Escolinhas esportivas ultrapassam 7.500 aulas ministradas em Ubatuba",
    excerpt: "As escolinhas de surfe (+ de 3.000), futebol (+ de 2.500) e futevôlei (+ de 2.000) ultrapassaram a marca de 7.500 aulas ministradas, consolidando o programa como referência em inclusão social.",
    coverImage: "/manus-storage/ubatuba-praia_8ed0b366.jpg",
    category: "Ações",
    publishedAt: new Date("2025-07-10"),
  },
];

/* ── Componente: RevealSection — fade-in + slide-up ao entrar na viewport ── */

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={cn(
        className,
        "transition-all duration-700 ease-out",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      )}
    >
      {children}
    </section>
  );
}

/* ── Componente: Contador de Impacto com animação count-up ── */

function ImpactCounter({ item, delay }: { item: { value: string; label: string; icon: any; cor: string }; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(0);
  const numericValue = parseInt(item.value.replace(/[^0-9]/g, ''), 10) || 0;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timeout = setTimeout(() => {
      const duration = 1500;
      const steps = 40;
      const increment = numericValue / steps;
      let current = 0;
      let step = 0;
      const interval = setInterval(() => {
        step++;
        current = Math.min(Math.round(increment * step), numericValue);
        setCount(current);
        if (step >= steps) clearInterval(interval);
      }, duration / steps);
    }, delay);
    return () => clearTimeout(timeout);
  }, [visible, numericValue, delay]);

  const displayValue = visible
    ? (item.value.includes('+') ? count.toLocaleString('pt-BR') + '+' : count.toLocaleString('pt-BR'))
    : '0';

  return (
    <div ref={ref} className="text-center text-white">
      <div className="w-11 h-11 mx-auto mb-2 rounded-full border-2 border-white/20 flex items-center justify-center">
        <item.icon className="w-5 h-5 text-earth" />
      </div>
      {/* A cor de cada numero vem da sua propria entrada em impactNumbers, que
          traz junto o contraste medido de cada uma sobre o verde da faixa. */}
      <div className={cn("text-3xl md:text-4xl font-extrabold mb-1", item.cor)}>{displayValue}</div>
      <div className="text-xs text-white/60 leading-snug">{item.label}</div>
    </div>
  );
}

/* ── Componente: Card de Área de Atuação com Carrossel ── */

function AreaAtuacaoCard({ causa }: { causa: typeof causasData[0] }) {
  const images = causa.gallery || (causa.image ? [{ src: causa.image, alt: causa.title }] : []);
  const [current, setCurrent] = useState(0);
  const next = useCallback(() => setCurrent((c) => (c + 1) % images.length), [images.length]);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(next, 3500);
    return () => clearInterval(timer);
  }, [next, images.length]);

  // Cor do título conforme manual de marca
  const titleColor = causa.id === "saude" ? "text-azul-oceano" : causa.id === "esporte" ? "text-amarelo-sol" : "text-forest";

  return (
    <div className="rounded-xl overflow-hidden shadow-lg bg-card border border-border flex flex-col">
      {/* Título com ícone ACIMA da imagem */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <causa.icon className={cn("w-6 h-6", titleColor)} />
          <h3 className={cn("text-xl font-extrabold", titleColor)}>{causa.label}</h3>
        </div>
      </div>
      {/* Carrossel de imagens */}
      <div className="relative h-[240px] md:h-[280px] bg-black/5">
        {images.map((img, idx) => (
          <img
            key={img.src}
            src={img.src}
            alt={img.alt}
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-700",
              idx === current ? "opacity-100" : "opacity-0"
            )}
          />
        ))}
        {/* Legenda da foto */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 py-3">
          <p className="text-white text-xs font-medium">{images[current].alt}</p>
        </div>
        {/* Dots */}
        {images.length > 1 && (
          <div className="absolute top-3 right-3 flex gap-1">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrent(idx)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  idx === current ? "bg-white scale-125" : "bg-white/50"
                )}
                aria-label={`Foto ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
      {/* Conteúdo */}
      <div className="p-5 flex-1 flex flex-col">
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">{causa.description}</p>
        <a href="#acoes" className="btn-primary text-sm w-fit">
          Ver ações <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

/* ── Componente: Galeria Esporte com Carrossel ── */

function EsporteGalleryTab({ causa }: { causa: typeof causasData[0] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const gallery = causa.gallery!;

  const next = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % gallery.length);
  }, [gallery.length]);

  const prev = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  }, [gallery.length]);

  // Auto-advance every 4s
  useEffect(() => {
    const timer = setInterval(next, 4000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <div className="grid lg:grid-cols-2 gap-12 items-center">
      {/* Carrossel de fotos */}
      <div className="space-y-4">
        <div className="relative rounded-xl overflow-hidden shadow-xl group">
          <div className="relative h-[320px] md:h-[380px]">
            {gallery.map((img, i) => (
              <img
                key={i}
                src={img.src}
                alt={img.alt}
                className={cn(
                  "absolute inset-0 w-full h-full object-cover transition-opacity duration-700",
                  i === activeIdx ? "opacity-100" : "opacity-0"
                )}
              />
            ))}
          </div>
          {/* Controles */}
          <button
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Foto anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Próxima foto"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          {/* Legenda */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 py-3">
            <p className="text-white text-sm font-medium">{gallery[activeIdx].alt}</p>
          </div>
        </div>
        {/* Thumbnails */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {gallery.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIdx(i)}
              className={cn(
                "flex-shrink-0 w-16 h-12 rounded-md overflow-hidden border-2 transition-all",
                i === activeIdx
                  ? "border-forest ring-2 ring-forest/30 scale-105"
                  : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      {/* Texto descritivo */}
      <div>
        <h3 className="text-3xl font-extrabold text-foreground mb-4">{causa.title}</h3>
        <p className="text-muted-foreground leading-relaxed text-lg mb-6">{causa.description}</p>
        <Link href={causa.link} className="btn-primary">
          Saiba Mais <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

/* ── Ações e Projetos (integrado) ── */

const programas = [
  {
    id: "surfe",
    slug: "escolinha-de-surfe-ods-saude-educacao-oceano",
    icon: Waves,
    categoria: "Esporte e Inclusão",
    titulo: "Escolinha de Surfe",
    descricao: "A Escolinha de Surfe do Instituto Ubatuba oferece aulas gratuitas para crianças e jovens da comunidade, promovendo o contato com o oceano, a prática esportiva e o desenvolvimento de valores como disciplina, respeito à natureza e trabalho em equipe.",
    impacto: "+ de 3.000 aulas ministradas",
    detalhes: [
      "Aulas semanais na praia de Ubatuba",
      "Equipamentos fornecidos pelo instituto",
      "Monitores certificados e experientes",
      "Integração com educação ambiental marinha",
    ],
    color: "text-ocean",
    bg: "bg-ocean/10",
    border: "border-ocean/20",
    image: "/manus-storage/esporte_surfe_01_4756749a.jpg",
    /* Quando existe `images`, o cartao vira carrossel e a foto de banco de
       imagens acima deixa de aparecer. Ela fica na entrada so porque `image`
       e lida fora da home, na pagina do programa. */
    images: [
      { src: "/imagens/esporte/surfe-turma-praia.webp", alt: "Turma e instrutores da Escolinha de Surfe na praia, depois da aula" },
      { src: "/imagens/esporte/surfe-na-onda.webp", alt: "Aluno da escolinha de pé na prancha, na onda" },
      { src: "/imagens/esporte/surfe-parafina.webp", alt: "Alunos parafinando as pranchas antes de entrar no mar" },
      { src: "/imagens/esporte/surfe-saindo-do-mar.webp", alt: "Alunos saindo da água com a prancha, no fim da aula" },
    ],
  },
  {
    id: "futebol",
    slug: "escolinha-de-futebol-ods-saude-educacao-comunidade",
    icon: Trophy,
    categoria: "Esporte e Inclusão",
    titulo: "Escolinha de Futebol",
    descricao: "A Escolinha de Futebol reúne crianças de diferentes bairros de Ubatuba em torno do esporte mais popular do Brasil, desenvolvendo habilidades técnicas, sociais e emocionais em um ambiente seguro e acolhedor.",
    impacto: "+ de 2.500 aulas ministradas",
    detalhes: [
      "Treinos regulares com metodologia pedagógica",
      "Participação em torneios regionais",
      "Parceria com a Associação de Moradores do Pereque-açu",
      "Foco em valores e cidadania",
    ],
    color: "text-earth",
    bg: "bg-earth/10",
    border: "border-earth/20",
    image: "/manus-storage/esporte_futebol_01_eab01f3c.jpg",
    /* Tres fotos novas entram aqui. Das quatro enviadas, uma ja estava no
       site: era a propria "futebol-turma-campo" que fecha esta lista, no
       mesmo tamanho, 768x1024. Comparei pixel a pixel antes de converter.

       Saiu "futebol-turma-serra": outra turma posada em dia de ceu azul,
       muito parecida com a que abre agora, so que menor e menos nitida. O
       arquivo continua no repositorio, so deixa de aparecer nos carrosseis.

       Fica o treino nos cones, que e a unica foto de um exercicio tecnico e
       lastreia o item "treinos regulares com metodologia pedagogica" logo
       acima. Nenhuma das novas o substitui. */
    images: [
      { src: "/imagens/esporte/futebol-turma-com-as-bolas.webp", alt: "Turma da Escolinha de Futebol posada com as bolas e os dois professores, no campo" },
      { src: "/imagens/esporte/futebol-treino-com-os-tecnicos.webp", alt: "Professores orientando a turma em roda, no meio do treino" },
      { src: "/imagens/esporte/futebol-turma-perfilada.webp", alt: "Turma perfilada de braços cruzados, com as bolas alinhadas na marcação do campo" },
      { src: "/imagens/esporte/futebol-treino-cones.webp", alt: "Treino de condução de bola entre cones" },
      { src: "/imagens/esporte/futebol-turma-campo.webp", alt: "Turma reunida no gramado no fim do treino" },
    ],
  },
  {
    id: "futevolei",
    slug: "escolinha-de-futevolei-ods-saude-inclusao",
    icon: Users,
    categoria: "Esporte e Inclusão",
    titulo: "Escolinha de Futevôlei",
    descricao: "O futevôlei combina a destreza do futebol com a dinâmica do vôlei de praia, sendo praticado diretamente na areia de Ubatuba. A escolinha oferece uma experiência única que une esporte, praia e comunidade.",
    impacto: "+ de 2.000 aulas ministradas",
    detalhes: [
      "Prática na praia com redes profissionais",
      "Desenvolvimento de coordenação motora",
      "Integração entre diferentes faixas etárias",
      "Conexão com o ambiente natural de Ubatuba",
    ],
    color: "text-forest",
    bg: "bg-forest/10",
    border: "border-forest/20",
    image: "/manus-storage/esporte_futevolei_01_075b0952.jpg",
    images: [
      { src: "/imagens/esporte/futevolei-turma-praia.webp", alt: "Turma da Escolinha de Futevôlei na areia, antes do treino" },
      { src: "/imagens/esporte/futevolei-cabeceio.webp", alt: "Treino de cabeceio na beira da praia" },
      { src: "/imagens/esporte/futevolei-retrato.webp", alt: "Aluno com a camisa da modalidade, na orla" },
    ],
  },
  {
    id: "ituaga-azul",
    slug: "projeto-itagua-azul-ods-oceanos-parcerias",
    icon: Fish,
    categoria: "Conservação Ambiental",
    titulo: "Projeto Itaguá Azul",
    descricao: "Em parceria com o Projeto Itaguá Azul, o instituto atua na conservação dos ecossistemas marinhos de Ubatuba, realizando limpezas de praia, monitoramento da fauna marinha e ações de educação ambiental com a comunidade.",
    impacto: "Praias e ecossistemas preservados",
    detalhes: [
      "Limpezas periódicas das praias de Ubatuba",
      "Monitoramento de espécies marinhas",
      "Educação ambiental nas escolas locais",
      "Coleta e destinação correta de resíduos",
    ],
    color: "text-ocean",
    bg: "bg-ocean/10",
    border: "border-ocean/20",
    images: [
      { src: "/imagens/ambiente/guardioes-com-os-sacos.webp", alt: "Guardiões da Natureza com os sacos de lixo e os recicláveis separados, no fim do mutirão" },
      { src: "/imagens/ambiente/itagua-mutirao-voluntarios.webp", alt: "Mutirão do Itaguá Azul reunido na praia, com os sacos do que foi recolhido" },
      { src: "/imagens/ambiente/guardioes-catando-na-areia.webp", alt: "Crianças dos Guardiões catando resíduos na areia com pegadores e baldes" },
      { src: "/imagens/acoes/limpeza-de-praia.webp", alt: "Limpeza de praia — o que a turma recolheu em uma manhã" },
      { src: "/imagens/ambiente/itagua-entrega-de-luvas.webp", alt: "Entrega de luvas às crianças antes de começar a limpeza, com as canoas ao fundo" },
      { src: "/imagens/ambiente/guardioes-fim-do-mutirao.webp", alt: "A turma reunida com os sacos cheios, no fim do mutirão de limpeza" },
      { src: "/imagens/acoes/acao-na-praia.webp", alt: "Dia de ação na praia — a tenda do Instituto e os coletes dos Guardiões" },
      { src: "/imagens/ambiente/guardioes-limpeza-com-sacos.webp", alt: "Guardiões recolhendo resíduos na areia, com a serra do mar ao fundo" },
      { src: "/imagens/ambiente/guardioes-no-arco.webp", alt: "Turma dos Guardiões da Natureza sob o arco inflável do Instituto, na praia" },
      { src: "/imagens/ambiente/coleta-seletiva-no-evento.webp", alt: "Sacos de coleta seletiva alinhados na areia durante uma ação aberta ao público" },
      { src: "/imagens/ambiente/itagua-canoa-havaiana.webp", alt: "Voluntárias do Itaguá Azul carregando a canoa havaiana na areia" },
      { src: "/manus-storage/itaguaazul_voluntarios_praia_f3eed109.jpg", alt: "Crianças do Instituto ensacando o lixo recolhido na praia" },
      { src: "/manus-storage/itaguaazul_limpeza_praia_8b82609f.jpg", alt: "Limpeza da praia de Ubatuba" },
    ],
  },
  {
    id: "bituqueira",
    slug: "bituqueira-ecologica-ods-consumo-responsavel",
    icon: Leaf,
    categoria: "Conservação Ambiental",
    titulo: "Bituqueira Ecológica",
    descricao: "A Bituqueira Ecológica é uma iniciativa inovadora para a coleta e destinação adequada de bitucas de cigarro nas praias de Ubatuba, um dos principais poluentes dos ecossistemas costeiros.",
    impacto: "Redução da poluição nas praias",
    detalhes: [
      "Instalação de coletores especializados",
      "Destinação correta e reciclagem de bitucas",
      "Campanhas de conscientização",
      "Parceria com empresas e comércio local",
    ],
    color: "text-forest",
    bg: "bg-forest/10",
    border: "border-forest/20",
    /* Sairam as duas pecas graficas de rede social que estavam aqui no meio
       das fotos: o flyer "PROIBIDO FUMAR E JOGAR BITUCA" e o card "Voce sabia
       que a bituca de cigarro e o item mais comum de lixo coletado nas
       praias". Os dois arquivos continuam no repositorio.

       As legendas das duas fotos que chegaram depois ja existiam aqui, so que
       presas nos arquivos errados: "em arvore" estava na foto da instalacao
       no pilar, e "instalacao artistica" estava no card informativo. */
    images: [
      { src: "/imagens/ambiente/bitucaqui-coletor-na-arvore.webp", alt: "Coletor do BitucAqui instalado no tronco de uma árvore, na beira da praia" },
      { src: "/imagens/ambiente/bitucaqui-coletor-instalado.webp", alt: "Equipe e parceiro ao lado de um coletor do BitucAqui recém-instalado" },
      { src: "/manus-storage/bituqueira_coletor_arvore_6c62721b.jpg", alt: "Instalação de um coletor do BitucAqui no pilar azulejado de um quiosque" },
      { src: "/imagens/ambiente/bitucaqui-montagem-da-placa.webp", alt: "Montagem da placa do BitucAqui, com o coletor fixado antes da instalação" },
      { src: "/imagens/ambiente/bitucas-instalacao-artistica.webp", alt: "Bitucas recolhidas na areia, reunidas em uma instalação artística sobre uma peneira" },
      { src: "/manus-storage/bituqueira_ponto_coleta_961501c5.jpg", alt: "Ponto de coleta montado em uma ação na orla" },
    ],
  },
  {
    id: "saude",
    slug: "acoes-de-saude-ods-bem-estar-igualdade",
    icon: Stethoscope,
    categoria: "Saúde Comunitária",
    titulo: "Ações de Saúde",
    descricao: "Em parceria com a Total Quality Medicina Diagnóstica, o instituto oferece exames e consultas gratuitas para a comunidade de Ubatuba, com foco nas populações mais vulneráveis.",
    impacto: "+ de 5.000 exames e atendimentos realizados",
    detalhes: [
      "Exames laboratoriais e de imagem gratuitos",
      "Consultas médicas especializadas",
      "120 bolsas de estudo para jovens de destaque",
      "Acompanhamento de saúde dos atletas",
    ],
    color: "text-earth",
    bg: "bg-earth/10",
    border: "border-earth/20",
    images: SAUDE_GALERIA,
  },
  {
    id: "educacao",
    slug: "feira-literaria-ods-educacao-cultura",
    icon: BookOpen,
    categoria: "Educação e Cultura",
    titulo: "Feira Literária",
    descricao: "O Instituto Ubatuba apoia a Feira Literária realizada em parceria com a Escola Marina Nepomuceno do Amaral, promovendo o acesso à literatura e o fortalecimento da identidade cultural.",
    impacto: "Centenas de estudantes alcançados",
    detalhes: [
      "Parceria com Escola Marina Nepomuceno do Amaral",
      "Doação de livros e materiais didáticos",
      "Oficinas literárias e contação de histórias",
      "Incentivo à leitura e à escrita criativa",
    ],
    color: "text-forest-light",
    bg: "bg-forest-light/10",
    border: "border-forest-light/20",
    /* A unica foto que havia aqui, feira_literaria_alunos_2d34f79e.webp,
       nao e da Feira: sao dois meninos parafinando uma prancha de surfe na
       praia, com a marca do Instituto no canto. O arquivo tem "feira
       literaria" no nome e a legenda dizia "Alunos em atividade educativa",
       entao a troca passava despercebida. Ele continua no repositorio, mas
       deixa de representar a Feira aqui e na pagina /programas.

       As cinco que entram sao da Feira Literaria na Escola Marina Nepomuceno
       do Amaral. A camiseta da equipe traz o ano, 2023; o numero da edicao
       esta na mesma estampa, mas nao da para ler na foto, entao fica de fora
       das legendas. */
    images: [
      { src: "/imagens/feira/feira-tenda-da-semana-literaria.webp", alt: "A tenda da Semana Literária montada com tecidos coloridos no pátio da escola" },
      { src: "/imagens/feira/feira-bate-papo-com-o-autor.webp", alt: "Bate-papo com o autor convidado, de microfone na mão, durante a Feira" },
      { src: "/imagens/feira/feira-oficina-com-as-criancas.webp", alt: "Oficina com as crianças durante a Feira, com as peças de papel sobre a mesa" },
      { src: "/imagens/feira/feira-equipe-e-parceiros.webp", alt: "Equipe e parceiros da Feira Literária com as camisetas da edição, no pátio da escola" },
      { src: "/imagens/feira/feira-montagem-das-oficinas.webp", alt: "Montagem das oficinas: uma das maquetes de papelão sendo preparada antes da abertura" },
    ],
  },
  {
    id: "cultura",
    slug: "festivais-culturais-ods-turismo-sustentavel",
    icon: Music,
    categoria: "Educação e Cultura",
    titulo: "Festivais Culturais",
    descricao: "O instituto apoia o Festival de Pipas e o Festival de Escultura na Areia de Ubatuba, eventos que celebram a cultura local e promovem o turismo sustentável.",
    impacto: "Milhares de visitantes e participantes",
    detalhes: [
      "Festival de Pipas — tradição cultural de Ubatuba",
      "Festival de Escultura na Areia — arte efêmera",
      "Integração entre moradores e turistas",
      "Promoção da cultura e do turismo sustentável",
    ],
    color: "text-earth",
    bg: "bg-earth/10",
    border: "border-earth/20",
    /* Sete fotos novas. As duas que ja estavam aqui eram as unicas das treze
       citadas em /programas que existiam de verdade no repositorio; as outras
       onze davam 404. Agora os dois festivais que a descricao promete tem
       foto: quatro do Festival de Pipas e duas do de Escultura na Areia.

       A ordem alterna os dois festivais, para que os dois aparecam logo nas
       primeiras laminas.

       A ultima foto e de um grupo de percussao tocando numa acao do
       Instituto, debaixo do mesmo arco inflavel que aparece nas fotos das
       pipas. Nao da para dizer de qual dos dois festivais ela e, entao a
       legenda nao diz: fala do que se ve. */
    images: [
      { src: "/imagens/festivais/pipas-oficina-sob-o-arco.webp", alt: "Oficina de pipas do Festival, montada na areia sob o arco do Instituto" },
      { src: "/imagens/festivais/escultura-criancas-na-areia.webp", alt: "Crianças do Instituto esculpindo na areia, cada equipe em sua quadra demarcada" },
      { src: "/imagens/festivais/pipas-oficina-nas-mesas.webp", alt: "Mesas da oficina de pipas, com as varetas e o papel de seda sendo montados" },
      { src: "/imagens/festivais/escultura-elefante.webp", alt: "Escultura de areia de um elefante deitado, acabada, com os detalhes talhados" },
      { src: "/imagens/festivais/pipas-pronta-para-soltar.webp", alt: "Pipa montada com as cores da bandeira de Ubatuba, pronta para subir" },
      { src: "/manus-storage/festival_oficina_pipas_e69d60d0.webp", alt: "Oficina de construção de pipas" },
      { src: "/imagens/festivais/pipas-equipe-no-arco.webp", alt: "Equipe e parceiros do Festival diante do arco do Instituto, na praia" },
      { src: "/manus-storage/festival_comunidade_tenda_c7c9efa8.webp", alt: "Comunidade reunida na tenda do Instituto" },
      { src: "/imagens/festivais/batuque-apresentacao.webp", alt: "Grupo de percussão se apresentando em uma ação cultural do Instituto" },
    ],
  },
];

function AcoesImageCarousel({ images, titulo }: { images: { src: string; alt: string }[]; titulo: string }) {
  const [current, setCurrent] = useState(0);
  const next = useCallback(() => setCurrent((c) => (c + 1) % images.length), [images.length]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + images.length) % images.length), [images.length]);

  useEffect(() => {
    const timer = setInterval(next, 4000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <div className="relative h-[320px] md:h-[400px] bg-black/5">
      {images.map((img, idx) => (
        <img
          key={img.src}
          src={img.src}
          alt={img.alt}
          className={cn(
            "absolute inset-0 w-full h-full object-contain transition-opacity duration-700",
            idx === current ? "opacity-100" : "opacity-0"
          )}
        />
      ))}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-5">
        <h3 className="text-lg font-extrabold text-white mb-1">{titulo}</h3>
        <p className="text-white/80 text-xs">{images[current].alt}</p>
      </div>
      <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); prev(); }} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors z-20" aria-label="Anterior">
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); next(); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors z-20" aria-label="Próxima">
        <ChevronRight className="w-4 h-4" />
      </button>
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {images.map((_, idx) => (
          <button key={idx} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrent(idx); }} className={cn("w-2 h-2 rounded-full transition-all", idx === current ? "bg-white w-4" : "bg-white/50")} aria-label={`Foto ${idx + 1}`} />
        ))}
      </div>
    </div>
  );
}

function AcoesSection() {
  return (
    <section id="acoes" className="section-padding bg-background">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="section-label">O que fazemos</span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mt-3">
            <span className="text-forest">Ações</span>{" "}
            <span className="text-ocean">e Projetos</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mt-4">
            Iniciativas integradas que unem conservação ambiental, esporte, saúde e cultura para o desenvolvimento sustentável de Ubatuba.
          </p>
        </div>

        {/* Números de Impacto */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          <div className="text-center p-6 rounded-lg bg-forest/5 border border-forest/10">
            <div className="text-4xl font-extrabold text-forest mb-1">7.500+</div>
            <div className="text-sm text-muted-foreground">Aulas Ministradas</div>
          </div>
          <div className="text-center p-6 rounded-lg bg-ocean/5 border border-ocean/10">
            <div className="text-4xl font-extrabold text-ocean mb-1">5.000+</div>
            <div className="text-sm text-muted-foreground">Exames e Atendimentos</div>
          </div>
          <div className="text-center p-6 rounded-lg bg-earth/5 border border-earth/10">
            <div className="text-4xl font-extrabold text-earth mb-1">120</div>
            <div className="text-sm text-muted-foreground">Bolsas de Estudo</div>
          </div>
          <div className="text-center p-6 rounded-lg bg-forest-light/5 border border-forest-light/10">
            <div className="text-4xl font-extrabold text-forest-light mb-1">8+</div>
            <div className="text-sm text-muted-foreground">Projetos Ativos</div>
          </div>
        </div>

        {/* Grid de Programas */}
        <div className="space-y-14">
          {programas.map((prog, i) => (
            <div
              key={prog.id}
              className={cn(
                "grid lg:grid-cols-2 gap-10 items-center",
                i % 2 === 1 ? "lg:grid-flow-col-dense" : ""
              )}
            >
              {/* Conteúdo */}
              <div className={i % 2 === 1 ? "lg:col-start-2" : ""}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", prog.bg)}>
                    <prog.icon className={cn("w-5 h-5", prog.color)} />
                  </div>
                  <span className={cn("text-xs font-semibold tracking-widest uppercase", prog.color)}>
                    {prog.categoria}
                  </span>
                </div>
                <h3 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3">{prog.titulo}</h3>
                <p className="text-muted-foreground leading-relaxed mb-5">{prog.descricao}</p>
                <ul className="space-y-2 mb-5">
                  {prog.detalhes.map((d, di) => (
                    <li key={di} className="flex items-start gap-3 text-sm text-muted-foreground">
                      <div className={cn("w-1.5 h-1.5 rounded-full mt-2 shrink-0", prog.color.replace("text-", "bg-"))} />
                      {d}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className={cn("inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium", prog.bg, prog.border, prog.color)}>
                    <Heart className="w-3.5 h-3.5" />
                    {prog.impacto}
                  </div>
                  <Link href={`/noticias/${prog.slug}`} className={cn("inline-flex items-center gap-1.5 text-sm font-semibold hover:gap-2.5 transition-all", prog.color)}>
                    Ver ação <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Card visual */}
              {prog.images ? (
                <div className={cn("rounded-xl overflow-hidden shadow-xl relative", i % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : "")}>
                  <AcoesImageCarousel images={prog.images} titulo={prog.titulo} />
                  <Link href={`/noticias/${prog.slug}`} className="absolute inset-0 z-10" aria-label={`Ler sobre ${prog.titulo}`} />
                  {/* Buttons above the link overlay */}
                </div>
              ) : (
                <Link href={`/noticias/${prog.slug}`} className={cn("rounded-xl overflow-hidden shadow-xl block group cursor-pointer", i % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : "")}>
                  {prog.image ? (
                    <div className="relative overflow-hidden">
                      <img src={prog.image} alt={prog.titulo} className="w-full h-[280px] md:h-[340px] object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-5">
                        <h3 className="text-lg font-extrabold text-white mb-1">{prog.titulo}</h3>
                        <p className="text-white/80 text-xs">{prog.impacto.split("\u00b7")[0].trim()}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="card-elegant p-10 text-center h-full flex flex-col items-center justify-center">
                      <div className={cn("w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center", prog.bg)}>
                        <prog.icon className={cn("w-10 h-10", prog.color)} />
                      </div>
                      <h3 className="text-2xl font-extrabold text-foreground mb-3">{prog.titulo}</h3>
                      <p className={cn("text-3xl font-extrabold mb-2", prog.color)}>{prog.impacto.split("\u00b7")[0].trim()}</p>
                    </div>
                  )}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Componente Principal ── */

export default function Home() {
  useSEO({
    title: "Instituto Ubatuba Santuário Ecológico | Saúde, Esporte e Meio Ambiente",
    description: "Instituto Ubatuba promove conservação socioambiental em Ubatuba-SP por meio de esporte social, saúde comunitária e preservação ambiental. Conheça nossas ações.",
    keywords: "instituto ubatuba, santuário ecológico, conservação ambiental, esporte social, saúde comunitária, ubatuba, ONG ubatuba",
    canonical: "/",
    ogTitle: "Instituto Ubatuba Santuário Ecológico",
    ogDescription: "Promovendo saúde, esporte e meio ambiente para as comunidades de Ubatuba.",
  });

  const { data: postsDB } = trpc.posts.list.useQuery({ limit: 3, offset: 0 });
  const posts = postsDB && postsDB.length > 0 ? postsDB : postsDestaque;

  // Carrossel state
  const [currentSlide, setCurrentSlide] = useState(0);

  // Parallax scroll state
  const [parallaxOffset, setParallaxOffset] = useState(0);

  /* No celular a capa nao tem parallax, e isso e deliberado.
     O efeito exige renderizar a imagem com 130% da altura da secao, para haver
     o que deslizar. No desktop isso custa pouco: a area fica 1,37:1 e a foto
     cabe quase inteira. No celular os mesmos 130% esticam a area para 0,36:1,
     estreita demais, e o recorte vertical teria de ser uma lasca. Sem os 130%,
     a area fica na propria proporcao da tela e a foto aparece como foi
     enquadrada. Um efeito de rolagem vale menos que a foto chegar legivel. */
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    // Respect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          // Stronger parallax: image moves at 70% of scroll speed
          const maxScroll = window.innerHeight * 1.2;
          const offset = Math.min(scrollY * 0.7, maxScroll);
          setParallaxOffset(offset);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  }, []);

  // Auto-advance carrossel
  useEffect(() => {
    const timer = setInterval(nextSlide, 6000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <div className="overflow-x-hidden">
      {/* Barra lateral flutuante */}
      <FloatingSidebar />

      {/* ══════════════════════════════════════════════════════════════
          HERO CARROSSEL — com efeito parallax
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Slides — imagem com parallax (desce mais devagar que o scroll) */}
        {heroSlides.map((slide, i) => (
          <div
            key={i}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              i === currentSlide ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            <picture>
              <source media="(max-width: 767px)" srcSet={slide.imageMobile} />
              <img
                src={slide.image}
                alt={slide.alt}
                fetchPriority={i === 0 ? "high" : undefined}
                loading={i === 0 ? "eager" : "lazy"}
                className={cn(
                  "absolute inset-0 w-full object-cover object-center",
                  isMobile ? "h-full" : "h-[130%] will-change-transform"
                )}
                style={isMobile ? undefined : { transform: `translateY(${-parallaxOffset * 0.6}px)` }}
              />
            </picture>
            <div className="absolute inset-0 gradient-hero" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-forest-dark/60" />
          </div>
        ))}

        {/* Conteúdo do slide ativo — sobe e desaparece ao rolar */}
        <div
          className="relative container text-center text-white pt-20"
          style={{ transform: `translateY(${-parallaxOffset * 0.4}px)`, opacity: Math.max(0, 1 - parallaxOffset * 0.005) }}
        >
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-8 animate-fade-in">
              <Leaf className="w-3.5 h-3.5 text-white/80" />
              <span className="text-xs font-medium tracking-[0.15em] uppercase text-white/80">
                Ubatuba, São Paulo · ODS 17 — Parcerias
              </span>
            </div>

            <h1
              key={`title-${currentSlide}`}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.1] mb-6 animate-fade-up tracking-tight"
            >
              {heroSlides[currentSlide].title}
            </h1>

            <p
              key={`sub-${currentSlide}`}
              className="text-lg md:text-xl text-white/80 leading-relaxed max-w-2xl mx-auto mb-10 animate-fade-up"
              style={{ animationDelay: "0.15s" }}
            >
              {heroSlides[currentSlide].subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: "0.25s" }}>
              {/* LinkAncora, nao Link: quatro das seis laminas apontam para
                  "/#acoes", e estando na propria home o Link do wouter trocava
                  a URL sem rolar a pagina. Era este o botao que nao levava a
                  lugar nenhum. */}
              <LinkAncora
                href={heroSlides[currentSlide].ctaHref}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-forest font-semibold rounded-sm hover:bg-white/90 transition-all duration-200 shadow-lg hover:shadow-xl active:scale-[0.98]"
              >
                {heroSlides[currentSlide].cta}
                <ArrowRight className="w-4 h-4" />
              </LinkAncora>
              <Link
                href="/apoie"
                className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/60 text-white font-semibold rounded-sm hover:bg-white/10 hover:border-white transition-all duration-200 active:scale-[0.98]"
              >
                Apoie o Instituto
              </Link>
            </div>
          </div>
        </div>

        {/* Controles do carrossel */}
        <button
          onClick={prevSlide}
          className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Indicadores */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={cn(
                "w-2.5 h-2.5 rounded-full transition-all duration-300",
                i === currentSlide ? "bg-white w-8" : "bg-white/40 hover:bg-white/60"
              )}
            />
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          NÚMEROS DE IMPACTO (estilo SOS — fundo colorido + ícones) com reveal
      ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="bg-forest relative py-8 md:py-10 overflow-hidden">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {impactNumbers.map((item, i) => (
              <ImpactCounter key={i} item={item} delay={i * 150} />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Wave divider */}
      <WaveDivider color="var(--color-cream)" />

      {/* ══════════════════════════════════════════════════════════════
          ÁREAS DE ATUAÇÃO — 3 COLUNAS COM CARROSSEL
      ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="bg-cream py-10 md:py-14 -mt-1">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-label block mb-4">Nossas Causas</span>
            <h2 className="section-title mx-auto">Áreas de <span className="text-azul-oceano">atuação</span></h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {causasData.map((causa) => (
              <AreaAtuacaoCard key={causa.id} causa={causa} />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          AÇÕES E PROJETOS (integrado da página Programas)
      ══════════════════════════════════════════════════════════════ */}
      <AcoesSection />

      {/* ══════════════════════════════════════════════════════════════
          CTA DE DOAÇÃO VIBRANTE (estilo SOS — fundo dourado)
      ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="bg-earth py-12 md:py-16">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2">
                Some com a gente.
              </h2>
              <p className="text-white/80 text-lg">
                Sua doação transforma vidas e preserva a natureza em Ubatuba.
              </p>
            </div>
            <LinkAncora
              href="/apoie#doacoes"
              className="inline-flex items-center gap-2 px-10 py-4 bg-white text-forest font-bold rounded-sm hover:bg-white/90 transition-all shadow-lg hover:shadow-xl active:scale-[0.98] whitespace-nowrap"
            >
              Doar Agora
              <Heart className="w-5 h-5" />
            </LinkAncora>
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          FIQUE POR DENTRO — Notícias e Artigos (estilo SOS)
      ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="section-padding bg-background">
        <div className="container">
          <div className="text-center mb-14">
            <span className="section-label block mb-4">Blog e Notícias</span>
            <h2 className="section-title mx-auto">Fique por <span className="text-azul-oceano">dentro</span></h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {posts.map((post: any, i: number) => (
              <Link key={post.id} href={`/noticias/${post.slug}`} className={cn("card-elegant overflow-hidden group block", i === 0 && "md:row-span-2")}>
                {post.coverImage && (
                  <div className={cn("overflow-hidden", i === 0 ? "h-56 md:h-72" : "h-48")}>
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-6">
                  {post.category && (
                    <span className="inline-block px-3 py-1 text-xs font-semibold tracking-widest uppercase bg-forest/10 text-forest rounded-full mb-3">{post.category}</span>
                  )}
                  <h3 className={cn("font-bold text-foreground mb-3 group-hover:text-forest transition-colors line-clamp-2", i === 0 ? "text-2xl" : "text-lg")}>
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{post.excerpt}</p>
                  )}
                  <div className="mt-4 flex items-center gap-1.5 text-forest text-sm font-medium group-hover:gap-2.5 transition-all">
                    Ler mais <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/noticias" className="btn-outline">
              Veja Mais Notícias <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          CURSOS EM DESTAQUE
      ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="section-padding bg-cream">
        <div className="container">
          <div className="text-center mb-14">
            <span className="section-label block mb-4">Educação Gratuita</span>
            <h2 className="section-title mx-auto">Cursos em <span className="text-azul-oceano">Destaque</span></h2>
            <p className="section-subtitle mx-auto mt-4">
              Acesso ao ensino de excelência para todos. Cursos gratuitos de universidades renomadas com certificado de conclusão emitido pelo Instituto Ubatuba.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Harvard - CS50 */}
            <Link href="/cursos/cs50-introducao-ciencia-computacao-harvard" className="card-elegant overflow-hidden group block">
              <div className="h-40 bg-gradient-to-br from-[#A51C30] to-[#6B0F1A] flex items-center justify-center p-6">
                <div className="text-center">
                  <GraduationCap className="w-10 h-10 text-white/90 mx-auto mb-2" />
                  <span className="text-white/90 text-xs font-semibold tracking-widest uppercase">Harvard University</span>
                </div>
              </div>
              <div className="p-5">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase bg-forest/10 text-forest rounded-full mb-2">Tecnologia</span>
                <h3 className="font-bold text-foreground text-sm mb-2 group-hover:text-forest transition-colors line-clamp-2">CS50: Introdução à Ciência da Computação</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">O curso mais popular de Harvard, ministrado por David Malan.</p>
                <div className="mt-3 flex items-center gap-1.5 text-forest text-xs font-medium group-hover:gap-2.5 transition-all">
                  Acessar curso <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>

            {/* USP - Sustentabilidade */}
            <Link href="/cursos/sustentabilidade-usp" className="card-elegant overflow-hidden group block">
              <div className="h-40 bg-gradient-to-br from-[#004B8D] to-[#002D5A] flex items-center justify-center p-6">
                <div className="text-center">
                  <Leaf className="w-10 h-10 text-white/90 mx-auto mb-2" />
                  <span className="text-white/90 text-xs font-semibold tracking-widest uppercase">USP</span>
                </div>
              </div>
              <div className="p-5">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase bg-forest/10 text-forest rounded-full mb-2">Meio Ambiente</span>
                <h3 className="font-bold text-foreground text-sm mb-2 group-hover:text-forest transition-colors line-clamp-2">Sustentabilidade: Conceitos e Aplicações</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">Desenvolvimento sustentável, economia circular e responsabilidade socioambiental.</p>
                <div className="mt-3 flex items-center gap-1.5 text-forest text-xs font-medium group-hover:gap-2.5 transition-all">
                  Acessar curso <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>

            {/* University of Michigan - Python */}
            <Link href="/cursos/python-for-everybody-michigan" className="card-elegant overflow-hidden group block">
              <div className="h-40 bg-gradient-to-br from-[#00274C] to-[#001A33] flex items-center justify-center p-6">
                <div className="text-center">
                  <BookOpen className="w-10 h-10 text-[#FFCB05] mx-auto mb-2" />
                  <span className="text-white/90 text-xs font-semibold tracking-widest uppercase">University of Michigan</span>
                </div>
              </div>
              <div className="p-5">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase bg-forest/10 text-forest rounded-full mb-2">Tecnologia</span>
                <h3 className="font-bold text-foreground text-sm mb-2 group-hover:text-forest transition-colors line-clamp-2">Python for Everybody</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">Aprenda Python do zero com o Prof. Charles Severance.</p>
                <div className="mt-3 flex items-center gap-1.5 text-forest text-xs font-medium group-hover:gap-2.5 transition-all">
                  Acessar curso <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>

            {/* UFRS - Inglês */}
            <Link href="/cursos/ingles-ufrs-aprenda-mais" className="card-elegant overflow-hidden group block">
              <div className="h-40 bg-gradient-to-br from-[#003366] to-[#001F3F] flex items-center justify-center p-6">
                <div className="text-center">
                  <Waves className="w-10 h-10 text-[#FFD700] mx-auto mb-2" />
                  <span className="text-white/90 text-xs font-semibold tracking-widest uppercase">UFRS / MEC</span>
                </div>
              </div>
              <div className="p-5">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase bg-forest/10 text-forest rounded-full mb-2">Idiomas</span>
                <h3 className="font-bold text-foreground text-sm mb-2 group-hover:text-forest transition-colors line-clamp-2">Inglês — UFRS / Aprenda Mais (MEC)</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">Curso gratuito de inglês pela plataforma Aprenda Mais do Governo Federal.</p>
                <div className="mt-3 flex items-center gap-1.5 text-forest text-xs font-medium group-hover:gap-2.5 transition-all">
                  Acessar curso <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
          </div>

          <div className="text-center mt-12">
            <Link href="/cursos" className="btn-outline">
              Ver Todos os Cursos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          PARCEIROS (estilo SOS — grid de logos)
      ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="section-padding bg-sand">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-label block mb-4">Rede de Apoio</span>
            <h2 className="section-title mx-auto mb-4"><span className="text-azul-oceano">Parceiros</span></h2>
            <p className="section-subtitle mx-auto">
              As causas do Instituto Ubatuba são fortalecidas graças ao apoio de parceiros, patrocinadores e doadores. Uma verdadeira rede em torno da sustentabilidade.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {parceiros.map((p, i) => (
              <div key={i} className="bg-card rounded-xl p-6 flex flex-col items-center justify-center border border-border/60 hover:shadow-md hover:border-forest/20 transition-all">
                <div className="w-16 h-16 rounded-full bg-forest/10 flex items-center justify-center mb-3">
                  <span className="text-forest font-bold text-lg">{p.initials}</span>
                </div>
                <span className="text-xs text-muted-foreground text-center leading-tight">{p.name}</span>
              </div>
            ))}
          </div>

          <div className="text-center mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <LinkAncora href="/apoie#parcerias" className="btn-primary">
              Seja nosso parceiro <ArrowRight className="w-4 h-4" />
            </LinkAncora>
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          BANNER APOIE (mantido — imagem + CTA)
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img src={NATUREZA_IMAGE} alt="Natureza" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-forest-dark/85" />
        </div>
        <div className="relative container text-center text-white">
          <span className="section-label block mb-4 text-white/60">Faça parte</span>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-white">
            Parcerias entre poder público, institutos e comunidade.
          </h2>
          <p className="text-white/70 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            Seja como voluntário, doador ou parceiro institucional — sua contribuição é fundamental para ampliar nosso impacto em Ubatuba e região.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <LinkAncora href="/apoie#doacoes" className="inline-flex items-center gap-2 px-8 py-4 bg-ocean text-white font-semibold rounded-sm hover:bg-ocean/90 transition-all active:scale-[0.98]">
              Fazer uma doação
              <ArrowRight className="w-4 h-4" />
            </LinkAncora>
            <LinkAncora href="/apoie#voluntariado" className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-sm hover:bg-white/10 hover:border-white/70 transition-all active:scale-[0.98]">
              Ser voluntário
            </LinkAncora>
          </div>
        </div>
      </section>
    </div>
  );
}
