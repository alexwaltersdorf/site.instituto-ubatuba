import { ArrowRight, BookOpen, Calendar, Tag } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { postsDemo } from "@/data/postsDemo";
import { useSEO } from "@/components/SEOHead";


const HERO_IMAGE = "/manus-storage/ubatuba-praia_8ed0b366.jpg";

/* A lista de posts de demonstração vive em @/data/postsDemo.ts e é usada
   como reserva quando o banco não devolve nada. Havia aqui uma segunda
   cópia dela, chamada _unused_postsDemo, que nada referenciava: 100
   linhas de código morto, com duas capas apontando para arquivos que não
   existem. Em vez de remendar as capas de um array que ninguém lê, a
   cópia foi removida. */

function formatDate(date: Date | null | undefined) {
  if (!date) return "";
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(date));
}

export default function Noticias() {
  useSEO({
    title: "Notícias e Blog | Instituto Ubatuba Santuário Ecológico",
    description: "Acompanhe as últimas notícias do Instituto Ubatuba: ações realizadas, eventos, parcerias e resultados dos nossos programas socioambientais.",
    keywords: "notícias instituto ubatuba, blog ONG ubatuba, ações sociais ubatuba, eventos ubatuba",
    canonical: "/noticias",
    ogTitle: "Notícias | Instituto Ubatuba",
    ogDescription: "Últimas notícias e artigos sobre nossas ações em saúde, esporte e meio ambiente.",
  });

  const { data: posts, isLoading, error } = trpc.posts.list.useQuery(
    { limit: 20, offset: 0 },
    { retry: false } // Não retentar se o banco falhar — usar fallback imediatamente
  );
  const itens = (posts && posts.length > 0) ? posts : postsDemo;

  return (
    <div className="pt-20">
      {/* ── Hero ── */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Notícias" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-forest-dark/80" />
        </div>
        <div className="relative container text-center text-white">
          <span className="section-label block mb-4 text-white/60">Blog e Notícias</span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            Notícias
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            Acompanhe as ações, conquistas e novidades do Instituto Ubatuba Santuário Ecológico.
          </p>
        </div>
      </section>

      {/* ── Posts ── */}
      <section className="section-padding bg-background">
        <div className="container">
          {isLoading && !error ? (
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card-elegant overflow-hidden animate-pulse">
                  <div className="h-48 bg-muted" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 bg-muted rounded w-1/3" />
                    <div className="h-5 bg-muted rounded" />
                    <div className="h-4 bg-muted rounded w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : itens.length > 0 ? (
            <>
              {/* Post em destaque */}
              <div className="mb-12">
                <Link href={`/noticias/${itens[0].slug}`} className="card-elegant overflow-hidden group block md:grid md:grid-cols-2">
                  <div className="h-64 md:h-auto overflow-hidden">
                    {itens[0].coverImage ? (
                      <img
                        src={itens[0].coverImage}
                        alt={itens[0].title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full bg-forest/10 flex items-center justify-center">
                        <BookOpen className="w-16 h-16 text-forest/30" />
                      </div>
                    )}
                  </div>
                  <div className="p-10 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-4">
                      {itens[0].category && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest uppercase text-earth">
                          <Tag className="w-3 h-3" />
                          {itens[0].category}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">Destaque</span>
                    </div>
                    <h2 className="text-3xl font-extrabold text-foreground mb-4 group-hover:text-forest transition-colors leading-snug">
                      {itens[0].title}
                    </h2>
                    {itens[0].excerpt && (
                      <p className="text-muted-foreground leading-relaxed mb-6 line-clamp-3">{itens[0].excerpt}</p>
                    )}
                    <div className="flex items-center justify-between">
                      {itens[0].publishedAt && (
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(itens[0].publishedAt)}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-forest text-sm font-medium group-hover:gap-2.5 transition-all">
                        Ler mais <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Grid de posts */}
              <div className="grid md:grid-cols-3 gap-8">
                {itens.slice(1).map((post) => (
                  <Link key={post.id} href={`/noticias/${post.slug}`} className="card-elegant overflow-hidden group block">
                    <div className="h-48 overflow-hidden">
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-forest/10 flex items-center justify-center">
                          <BookOpen className="w-10 h-10 text-forest/30" />
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        {post.category && (
                          <span className="text-xs font-semibold tracking-widest uppercase text-earth">{post.category}</span>
                        )}
                      </div>
                      <h3 className="text-xl font-extrabold text-foreground mb-3 group-hover:text-forest transition-colors line-clamp-2 leading-snug">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4">{post.excerpt}</p>
                      )}
                      <div className="flex items-center justify-between pt-3 border-t border-border/40">
                        {post.publishedAt && (
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            {formatDate(post.publishedAt)}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-forest text-xs font-medium group-hover:gap-2 transition-all">
                          Ler <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-xl font-semibold">Nenhuma notícia publicada ainda</p>
              <p className="text-sm mt-2">Em breve, novidades do instituto</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
