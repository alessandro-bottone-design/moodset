/** Testi dell'interfaccia che non appartengono a un solo componente. */
export const TESTI = {
  intro: "Scrivi una parola o scegli un esempio. Ti propongo 3 direzioni.",
  introDopo: "Scrivi una parola o un'emozione. Ti propongo 3 direzioni.",
  esempi: ["calma", "energia", "nostalgia", "lusso"],
  parolaVuota: "Scrivi una parola o scegli un esempio.",
  caricoCatalogo: "Carico il catalogo di foto…",
  catalogoNonCarica: "Il catalogo di foto non si carica. Controlla la connessione e riprova.",
  sceltaMancante: "Prima scegli una direzione.",
  avvisoLibera: (parola: string) =>
    `«${parola}» non è nel catalogo di foto: questi disegni nascono dalle lettere, non dal significato.`,
} as const
