export class WordPressUnavailableError extends Error {
  constructor() {
    super("Artikel WordPress tidak dapat diakses. Silakan coba lagi.");
    this.name = "WordPressUnavailableError";
  }
}
