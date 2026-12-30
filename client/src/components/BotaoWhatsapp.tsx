import { linkWhatsapp } from "@/lib/contato";

/* O botão flutuante do WhatsApp.
 *
 * Some sozinho enquanto não houver número cadastrado em lib/contato.ts, para
 * que o site nunca mande ninguém a uma conversa que não existe. */

function IconeWhatsapp({ className }: { className?: string }) {
  /* Desenhado aqui em vez de vir de uma biblioteca de ícones: a marca do
     WhatsApp tem forma própria, e um ícone genérico de balão não é
     reconhecido como "é o WhatsApp" à primeira vista. */
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.69.25-1.29.18-1.41-.07-.12-.27-.2-.57-.35z" />
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.17 8.17 0 0 1-1.26-4.36c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.23 8.23z" />
    </svg>
  );
}

/** O botão fixo no canto da tela, presente em todas as páginas. */
export function BotaoWhatsapp() {
  const link = linkWhatsapp();
  if (!link) return null;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar com o Instituto no WhatsApp"
      /* bottom-6 em vez de bottom-4: sobe acima da barra do navegador do
         celular, que come os últimos pixels da tela. */
      className="fixed bottom-6 right-5 z-50 flex items-center gap-2 rounded-full
                 bg-[#25D366] pl-3 pr-4 py-3 text-white shadow-lg shadow-black/25
                 transition-transform hover:scale-105 focus-visible:outline-none
                 focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
    >
      <IconeWhatsapp className="w-7 h-7 shrink-0" />
      {/* O rótulo some no celular, onde o ícone já basta e o espaço é curto. */}
      <span className="hidden sm:inline text-sm font-semibold">WhatsApp</span>
    </a>
  );
}

/** A versão em linha, para dentro de um cartão ou de uma lista de contatos. */
export function LinkWhatsapp({
  className = "",
  rotulo = "Falar no WhatsApp",
  mensagem,
}: {
  className?: string;
  rotulo?: string;
  mensagem?: string;
}) {
  const link = linkWhatsapp(mensagem);
  if (!link) return null;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5
                  text-sm font-semibold text-white transition-colors hover:bg-[#1da851]
                  focus-visible:outline-none focus-visible:ring-4
                  focus-visible:ring-[#25D366]/40 ${className}`}
    >
      <IconeWhatsapp className="w-5 h-5 shrink-0" />
      {rotulo}
    </a>
  );
}
