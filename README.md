# App Meteo

Applicazione React per cercare una città e vedere il meteo di oggi, le previsioni dei prossimi giorni e i prossimi voli in partenza e in arrivo nel suo aeroporto.

## Funzionalità

- **Ricerca città**: barra di ricerca nell'header (icona `CiSearch`). Si cerca premendo Invio.
- **Data odierna**: calendario nell'header con giorno, mese e data completa in italiano.
- **Ricerche recenti**: le ultime 5 città trovate sono salvate nel `localStorage` e mostrate come ricerche rapide. Cliccando un chip si ripete la ricerca, senza duplicati.
- **Meteo di oggi**, mostrato in 4 card:
  - Vento (km/h)
  - Probabilità di pioggia (%)
  - Temperatura attuale, massima e minima del giorno, con l'orario in cui vengono raggiunte
  - Umidità (%)
- **Dettagli sotto il nome della città**: orario in cui è stata fatta la ricerca e condizioni meteo attuali (es. "Parzialmente nuvoloso").
- **Prossimi giorni**: il pulsante "Prossimi giorni" nell'header sostituisce le card con le previsioni dei 6 giorni successivi. Si sceglie il giorno da una barra di selezione e si vedono vento massimo, probabilità di pioggia, temperatura massima/minima con orari e umidità media.
- **Sidebar voli**: a destra, le prossime 5 partenze e i prossimi 5 arrivi dell'aeroporto della città (compagnia, numero volo, orario, aeroporto di provenienza o destinazione ed eventuale ritardo). Nella vista "Prossimi giorni" mostra che la visualizzazione dei voli dei giorni futuri non è disponibile.
- **Pagina 404**: se la città cercata non esiste, si viene portati a una pagina di errore con il messaggio "La città cercata non esiste" e un link per tornare alla home. La pagina compare anche per qualsiasi indirizzo inesistente.

## Tecnologie

- [React](https://react.dev/) con [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/) (`react-router-dom`) per la pagina 404
- [React Icons](https://react-icons.github.io/react-icons/) per le icone
- CSS semplice, un file per componente

## API utilizzate

| Servizio | Uso | Chiave |
|---|---|---|
| [Open-Meteo](https://open-meteo.com/) (Geocoding + Forecast) | Ricerca della città e dati meteo | Non necessaria |
| [Aviationstack](https://aviationstack.com/) | Voli in partenza e in arrivo | Necessaria |

## Installazione

```bash
git clone https://github.com/davide98xx-source/Progetto--Settimana-10--.git
cd Progetto--Settimana-10--
npm install
```

## Struttura del progetto

```
src/
├── api/
│   ├── aeroporti.js        # elenco città → codice IATA dell'aeroporto
│   ├── meteo.js            # chiamate a Open-Meteo (ricerca città e previsioni)
│   └── voli.js             # chiamate ad Aviationstack (con cache di 10 minuti)
├── components/
│   ├── CardMeteo.jsx/.css          # card singola (icona, titolo, valore)
│   ├── Header.jsx/.css             # calendario, ricerca, recenti, pulsante "Prossimi giorni"
│   ├── PrevisioniGiorni.jsx/.css   # card dei prossimi giorni con selezione del giorno
│   └── SidebarVoli.jsx/.css        # partenze e arrivi
├── pages/
│   └── NotFound.jsx/.css   # pagina 404
├── utils/
│   └── mostra.js           # mostra "N/D" se un dato manca
├── App.jsx                 # stato principale, ricerca e routing
├── App.css
├── index.css
└── main.jsx
```

## Limiti noti

- **Voli, piano gratuito di Aviationstack**: 100 richieste al mese. Ogni nuova città ne usa 2 (partenze e arrivi), per questo i risultati restano in memoria per 10 minuti.
- **Solo voli di oggi**: il piano gratuito non include i voli dei giorni futuri. Per questo la vista "Prossimi giorni" non mostra i voli. I voli elencati sono quelli con stato "scheduled", ordinati per orario, e gli orari sono quelli locali dell'aeroporto.
- **Aeroporti**: l'API voli richiede il codice IATA e sul piano gratuito la ricerca per nome non è disponibile, quindi `src/api/aeroporti.js` contiene un elenco limitato di città. Per le altre la sidebar mostra "Nessun aeroporto trovato". Per aggiungerne una basta inserire una riga, ad esempio `bergamo: "BGY"`.
- **Orari di massima e minima**: sono quelli locali della città cercata. L'orario della ricerca è quello del dispositivo.
- **Previsioni**: coprono oggi e i 6 giorni successivi.

## Crediti

Dati meteo: [Open-Meteo.com](https://open-meteo.com/) (licenza CC BY 4.0, gratuito per uso non commerciale).
Dati sui voli: [Aviationstack](https://aviationstack.com/).