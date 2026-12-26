export interface DomandaQuiz {
  domanda: string
  risposte: string[]
  /** indice della risposta giusta */
  giusta: number
  spiegazione: string
}

/** 4 serie da 3 domande (colore, coerenza, gerarchia): cambia ogni giorno. A che punto si è resta nella sessione. */
export const SERIE_QUIZ: DomandaQuiz[][] = [[
  {domanda:"Hai cinque colori molto accesi. Come crei una gerarchia?",
   risposte:["Li uso in parti uguali","Uno dominante, gli altri accenti","Ne aggiungo un sesto"],giusta:1,
   spiegazione:"Un colore dominante guida l'occhio; gli accenti funzionano perché sono pochi."},
  {domanda:"La palette è calda e morbida, ma un'immagine è fredda e lucida. Cosa fai?",
   risposte:["La tengo per varietà","Aggiungo altre immagini fredde","La cambio o la porto sugli stessi toni"],giusta:2,
   spiegazione:"Un elemento fuori tono diventa protagonista senza volerlo."},
  {domanda:"Devi scrivere un testo piccolo sopra un colore. Cosa controlli per primo?",
   risposte:["Il contrasto tra testo e sfondo","Che il colore sia di moda","Che il testo sia maiuscolo"],giusta:0,
   spiegazione:"Per il testo normale serve almeno 4,5:1, altrimenti molte persone non lo leggono."}
],[
  {domanda:"Un'informazione deve arrivare anche a chi non distingue bene i colori. Cosa aggiungi al colore?",
   risposte:["Una seconda tinta simile","Un'etichetta, un'icona o una forma","Più saturazione"],giusta:1,
   spiegazione:"Il colore da solo non basta: serve un secondo segnale."},
  {domanda:"Le tue cinque immagini hanno soggetti diversi. Cosa le può tenere insieme?",
   risposte:["Una luce e una gamma di colori simili","Cornici tutte diverse","Un font diverso per ognuna"],giusta:0,
   spiegazione:"Soggetti diversi stanno insieme quando condividono luce, colori o inquadratura."},
  {domanda:"Vuoi che chi guarda la moodboard parta da un'immagine precisa. Cosa fai?",
   risposte:["Le faccio tutte uguali","Metto una scritta su ognuna","La faccio più grande delle altre"],giusta:2,
   spiegazione:"La dimensione è un segnale immediato: l'occhio va prima su ciò che è più grande."}
],[
  {domanda:"Un pulsante deve spiccare in una pagina tutta dai toni freddi. Quale colore provi?",
   risposte:["Un accento caldo, con contrasto sufficiente","Un azzurro molto vicino al fondo","Un grigio chiaro"],giusta:0,
   spiegazione:"La differenza di temperatura lo stacca; il contrasto va comunque misurato."},
  {domanda:"Un'immagine ti piace molto, ma non c'entra con la parola di partenza. Cosa fai?",
   risposte:["La metto in grande","La tolgo dalla moodboard","Aggiungo altre immagini fuori tema"],giusta:1,
   spiegazione:"Una moodboard racconta una direzione: ciò che non la sostiene la confonde."},
  {domanda:"Titolo e testo hanno la stessa dimensione e lo stesso peso. Come li distingui?",
   risposte:["Li allineo a destra","Uso lo stesso colore per entrambi","Cambio dimensione o peso del titolo"],giusta:2,
   spiegazione:"Un salto chiaro di dimensione o peso dice cosa leggere per primo."}
],[
  {domanda:"Presenti una palette a un cliente. Cosa aiuta a usarla bene?",
   risposte:["Solo i cinque campioni","Il ruolo di ogni colore: fondo, testo, accento","Un nome di fantasia per ogni colore"],giusta:1,
   spiegazione:"Indicare il ruolo evita che un accento diventi il fondo o che il testo non si legga."},
  {domanda:"La moodboard deve parlare di calma. Quale scelta è coerente?",
   risposte:["Contrasti morbidi e composizioni con spazio","Diagonali fitte e colori accesi","Molte scritte sovrapposte"],giusta:0,
   spiegazione:"Spazio e contrasti morbidi sostengono l'idea; l'agitazione visiva la contraddice."},
  {domanda:"Tutto nella pagina è in grassetto e a colori. Cosa succede?",
   risposte:["Si legge tutto prima","La gerarchia diventa più chiara","Niente risalta davvero"],giusta:2,
   spiegazione:"L'enfasi funziona per differenza: se tutto è forte, l'occhio non sa dove andare."}
]]
