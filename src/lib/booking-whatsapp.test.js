import { expect, test } from "bun:test";
import { bookingWhatsAppUrl } from "./booking-whatsapp";

test("booking WhatsApp uses owner number and the exact service message", () => {
  const name = "Tes IQ, Minat Bakat & Kepribadian SMP–SMA";
  const url = new URL(bookingWhatsAppUrl(name));
  expect(url.origin + url.pathname).toBe("https://wa.me/6282132990498");
  expect(url.searchParams.get("text")).toBe(`Halo, saya ingin memesan ${name}`);
});