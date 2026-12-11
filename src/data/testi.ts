/** Testi dell'interfaccia che non appartengono a un solo componente. */
export const TESTI = {
  intro: "Prima volta qui? Scrivi una parola o scegli un esempio. Ti propongo 3 direzioni.",
  introDopo: "Scrivi una parola o un'emozione. Ti propongo 3 direzioni.",
  esempi: ["calma", "energia", "nostalgia", "lusso"],
  parolaVuota: "Scrivi una parola o scegli un esempio.",
  caricoCatalogo: "Carico il catalogo di foto…",
  catalogoNonCarica: "Non riesco a caricare il catalogo di foto. Controlla la connessione e riprova.",
  sceltaMancante: "Prima scegli una direzione.",
  avvisoLibera: (parola: string) =>
    `«${parola}» non è nel catalogo di foto: qui vedi illustrazioni disegnate dal codice. Colori e forme dipendono dalle lettere, non dal significato.`,
} as const
