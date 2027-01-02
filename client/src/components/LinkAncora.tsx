import { Link, useLocation } from "wouter";
import type { MouseEvent, ReactNode } from "react";

/**
 * Link para uma seção (#ancora) que funciona também quando já estamos na
 * página de destino.
 *
 * O problema que isto resolve: o <Link> do wouter chama history.pushState com
 * a URL inteira, e pushState não faz o navegador pular para a âncora. O
 * ScrollToTop do App.tsx até trata âncoras, mas o efeito dele depende de
 * `location`, e o wouter não inclui a âncora em `location`. Resultado: clicar
 * em "/#acoes" estando em "/" trocava a URL e não rolava nada — o botão
 * parecia morto.
 *
 * Indo de outra página o fluxo já funcionava, porque aí `location` muda e o
 * ScrollToTop roda. Então aqui só tratamos o caso da mesma página: rolamos
 * direto e atualizamos a âncora na barra de endereços com replaceState, sem
 * recarregar.
 *
 * A alternativa que o Header usava era um <a href> comum. Funciona, mas
 * recarrega o site inteiro a cada clique no menu, o que num SPA é justamente
 * o que se quer evitar.
 */

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  "aria-label"?: string;
};

export function LinkAncora({ href, onClick, ...resto }: Props) {
  const [local] = useLocation();
  const [caminho, ancora] = href.split("#");
  // href como "#secao" (sem caminho) quer dizer "nesta mesma página"
  const destino = caminho === "" ? local : caminho;

  function aoClicar(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    // Deixa o navegador abrir em nova aba quando o usuário pede.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!ancora || destino !== local) return;

    const alvo = document.getElementById(ancora);
    if (!alvo) return;

    e.preventDefault();
    alvo.scrollIntoView({ behavior: "smooth" });
    window.history.replaceState(null, "", `${local}#${ancora}`);
    /* replaceState troca a âncora na barra de endereços sem avisar ninguém:
     * não dispara hashchange. Uma página que reage à âncora — a de
     * Transparência abre a categoria de documentos que a âncora nomeia —
     * ficaria parada, e o link só rolaria a tela. Como já estamos na mesma
     * página, ninguém mais vai avisar: avisamos aqui. */
    window.dispatchEvent(new Event("hashchange"));
  }

  return <Link href={href} onClick={aoClicar} {...resto} />;
}
