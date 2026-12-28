import { useState, useEffect, useCallback } from "react";
import { Waves, Users, Heart, BookOpen, Fish, Leaf, Trophy, Stethoscope, Music, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useSEO } from "@/components/SEOHead";


const HERO_IMAGE = "/manus-storage/ubatuba-praia_8ed0b366.jpg";

const programas = [
  {
    id: "surfe",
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
  },
  {
    id: "futebol",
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
    /* Esta entrada mostrava uma foto so. Passa a mostrar as mesmas cinco do
       cartao da home, tres delas novas. A foto antiga continua no `image`
       acima: e legitima, do proprio Instituto, e volta a aparecer sozinha se
       um dia esta lista sair. */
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
  },
  {
    id: "ituaga-azul",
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
      { src: "/manus-storage/itaguaazul_voluntarios_praia_f3eed109.jpg", alt: "Voluntários do Itaguá Azul na praia" },
      { src: "/manus-storage/itaguaazul_grupo_limpeza_734d6de7.jpg", alt: "Grupo de voluntários em ação de limpeza" },
      { src: "/manus-storage/itaguaazul_limpeza_praia_8b82609f.jpg", alt: "Limpeza da praia de Ubatuba" },
      { src: "/manus-storage/itaguaazul_canoa_bc570881.jpg", alt: "Voluntárias com canoa na praia" },
    ],
  },
  {
    id: "bituqueira",
    icon: Leaf,
    categoria: "Conservação Ambiental",
    titulo: "Bituqueira Ecológica",
    descricao: "A Bituqueira Ecológica é uma iniciativa inovadora para a coleta e destinação adequada de bitucas de cigarro nas praias de Ubatuba, um dos principais poluentes dos ecossistemas costeiros. O projeto combina tecnologia e conscientização ambiental.",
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
    images: [
      { src: "/manus-storage/bituqueira_flyer_6acac4ec.jpg", alt: "Flyer do projeto BitucAqui com coletor" },
      { src: "/manus-storage/bituqueira_ponto_coleta_961501c5.jpg", alt: "Ponto de coleta de bitucas instalado" },
      { src: "/manus-storage/bituqueira_bitucas_arte_71330acd.jpg", alt: "Bitucas coletadas em instalação artística" },
      { src: "/manus-storage/bituqueira_coletor_arvore_6c62721b.jpg", alt: "Coletor de bitucas fixado em árvore na praia" },
    ],
  },
  {
    id: "saude",
    icon: Stethoscope,
    categoria: "Saúde Comunitária",
    titulo: "Ações de Saúde",
    descricao: "Em parceria com a Total Quality Medicina Diagnóstica, o instituto oferece exames e consultas gratuitas para a comunidade de Ubatuba, com foco nas populações mais vulneráveis e nas crianças e jovens atendidos pelos programas esportivos.",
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
    images: [
      /* Cinco das seis imagens que estavam nesta lista nao existem no
         repositorio e davam 404 em producao. No lugar entram as oito fotos
         de Saude que ja estao no site, as mesmas do card da home. */
      { src: "/imagens/saude/posto-na-praia.webp", alt: "Aferição de pressão em um posto de saúde do Instituto montado na praia, com fila de moradores" },
      { src: "/imagens/saude/conferencia-de-saude.webp", alt: "Representantes do Instituto na 9ª Conferência Municipal de Saúde" },
      { src: "/imagens/saude/outubro-rosa-comunidade.webp", alt: "Encontro do Outubro Rosa reunindo equipe de saúde e mulheres da comunidade" },
      { src: "/imagens/saude/outubro-rosa-equipe.webp", alt: "Equipe e participantes do Outubro Rosa na clínica parceira" },
      { src: "/imagens/saude/encontro-sus.webp", alt: "Encontro de conselheiros e movimentos em defesa do SUS" },
      { src: "/imagens/saude/teste-itagua-azul.webp", alt: "Teste rápido de glicemia durante uma ação do Itaguá Azul, na orla" },
      { src: "/imagens/saude/avaliacao-corporal.webp", alt: "Avaliação de composição corporal durante atendimento" },
      { src: "/imagens/saude/oximetro.webp", alt: "Oximetria em uma criança durante atendimento na praia" },
    ],
  },
  {
    id: "educacao",
    icon: BookOpen,
    categoria: "Educação e Cultura",
    titulo: "Feira Literária",
    descricao: "O Instituto Ubatuba apoia a Feira Literária realizada em parceria com a Escola Marina Nepomuceno do Amaral, promovendo o acesso à literatura, a valorização da leitura e o fortalecimento da identidade cultural de Ubatuba.",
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
    images: [
      /* feira_literaria_alunos_2d34f79e.webp saiu daqui: a legenda dizia
         "Alunos reunidos na Feira Literaria", mas a foto e de dois meninos
         parafinando uma prancha de surfe na praia. As outras nove imagens
         que estavam nesta lista nao existem no repositorio e davam 404 em
         producao, com o espaco em branco no lugar. */
      { src: "/imagens/feira/feira-tenda-da-semana-literaria.webp", alt: "A tenda da Semana Literária montada com tecidos coloridos no pátio da escola" },
      { src: "/imagens/feira/feira-bate-papo-com-o-autor.webp", alt: "Bate-papo com o autor convidado, de microfone na mão, durante a Feira" },
      { src: "/imagens/feira/feira-oficina-com-as-criancas.webp", alt: "Oficina com as crianças durante a Feira, com as peças de papel sobre a mesa" },
      { src: "/imagens/feira/feira-equipe-e-parceiros.webp", alt: "Equipe e parceiros da Feira Literária com as camisetas da edição, no pátio da escola" },
      { src: "/imagens/feira/feira-montagem-das-oficinas.webp", alt: "Montagem das oficinas: uma das maquetes de papelão sendo preparada antes da abertura" },
    ],
  },
  {
    id: "cultura",
    icon: Music,
    categoria: "Educação e Cultura",
    titulo: "Festivais Culturais",
    descricao: "O instituto apoia o Festival de Pipas e o Festival de Escultura na Areia de Ubatuba, eventos que celebram a cultura local, promovem o turismo sustentável e fortalecem o sentimento de pertencimento e identidade da comunidade.",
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
    images: [
      /* Onze das treze imagens que estavam nesta lista nao existiam no
         repositorio e davam 404 em producao. Sairam, e no lugar delas entram
         sete fotos novas: quatro do Festival de Pipas, duas do Festival de
         Escultura na Areia e uma de uma apresentacao de percussao. A ordem
         alterna os dois festivais. E a mesma lista do cartao da home. */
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

const categorias = ["Todos", "Esporte e Inclusão", "Conservação Ambiental", "Saúde Comunitária", "Educação e Cultura"];

function ImageCarouselCard({ images, titulo, impacto }: { images: { src: string; alt: string }[]; titulo: string; impacto: string }) {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => setCurrent((c) => (c + 1) % images.length), [images.length]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + images.length) % images.length), [images.length]);

  useEffect(() => {
    const timer = setInterval(next, 4000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <div className="relative h-[320px] md:h-[400px] bg-black/5">
      {/* Images */}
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

      {/* Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
        <h3 className="text-xl font-extrabold text-white mb-1">{titulo}</h3>
        <p className="text-white/80 text-sm">{images[current].alt}</p>
      </div>

      {/* Controls */}
      <button
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors"
        aria-label="Foto anterior"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors"
        aria-label="Próxima foto"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-1.5">
        {images.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={cn(
              "w-2 h-2 rounded-full transition-all",
              idx === current ? "bg-white w-4" : "bg-white/50"
            )}
            aria-label={`Foto ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function Programas() {
  useSEO({
    title: "Ações e Programas | Instituto Ubatuba Santuário Ecológico",
    description: "Conheça os programas do Instituto Ubatuba: Escolinhas de Surfe, Futebol e Futevôlei, Ações de Saúde, Projeto Itaguá Azul, Bituqueira Ecológica e mais.",
    keywords: "programas sociais ubatuba, escolinha de surfe, futebol social, saúde comunitária, itaguá azul, bituqueira ecológica",
    canonical: "/programas",
    ogTitle: "Ações e Programas | Instituto Ubatuba",
    ogDescription: "Escolinhas de Surfe, Futebol, Futevôlei, Ações de Saúde, Projeto Itaguá Azul e Bituqueira Ecológica.",
  });

  return (
    <div className="pt-20">
      {/* ── Hero ── */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Ações e Projetos" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-forest-dark/80" />
        </div>
        <div className="relative container text-center text-white">
          <span className="section-label block mb-4 text-white/60">O que fazemos</span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            Ações e Projetos
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            Iniciativas integradas que unem conservação ambiental, esporte, saúde e cultura para o desenvolvimento sustentável de Ubatuba e região.
          </p>
        </div>
      </section>

      {/* ── Números de Impacto ── */}
      <section className="bg-forest py-14">
        <div className="container">
          {/* Mesma faixa de numeros da home, no mesmo verde: os numeros saem
              do branco e vao para o amarelo-sol da marca, que da 5,62:1 de
              contraste sobre este fundo. */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            <div>
              <div className="text-5xl font-extrabold text-amarelo-sol mb-2">7.500+</div>
              <div className="text-sm text-white/60">Aulas Ministradas</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold text-amarelo-sol mb-2">5.000+</div>
              <div className="text-sm text-white/60">Exames e Atendimentos</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold text-amarelo-sol mb-2">120</div>
              <div className="text-sm text-white/60">Bolsas de Estudo</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold text-amarelo-sol mb-2">8+</div>
              <div className="text-sm text-white/60">Projetos Ativos</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Lista de Programas ── */}
      <section className="section-padding bg-background">
        <div className="container">
          {/* Categorias */}
          <div className="flex flex-wrap gap-3 mb-16 justify-center">
            {categorias.map((cat) => (
              <span
                key={cat}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-medium border transition-colors cursor-default",
                  cat === "Todos"
                    ? "bg-forest text-white border-forest"
                    : "border-border text-muted-foreground hover:border-forest/40 hover:text-forest"
                )}
              >
                {cat}
              </span>
            ))}
          </div>

          {/* Grid de Programas */}
          <div className="space-y-16">
            {programas.map((prog, i) => (
              <div
                key={prog.id}
                className={cn(
                  "grid lg:grid-cols-2 gap-12 items-center",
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
                  <h2 className="text-3xl font-extrabold text-foreground mb-4">{prog.titulo}</h2>
                  <p className="text-muted-foreground leading-relaxed mb-6">{prog.descricao}</p>

                  {/* Detalhes */}
                  <ul className="space-y-2 mb-6">
                    {prog.detalhes.map((d, di) => (
                      <li key={di} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <div className={cn("w-1.5 h-1.5 rounded-full mt-2 shrink-0", prog.color.replace("text-", "bg-"))} />
                        {d}
                      </li>
                    ))}
                  </ul>

                  {/* Badge de impacto */}
                  <div className={cn("inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium", prog.bg, prog.border, prog.color)}>
                    <Heart className="w-3.5 h-3.5" />
                    {prog.impacto}
                  </div>
                </div>

                {/* Card visual */}
                <div className={cn("rounded-xl overflow-hidden shadow-xl", i % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : "")}>
                  {prog.images ? (
                    <ImageCarouselCard images={prog.images} titulo={prog.titulo} impacto={prog.impacto} />
                  ) : prog.image ? (
                    <div className="relative">
                      <img
                        src={prog.image}
                        alt={prog.titulo}
                        className="w-full h-[320px] md:h-[380px] object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                        <h3 className="text-xl font-extrabold text-white mb-1">{prog.titulo}</h3>
                        <p className="text-white/80 text-sm">{prog.impacto.split("·")[0].trim()}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="card-elegant p-10 text-center h-full flex flex-col items-center justify-center">
                      <div className={cn("w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center", prog.bg)}>
                        <prog.icon className={cn("w-10 h-10", prog.color)} />
                      </div>
                      <h3 className="text-2xl font-extrabold text-foreground mb-3">{prog.titulo}</h3>
                      <p className={cn("text-3xl font-extrabold mb-2", prog.color)}>
                        {prog.impacto.split("·")[0].trim()}
                      </p>
                      <p className="text-sm text-muted-foreground">{prog.categoria}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-forest text-white text-center">
        <div className="container">
          <h2 className="text-4xl font-extrabold mb-4">Quer apoiar nossos programas?</h2>
          <p className="text-white/70 text-lg max-w-xl mx-auto mb-8">
            Cada contribuição, seja de tempo, recursos ou conhecimento, amplifica o impacto do instituto em Ubatuba.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/apoie" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-forest font-semibold rounded-sm hover:bg-white/90 transition-all active:scale-[0.98]">
              Apoie o Instituto <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contato" className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-sm hover:bg-white/10 hover:border-white/70 transition-all active:scale-[0.98]">
              Entre em contato
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
