/* Os dados de contato do Instituto, num lugar só.
 *
 * Antes isto estava escrito à mão no rodapé e na página de Contato, e as duas
 * cópias traziam um número de exemplo — (12) 99999-0000 — que ficou no ar como
 * se fosse o telefone de verdade. Com um lugar só, trocar o número é trocar
 * uma linha, e não há como uma página ficar para trás. */

/** O telefone como a pessoa lê. */
export const TELEFONE = "0800 125 0000";

/** O mesmo número como o celular disca: só dígitos, com o código do país. */
export const TELEFONE_LINK = "tel:+558001250000";

export const EMAIL = "ubatuba@institutoubatuba.org";

/* O WhatsApp em formato internacional e só com dígitos, que é o que o wa.me
 * exige: o código do país e o número, sem o zero inicial, sem espaço, traço
 * ou parêntese. Aqui é o próprio 0800 — 55 + 800 125 0000.
 *
 * Sim, um 0800 no WhatsApp: funciona, e foi testado no celular. Fica o
 * registro porque parece errado à primeira vista — a suposição comum é que
 * um 0800 não se registra no WhatsApp, já que a verificação costuma depender
 * de SMS ou chamada. Neste caso está registrado. Quem for mexer aqui não
 * precisa "consertar" o que não está quebrado.
 *
 * Para trocar, basta esta linha: um celular com DDD (55, DDD, número), e o
 * botão segue funcionando em todo o site. Deixar a string vazia faz todo o
 * WhatsApp do site desaparecer, sem quebrar nada. */
export const WHATSAPP = "558001250000";

/** A primeira mensagem já escrita, para a conversa não começar em branco. */
export const WHATSAPP_MENSAGEM =
  "Olá! Vim pelo site do Instituto Ubatuba e gostaria de mais informações.";

/** O link da conversa, ou null quando ainda não há número. */
export function linkWhatsapp(mensagem: string = WHATSAPP_MENSAGEM): string | null {
  const digitos = WHATSAPP.replace(/\D/g, "");
  if (!digitos) return null;
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
}
