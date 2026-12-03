/** Link do WhatsApp (só dígitos, com o 55 do Brasil); sem celular, null. */
export function linkDoWhatsapp(
  celular: string | null | undefined,
): string | null {
  const digitos = (celular ?? '').replace(/\D/g, '')
  return digitos ? `https://wa.me/55${digitos}` : null
}
