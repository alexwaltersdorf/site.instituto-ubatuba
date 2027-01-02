import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { LinkAncora } from "@/components/LinkAncora";
import { Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const subItems = [
  { href: "/sobre", label: "Sobre Nós" },

  { href: "/galeria", label: "Galeria" },
  { href: "/noticias", label: "Notícias" },
  { href: "/contato", label: "Contato" },
];

/* Os quatro primeiros levam às categorias de documentos da página de
 * Transparência, que já sabem se abrir pela âncora: a página lê a âncora da
 * URL e seleciona a categoria correspondente. Por isso os endereços repetem
 * os nomes que estão lá (`doc-governanca`, `doc-oscip`...) — mudar um deles
 * em Transparencia.tsx quebra o item daqui, e o link passa a só rolar a
 * página sem abrir a categoria.
 *
 * "Financeiro" aponta para a categoria de documentos, onde estão as
 * demonstrações financeiras, e não para a seção #financeiro mais abaixo, que
 * é o texto sobre a aplicação dos recursos. Quem procura "Financeiro" num
 * menu de transparência quer a prestação de contas.
 *
 * OSCIP vai em maiúsculas por ser sigla — Organização da Sociedade Civil de
 * Interesse Público —, como já aparece na própria página.
 *
 * Emendas Parlamentares é página própria, não âncora. */
const transparenciaItems = [
  { href: "/transparencia#doc-governanca", label: "Governança" },
  { href: "/transparencia#doc-oscip", label: "Certificação OSCIP" },
  { href: "/transparencia#doc-certidoes", label: "Certidões Negativas" },
  { href: "/transparencia#doc-financeiro", label: "Financeiro" },
  /* "Pessoal" não é categoria de documento: é uma seção própria da página,
   * com a folha de pagamento e o quadro de voluntários. Por isso a âncora
   * não segue o prefixo `doc-`. */
  { href: "/transparencia#pessoal", label: "Pessoal" },
  { href: "/emendas-parlamentares", label: "Emendas Parlamentares" },
];

// Caminhos que mantêm o item "Sobre Nós" ativo
const sobrePaths = subItems.map((i) => i.href);

/* O mesmo para Transparência. Aqui o caminho é o que vem antes da âncora:
 * `location` do wouter não traz a âncora, então comparar a URL inteira nunca
 * daria certo. */
const transparenciaPaths = transparenciaItems.map((i) => i.href.split("#")[0]);

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [transpOpen, setTranspOpen] = useState(false);
  const [mobileSobreOpen, setMobileSobreOpen] = useState(false);
  const [mobileTranspOpen, setMobileTranspOpen] = useState(false);
  const [location] = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transpCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setTranspOpen(false);
    setMobileSobreOpen(false);
    setMobileTranspOpen(false);
  }, [location]);

  const isHome = location === "/";
  const isLight = scrolled || !isHome;
  const sobreActive = sobrePaths.includes(location);
  const transpActive = transparenciaPaths.includes(location);

  const openDropdown = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setDropdownOpen(true);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setDropdownOpen(false), 140);
  };

  const openTransp = () => {
    if (transpCloseTimer.current) clearTimeout(transpCloseTimer.current);
    setTranspOpen(true);
  };
  const scheduleCloseTransp = () => {
    if (transpCloseTimer.current) clearTimeout(transpCloseTimer.current);
    transpCloseTimer.current = setTimeout(() => setTranspOpen(false), 140);
  };

  /* Clicar num item que só muda a âncora não muda `location`, então o efeito
     acima não dispara e o menu ficaria aberto sobre a página. */
  const fecharMenus = () => {
    setTranspOpen(false);
    setMenuOpen(false);
    setMobileTranspOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        isLight
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-border/40"
          : "bg-transparent"
      )}
    >
      <div className="container">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/manus-storage/LOGOTIPOINSTITUTOUBATUBA_eca5453d.png"
              alt="Instituto Ubatuba Santuário Ecológico"
              className="w-12 h-12 rounded-lg object-cover transition-all duration-300 group-hover:scale-105"
            />
            <div className="leading-tight">
              <span className={cn(
                "block font-extrabold text-base tracking-tight transition-colors",
                isLight ? "text-forest-dark" : "text-white"
              )}>
                Instituto Ubatuba
              </span>
              <span className={cn(
                "block text-xs tracking-[0.12em] uppercase transition-colors",
                isLight ? "text-earth" : "text-white/70"
              )}>
                Santuário Ecológico
              </span>
            </div>
          </Link>

          {/* Nav Desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {/* Início */}
            <Link
              href="/"
              className={cn(
                "px-4 py-2 text-sm font-medium tracking-wide rounded-sm transition-all duration-200",
                location === "/"
                  ? isLight ? "text-forest bg-accent" : "text-white bg-white/15"
                  : isLight
                  ? "text-foreground/70 hover:text-forest hover:bg-accent/60"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              )}
            >
              Início
            </Link>

            {/* Sobre Nós (dropdown) */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={openDropdown}
              onMouseLeave={scheduleClose}
            >
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className={cn(
                  "flex items-center gap-1 px-4 py-2 text-sm font-medium tracking-wide rounded-sm transition-all duration-200",
                  sobreActive
                    ? isLight ? "text-forest bg-accent" : "text-white bg-white/15"
                    : isLight
                    ? "text-foreground/70 hover:text-forest hover:bg-accent/60"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                )}
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                Sobre Nós
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-200",
                    dropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {/* Dropdown menu */}
              <div
                className={cn(
                  "absolute left-0 top-full pt-2 w-56 transition-all duration-200 origin-top",
                  dropdownOpen
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible -translate-y-1 pointer-events-none"
                )}
              >
                <div className="bg-white rounded-md shadow-lg border border-border/50 overflow-hidden py-1.5">
                  {subItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "block px-4 py-2.5 text-sm font-medium transition-colors",
                        location === item.href
                          ? "text-forest bg-accent"
                          : "text-foreground/75 hover:text-forest hover:bg-accent/60"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Ubatuba */}
            <Link
              href="/ubatuba"
              className={cn(
                "px-4 py-2 text-sm font-medium tracking-wide rounded-sm transition-all duration-200",
                location === "/ubatuba"
                  ? isLight ? "text-forest bg-accent" : "text-white bg-white/15"
                  : isLight
                  ? "text-foreground/70 hover:text-forest hover:bg-accent/60"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              )}
            >
              Ubatuba
            </Link>

            {/* Ações */}
            <LinkAncora
              href="/#acoes"
              className={cn(
                "px-4 py-2 text-sm font-medium tracking-wide rounded-sm transition-all duration-200",
                isLight
                  ? "text-foreground/70 hover:text-forest hover:bg-accent/60"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              )}
            >
              Ações
            </LinkAncora>

            {/* Mascotes */}
            <Link
              href="/mascotes"
              className={cn(
                "px-4 py-2 text-sm font-medium tracking-wide rounded-sm transition-all duration-200",
                location === "/mascotes"
                  ? isLight ? "text-forest bg-accent" : "text-white bg-white/15"
                  : isLight
                  ? "text-foreground/70 hover:text-forest hover:bg-accent/60"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              )}
            >
              Mascotes
            </Link>

            {/* Cursos */}
            <Link
              href="/cursos"
              className={cn(
                "px-4 py-2 text-sm font-medium tracking-wide rounded-sm transition-all duration-200",
                location.startsWith("/cursos")
                  ? isLight ? "text-forest bg-accent" : "text-white bg-white/15"
                  : isLight
                  ? "text-foreground/70 hover:text-forest hover:bg-accent/60"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              )}
            >
              Cursos
            </Link>

            {/* Transparência (dropdown) */}
            <div
              className="relative"
              onMouseEnter={openTransp}
              onMouseLeave={scheduleCloseTransp}
            >
              <button
                onClick={() => setTranspOpen((v) => !v)}
                className={cn(
                  "flex items-center gap-1 px-4 py-2 text-sm font-medium tracking-wide rounded-sm transition-all duration-200",
                  transpActive
                    ? isLight ? "text-forest bg-accent" : "text-white bg-white/15"
                    : isLight
                    ? "text-foreground/70 hover:text-forest hover:bg-accent/60"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                )}
                aria-expanded={transpOpen}
                aria-haspopup="true"
              >
                Transparência
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-200",
                    transpOpen && "rotate-180"
                  )}
                />
              </button>

              {/* Abre para a esquerda: é o último item da barra, e com
                  left-0 "Emendas Parlamentares" sairia da tela. */}
              <div
                className={cn(
                  "absolute right-0 top-full pt-2 w-64 transition-all duration-200 origin-top",
                  transpOpen
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible -translate-y-1 pointer-events-none"
                )}
              >
                <div className="bg-white rounded-md shadow-lg border border-border/50 overflow-hidden py-1.5">
                  {/* A própria página, antes das suas partes: sem isto o
                      menu engole o destino que o item sempre teve. */}
                  <Link
                    href="/transparencia"
                    className={cn(
                      "block px-4 py-2.5 text-sm font-medium transition-colors",
                      location === "/transparencia"
                        ? "text-forest bg-accent"
                        : "text-foreground/75 hover:text-forest hover:bg-accent/60"
                    )}
                  >
                    Transparência
                  </Link>
                  <div className="my-1 border-t border-border/50" />
                  {transparenciaItems.map((item) => (
                    <LinkAncora
                      key={item.href}
                      href={item.href}
                      onClick={fecharMenus}
                      className={cn(
                        "block px-4 py-2.5 text-sm font-medium transition-colors",
                        location === item.href
                          ? "text-forest bg-accent"
                          : "text-foreground/75 hover:text-forest hover:bg-accent/60"
                      )}
                    >
                      {item.label}
                    </LinkAncora>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          {/* CTA Desktop */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/apoie"
              className={cn(
                "px-6 py-2.5 text-sm font-semibold rounded-sm tracking-wide transition-all duration-200",
                isLight
                  ? "bg-forest text-white hover:bg-forest-dark shadow-sm hover:shadow-md hover:shadow-forest/20"
                  : "bg-white text-forest hover:bg-white/90"
              )}
            >
              Apoie o Instituto
            </Link>
          </div>

          {/* Menu Mobile */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={cn(
              "lg:hidden p-2 rounded-sm transition-colors",
              isLight ? "text-foreground hover:bg-accent" : "text-white hover:bg-white/10"
            )}
            aria-label="Menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile Dropdown */}
      <div
        className={cn(
          "lg:hidden overflow-hidden transition-all duration-300 ease-out bg-white border-t border-border/40",
          /* Era max-h-[600px]. Com os dois acordeões abertos a lista passa
             disso e os últimos itens ficavam cortados, sem rolagem — o
             "Apoie o Instituto" sumia. Agora o teto acompanha a tela e o
             que exceder rola. */
          menuOpen ? "max-h-[80vh] overflow-y-auto opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <nav className="container py-4 flex flex-col gap-1">
          {/* Início */}
          <Link
            href="/"
            className={cn(
              "px-4 py-3 text-sm font-medium rounded-sm transition-colors",
              location === "/"
                ? "text-forest bg-accent font-semibold"
                : "text-foreground/70 hover:text-forest hover:bg-accent/60"
            )}
          >
            Início
          </Link>

          {/* Sobre Nós (acordeão) */}
          <button
            onClick={() => setMobileSobreOpen((v) => !v)}
            className={cn(
              "flex items-center justify-between px-4 py-3 text-sm font-medium rounded-sm transition-colors text-left",
              sobreActive
                ? "text-forest bg-accent font-semibold"
                : "text-foreground/70 hover:text-forest hover:bg-accent/60"
            )}
            aria-expanded={mobileSobreOpen}
          >
            Sobre Nós
            <ChevronDown
              className={cn(
                "w-4 h-4 transition-transform duration-200",
                mobileSobreOpen && "rotate-180"
              )}
            />
          </button>
          <div
            className={cn(
              "overflow-hidden transition-all duration-300 ease-out",
              mobileSobreOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
            )}
          >
            <div className="flex flex-col gap-1 pl-3 border-l-2 border-accent ml-4 my-1">
              {subItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-4 py-2.5 text-sm font-medium rounded-sm transition-colors",
                    location === item.href
                      ? "text-forest bg-accent font-semibold"
                      : "text-foreground/65 hover:text-forest hover:bg-accent/60"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Ubatuba */}
          <Link
            href="/ubatuba"
            className={cn(
              "px-4 py-3 text-sm font-medium rounded-sm transition-colors",
              location === "/ubatuba"
                ? "text-forest bg-accent font-semibold"
                : "text-foreground/70 hover:text-forest hover:bg-accent/60"
            )}
          >
            Ubatuba
          </Link>

          {/* Ações */}
          <LinkAncora
            href="/#acoes"
            className="px-4 py-3 text-sm font-medium rounded-sm transition-colors text-foreground/70 hover:text-forest hover:bg-accent/60"
          >
            Ações
          </LinkAncora>

          {/* Mascotes */}
          <Link
            href="/mascotes"
            className={cn(
              "px-4 py-3 text-sm font-medium rounded-sm transition-colors",
              location === "/mascotes"
                ? "text-forest bg-accent font-semibold"
                : "text-foreground/70 hover:text-forest hover:bg-accent/60"
            )}
          >
            Mascotes
          </Link>

          {/* Cursos */}
          <Link
            href="/cursos"
            className={cn(
              "px-4 py-3 text-sm font-medium rounded-sm transition-colors",
              location.startsWith("/cursos")
                ? "text-forest bg-accent font-semibold"
                : "text-foreground/70 hover:text-forest hover:bg-accent/60"
            )}
          >
            Cursos
          </Link>

          {/* Transparência (acordeão) */}
          <button
            onClick={() => setMobileTranspOpen((v) => !v)}
            className={cn(
              "flex items-center justify-between px-4 py-3 text-sm font-medium rounded-sm transition-colors text-left",
              transpActive
                ? "text-forest bg-accent font-semibold"
                : "text-foreground/70 hover:text-forest hover:bg-accent/60"
            )}
            aria-expanded={mobileTranspOpen}
          >
            Transparência
            <ChevronDown
              className={cn(
                "w-4 h-4 transition-transform duration-200",
                mobileTranspOpen && "rotate-180"
              )}
            />
          </button>
          <div
            className={cn(
              "overflow-hidden transition-all duration-300 ease-out",
              mobileTranspOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            )}
          >
            <div className="flex flex-col gap-1 pl-3 border-l-2 border-accent ml-4 my-1">
              <Link
                href="/transparencia"
                className={cn(
                  "px-4 py-2.5 text-sm font-medium rounded-sm transition-colors",
                  location === "/transparencia"
                    ? "text-forest bg-accent font-semibold"
                    : "text-foreground/65 hover:text-forest hover:bg-accent/60"
                )}
              >
                Transparência
              </Link>
              {transparenciaItems.map((item) => (
                <LinkAncora
                  key={item.href}
                  href={item.href}
                  onClick={fecharMenus}
                  className={cn(
                    "px-4 py-2.5 text-sm font-medium rounded-sm transition-colors",
                    location === item.href
                      ? "text-forest bg-accent font-semibold"
                      : "text-foreground/65 hover:text-forest hover:bg-accent/60"
                  )}
                >
                  {item.label}
                </LinkAncora>
              ))}
            </div>
          </div>

          <Link
            href="/apoie"
            className="mt-2 px-4 py-3 bg-forest text-white text-sm font-semibold rounded-sm text-center hover:bg-forest-dark transition-colors"
          >
            Apoie o Instituto
          </Link>
        </nav>
      </div>
    </header>
  );
}
