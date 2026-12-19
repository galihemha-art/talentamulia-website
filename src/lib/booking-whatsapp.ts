export function bookingWhatsAppUrl(serviceName: string) {
  return `https://wa.me/6282132990498?text=${encodeURIComponent(`Halo, saya ingin memesan ${serviceName}`)}`;
}