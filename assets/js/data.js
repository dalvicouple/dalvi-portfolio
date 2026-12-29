/* Contenuti di /couple/.
   VIDEOS: un video per riga. yt = ID YouTube; p = paese; c = città; file = video in assets/clips (serve sempre); yt serve solo per il nome della copertina, dal sito non parte nessuna richiesta a YouTube;
           wide = video orizzontale: resta sempre in 16:9, mai ritagliato, con copertina assets/covers/<yt>-wide.jpg. Per gli altri la copertina è assets/covers/<yt>.jpg: quella di YouTube, o quella indicata nell'Excel.
   STOPS:  le tappe, in ordine di volo. show = i video da mostrare all'arrivo (massimo due). slug = indirizzo della pagina del luogo.
   view.dx = su schermi larghi il globo si sposta di tot gradi, per lasciare spazio ai video accanto al segnaposto.
   Per aggiungere un video basta una riga in VIDEOS: conteggi, pagina del luogo e pulsanti si aggiornano da soli. */
const EMAIL = "collab.dalvicouple@outlook.com";
/* Profili nel piè di pagina: nome, indirizzo, disegno del logo (Simple Icons, CC0). */
const SOCIALS = [
  ["Instagram", "https://www.instagram.com/dalvi.couple/", "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"],
  ["TikTok", "https://www.tiktok.com/@virsilaite", "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"]
];
const HOME = { en: "Milan", it: "Milano", code: "MXP", lat: 45.46, lon: 9.19 };
const VIDEOS = [
  { yt: "_rJZu27ecjs", p: "mu", file: "resort", en: "A day at the resort", it: "Una giornata al resort" },
  { yt: "3bbmCQdo1QU", p: "mu", file: "stretching", en: "Stretching and breakfast", it: "Stretching e colazione" },
  { yt: "AEDe_a75HpI", p: "mu", file: "mauritius", en: "Islandmaxxing", it: "Modalità isola" },
  { yt: "c7LAwSjGZhE", p: "mu", file: "mauritius2", en: "From the airport to the beach", it: "Dall'aeroporto alla spiaggia" },
  { yt: "IIJA5dxWV6E", p: "mu", file: "beachrot", en: "Why bed rot when you can beach rot", it: "Perché poltrire a letto se c'è la spiaggia" },
  { yt: "uky1aUJ8JFU", p: "mu", file: "island", en: "Me, you and a tropical island", it: "Io, te e un'isola tropicale" },
  { yt: "ORuUcYI5tJQ", p: "mu", file: "mauritius3", wide: true, en: "This is Africa", it: "Questa è l'Africa" },
  { yt: "B7VczTYrVgQ", p: "mu", file: "vacation", en: "I'm a vacation person", it: "Sono una persona da vacanza" },
  { yt: "jNUDSviuW6w", p: "mu", file: "roomkey", en: "Who's got the room key?", it: "Chi ha la chiave della camera?" },
  { yt: "8dFpSy7TLf0", p: "gr", file: "greece", wide: true, en: "Athens from morning to night", it: "Atene dalla mattina alla sera" },
  { yt: "IvKkQX0PFmg", p: "gr", file: "airport", en: "Airport coffee, window seat", it: "Caffè in aeroporto, posto finestrino" },
  { yt: "-I5vEig9Q7o", p: "cz", file: "prague", wide: true, en: "Castle, market, photo booth", it: "Castello, mercato e fototessere" },
  { yt: "YocLyeJ1AKE", p: "be", file: "brussels", en: "Taking off for Brussels", it: "Si decolla per Bruxelles" },
  { yt: "kM4GC7qEuHk", p: "it", c: "fi", file: "florence", en: "Photo booth and dome", it: "Fototessere e cupola" },
  { yt: "bZxTIyrn6NE", p: "it", c: "fi", file: "florence2", en: "Gelato and David", it: "Gelato e il David" },
  { yt: "-5aWHRWngTo", p: "it", c: "sa", file: "sardinia", en: "Spend a day with us", it: "Passa una giornata con noi" },
  { yt: "OxvRwuDodKU", p: "it", c: "cv", file: "cervinia", en: "The Matterhorn in the sun", it: "Il Cervino al sole" },
  { yt: "2P6OjRcm_bk", p: "it", c: "pa", file: "palermo", en: "On two wheels", it: "Su due ruote" },
  { yt: "ml6p9PT758Y", p: "it", c: "sp", file: "spa", en: "At the spa", it: "Alle terme" },
  { yt: "vWAdorZqRO8", p: "food", file: "kaiseki", en: "Kaiseki", it: "Kaiseki" },
  { yt: "qGalPTxZoXk", p: "food", file: "lin", en: "Lin", it: "Lin" },
  { yt: "7I7qr7TXiOM", p: "food", file: "dinner", en: "Food Trend", it: "Food Trend" },
  { yt: "PsOb1Oirlqs", p: "exp", file: "lottery", en: "If we won the lottery", it: "Se vincessimo alla lotteria" }
];
/* Le due file di tre video (js/rows.js): nome in grassetto, tag = etichetta sul video. Senza nome resta solo il video. */
const ROWS = {
  food: [
    { yt: "vWAdorZqRO8", en: "Kaiseki", it: "Kaiseki" },
    { yt: "qGalPTxZoXk", en: "Lin", it: "Lin" },
    { yt: "7I7qr7TXiOM", en: "Food Trend", it: "Food Trend", tag: "Trend" }
  ],
  exp: [{ yt: "ml6p9PT758Y" }, { yt: "OxvRwuDodKU" }, { yt: "PsOb1Oirlqs" }] // solo video, senza testo sotto
};
/* Domande frequenti: [domanda, risposta]. */
const FAQ = {
  en: [
    ["How does a collaboration start?", "You send us a brief. We put videos, dates, uses and fee in a written agreement, then we start filming."],
    ["How long does it take?", "We deliver within 7 days, counted from the final brief and from when we have everything we need to film."],
    ["Which formats do you deliver?", "Vertical, horizontal, square or 4:5, in high quality and without watermarks. We choose number and length together."],
    ["Can we ask for changes?", "Yes, within 30 days of delivery. We agree at the start how many rounds are included. Any extra round is quoted separately."],
    ["Can we use the videos in our ads?", "Yes, if the agreement includes it. We set the period together, and you can extend it later."]
  ],
  it: [
    ["Come inizia una collaborazione?", "Ci mandi un brief. Mettiamo per iscritto video, date, utilizzi e compenso, poi iniziamo a girare."],
    ["Quanto tempo serve?", "Consegniamo entro 7 giorni, contati dal brief definitivo e da quando abbiamo tutto il necessario per girare."],
    ["In quali formati consegnate?", "Verticale, orizzontale, quadrato o 4:5, in alta qualità e senza watermark. Numero e durata li scegliamo insieme."],
    ["Si possono chiedere modifiche?", "Sì, entro 30 giorni dalla consegna. All'inizio concordiamo quante revisioni sono incluse. Quelle in più hanno un preventivo a parte."],
    ["Posso usare i video nelle mie pubblicità?", "Sì, se è previsto dall'accordo. Decidiamo insieme per quanto tempo, e poi puoi prolungare."]
  ]
};
const STOPS = [
  { k: "mu", slug: "mauritius", code: "MRU", en: "Mauritius", it: "Mauritius", lat: -20.25, lon: 57.55, d: 2.9, left: true, show: ["_rJZu27ecjs", "3bbmCQdo1QU"], tone: "dark",
    note: { en: "on island time", it: "a ritmo d'isola" } },
  { k: "gr", slug: "greece", code: "ATH", en: "Greece", it: "Grecia", lat: 38.4, lon: 23.3, d: 2.65, left: true, view: { dx: 9.4 }, show: ["8dFpSy7TLf0", "IvKkQX0PFmg"], tone: "light",
    note: { en: "up at the Acropolis", it: "su, all'Acropoli" } },
  { k: "cz", slug: "czechia", code: "PRG", en: "Czechia", it: "Cechia", lat: 50.08, lon: 14.44, d: 2.65, show: ["-I5vEig9Q7o"], tone: "dark",
    note: { en: "wandering around Prague", it: "a spasso per Praga" } },
  { k: "be", slug: "belgium", code: "BRU", en: "Belgium", it: "Belgio", lat: 50.85, lon: 4.35, d: 2.65, left: true, show: ["YocLyeJ1AKE"], tone: "light",
    note: { en: "waffles first", it: "prima i waffle" } },
  { k: "it", slug: "italy", code: "FLR", en: "Italy", it: "Italia", lat: 43.77, lon: 11.25, d: 2.12, view: { lat: 42.3, lon: 11.2, dx: 8.6 }, show: ["kM4GC7qEuHk", "bZxTIyrn6NE"], tone: "dark",
    note: { en: "home sweet home", it: "casa dolce casa" } }
];
const CITIES = [
  { k: "fi", p: "it", en: "Florence", it: "Firenze", lat: 43.77, lon: 11.25 },
  { k: "sa", p: "it", en: "Sardinia", it: "Sardegna", lat: 40.05, lon: 9.05, left: true },
  { k: "pa", p: "it", en: "Palermo", it: "Palermo", lat: 38.12, lon: 13.36 },
  { k: "cv", p: "it", en: "Cervinia", it: "Cervinia", lat: 45.93, lon: 7.63, left: true },
  { k: "sp", p: "it", en: "San Pellegrino Terme", it: "San Pellegrino Terme", lat: 45.84, lon: 9.67 }
];
/* Modalità semplice, sezione Viaggi: tutti i video del volo, un luogo alla volta così le prime file sono varie. La griglia la fa SITE.mosaic (js/site.js). */
const TRAVEL = (() => { const left = STOPS.map((s) => VIDEOS.filter((v) => v.p === s.k)), out = []; while (left.some((l) => l.length)) left.forEach((l) => l.length && out.push(l.shift())); return out; })();
/* Secondi in cui la hostess, nell'annuncio di decollo, dice: "allacciate…" (inizio, fine) e "siamo pronti…" (inizio, fine). */
const HELLO = { en: 1.2, it: 1.35 }; // quando la voce dice "welcome on board"
const CUES = { en: [2.59, 4.2, 4.65, 6.28], it: [2.79, 4.54, 4.99, 6.64] };
const TEXT = {
  en: {
    title: "Davide & Alvita | Travel content by a couple",
    desc: "Fly with Davide and Alvita through Mauritius, Greece, Czechia, Belgium and Italy, and watch the travel content they filmed there.",
    skip: "Skip to content", nWorld: "The flight", nTravel: "Travel", tT: "Travel,", tH: "as a couple", tP: "Beaches, cities and airports in five countries. This is what we bring home from a trip.", nFood: "Food", nUs: "The crew", nContact: "Contact",
    tag: "where to sleep, eat and go next",
    lead: "We are Davide & Alvita, a couple based in Italy. We film travel content for hotels, restaurants and destinations.",
    aCover: "Davide and Alvita close together on a trip", write: "WRITE TO US",
    pPass: "Boarding pass", pWho: "Passengers", pFrom: "From", pTo: "To", pToV: "EVERYWHERE", pSeat: "Seat", pSeatV: "Window", tear: "BOARD NOW",
    startT: "Fasten your", startH: "seat belt", startB: "TAKE OFF",
    hello: ["Ladies and gentlemen", "Welcome on board"],
    endT: "Where are we going", endH: "next?", endP: "Tell us about your place and we will put it on the map.",
    fwd: "Next stop", bwd: "Flying back", all: "SEE ALL VIDEOS", play: "Play", pause: "Pause", skipFly: "Skip the flight", list: "Places on the map", lang: "Language",
    back: "Back", next: "NEXT STOP",
    fT: "Food,", fH: "out to dinner", fP: "The camera eats first. We come right after.", fB: "GET A QUOTE", fSnd: "Sound", simple: "Simple mode", simpleS: "Simple", simpleX: "no music, no animations", full: "Full mode", fullS: "Full", fullX: "with music and animations", legalUp: "Last updated:", legalBack: "Back", legal: "Legal information", lPriv: "Privacy & Cookie", lTerms: "Terms", lRef: "Refund", lAi: "Use of AI", vat: "VAT",
    xT: "Experiences,", xH: "first hand", xP: "A spa day, a mountain, a beach at sunset. We try it all, and you get videos ready for your own channels and ads.", xB: "GET A QUOTE",
    qT: "Before you", qH: "write to us", top: "Back to the top", fMenu: "On this page", fFind: "Find us", nExp: "Experiences", nFaq: "FAQ",
    usH: "your crew", usP: "We travel, eat and film together. What you see in the video is what happened on the trip.",
    usA: "We're currently living in Italy, and who knows where next.",
    usD: "Davide is a management engineer, usually found in the kitchen, on a football pitch or on a snowboard.",
    usB: "Alvita is the tireless videomaker who puts up with all of it. She loves baking cookies and cakes, and anything sweet wins her heart.",
    cA: "Put your place", cB: "on our map", cP: "The next flight could be to your hotel, your restaurant or your town. Tell us where you are and what you want to show. We reply within 24 hours.",
    aSmile: "Davide holding Alvita by the sea, both smiling", aDance: "Davide and Alvita dancing on the beach", aSand: "Davide and Alvita sitting on the sand", aPlay: "Davide and Alvita joking on the shore", aBeach: "Davide and Alvita on the beach at dusk", aBack: "Davide and Alvita from behind, looking at the sea"
  },
  it: {
    title: "Davide & Alvita | Contenuti di viaggio in coppia",
    desc: "Vola con Davide e Alvita tra Mauritius, Grecia, Cechia, Belgio e Italia e guarda i contenuti che hanno girato in viaggio.",
    skip: "Vai al contenuto", nWorld: "Il volo", nTravel: "Viaggi", tT: "Viaggi,", tH: "in coppia", tP: "Spiagge, città e aeroporti in cinque Paesi. È quello che riportiamo a casa da un viaggio.", nFood: "Cucina", nUs: "L'equipaggio", nContact: "Contatti",
    tag: "dove dormire, mangiare e andare",
    lead: "Siamo Davide & Alvita, una coppia che vive in Italia. Giriamo contenuti di viaggio per hotel, ristoranti e destinazioni.",
    aCover: "Davide e Alvita vicini durante un viaggio", write: "SCRIVICI",
    pPass: "Carta d'imbarco", pWho: "Passeggeri", pFrom: "Da", pTo: "A", pToV: "OVUNQUE", pSeat: "Posto", pSeatV: "Finestrino", tear: "SALI A BORDO",
    startT: "Allaccia le", startH: "cinture", startB: "DECOLLA",
    hello: ["Signore e signori", "Benvenuti a bordo"],
    endT: "Dove andiamo", endH: "adesso?", endP: "Raccontaci il tuo posto e lo mettiamo sulla mappa.",
    fwd: "Prossima tappa", bwd: "Si torna indietro", all: "GUARDA TUTTI I VIDEO", play: "Riproduci", pause: "Metti in pausa", skipFly: "Salta il volo", list: "Luoghi sulla mappa", lang: "Lingua",
    back: "Indietro", next: "PROSSIMA TAPPA",
    fT: "Cucina,", fH: "a cena fuori", fP: "La videocamera mangia per prima. Noi subito dopo.", fB: "CHIEDI UN PREVENTIVO", fSnd: "Audio", simple: "Modalità semplice", simpleS: "Semplice", simpleX: "senza musica e animazioni", full: "Modalità completa", fullS: "Completa", fullX: "con musica e animazioni", legalUp: "Ultimo aggiornamento:", legalBack: "Indietro", legal: "Informazioni legali", lPriv: "Privacy & Cookie", lTerms: "Termini", lRef: "Rimborsi", lAi: "Uso dell'IA", vat: "P.IVA",
    xT: "Esperienze,", xH: "vissute da noi", xP: "Una giornata alle terme, una montagna, una spiaggia al tramonto. Noi proviamo tutto, tu ricevi video pronti per i tuoi profili e le tue pubblicità.", xB: "CHIEDI UN PREVENTIVO",
    qT: "Prima di", qH: "scriverci", top: "Torna su", fMenu: "In questa pagina", fFind: "Ci trovi qui", nExp: "Esperienze", nFaq: "Domande",
    usH: "il tuo equipaggio", usP: "Viaggiamo, mangiamo e giriamo insieme. Quello che vedi nel video è successo davvero in viaggio.",
    usA: "Per ora viviamo in Italia, in futuro chissà.",
    usD: "Davide è un ingegnere gestionale: lo trovi ai fornelli, sul campo da calcio o su una tavola da snowboard.",
    usB: "Alvita è la videomaker instancabile che lo supporta e lo sopporta. Ama sfornare biscotti e torte, e qualsiasi dolce le conquista il cuore.",
    cA: "Metti il tuo posto", cB: "sulla nostra mappa", cP: "Il prossimo volo può essere per il tuo hotel, il tuo ristorante o la tua città. Dicci dove sei e cosa vuoi mostrare. Rispondiamo entro 24 ore.",
    aSmile: "Davide abbraccia Alvita davanti al mare, sorridono", aDance: "Davide e Alvita ballano sulla spiaggia", aSand: "Davide e Alvita seduti sulla sabbia", aPlay: "Davide e Alvita scherzano sulla riva", aBeach: "Davide e Alvita sulla spiaggia al tramonto", aBack: "Davide e Alvita di spalle, guardano il mare"
  }
};
