import { useState, useRef } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { FaWind, FaTemperatureHigh } from "react-icons/fa";
import { PiCloudRainFill } from "react-icons/pi";
import { RiWaterPercentFill } from "react-icons/ri";
import Header from "./components/Header";
import CardMeteo from "./components/CardMeteo";
import NotFound from "./pages/NotFound";
import { cercaMeteo, CittaNonTrovataError } from "./api/meteo";
import "./App.css";

const STORAGE_KEY = "ultimeCitta";
const MAX_CITTA = 5;

function caricaCitta() {
  try {
    const salvate = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(salvate) ? salvate.slice(0, MAX_CITTA) : [];
  } catch {
    // localStorage non disponibile o JSON non valido: si riparte da zero
    return [];
  }
}

// mostra "N/D" se l'API non fornisce il dato
function mostra(valore, unita) {
  return valore == null ? "N/D" : `${valore}${unita}`;
}

function App() {
  const navigate = useNavigate();
  const [meteo, setMeteo] = useState(null);
  const [caricamento, setCaricamento] = useState(false);
  const [errore, setErrore] = useState("");
  const [ultimeCitta, setUltimeCitta] = useState(caricaCitta);
  const ultimaRichiesta = useRef(0);

  const handleSearch = async (nome) => {
    const idRichiesta = ++ultimaRichiesta.current;
    setCaricamento(true);
    setErrore("");

    try {
      const dati = await cercaMeteo(nome);
      // ignora risposte vecchie se nel frattempo è partita un'altra ricerca
      if (idRichiesta !== ultimaRichiesta.current) return;

      setMeteo(dati);
      navigate("/");

      // la città trovata va in testa, senza duplicati, massimo 5
      const aggiornate = [
        dati.citta,
        ...ultimeCitta.filter((c) => c.toLowerCase() !== dati.citta.toLowerCase()),
      ].slice(0, MAX_CITTA);
      setUltimeCitta(aggiornate);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(aggiornate));
      } catch {
        // se il salvataggio fallisce l'app continua a funzionare
      }
    } catch (err) {
      if (idRichiesta !== ultimaRichiesta.current) return;

      if (err instanceof CittaNonTrovataError) {
        navigate("/404");
      } else {
        // altri errori (es. connessione): messaggio nella home
        setErrore(err.message);
        navigate("/");
      }
    } finally {
      if (idRichiesta === ultimaRichiesta.current) setCaricamento(false);
    }
  };

  const home = (
    <main className="contenuto">
      {caricamento && <p className="messaggio">Caricamento…</p>}
      {errore && <p className="messaggio messaggio--errore">{errore}</p>}
      {!meteo && !caricamento && !errore && (
        <p className="messaggio">Cerca una città per vedere il meteo.</p>
      )}

      {meteo && (
        <>
          <h1 className="titolo-citta">
            {meteo.citta}
            {meteo.paese ? `, ${meteo.paese}` : ""}
          </h1>
          <p className="ora-ricerca">Ricerca alle {meteo.oraRicerca}</p>
          <p className="condizione">{meteo.condizione}</p>
          <div className="griglia-meteo">
            <CardMeteo
              icona={<FaWind />}
              titolo="Vento"
              valore={mostra(meteo.vento, " km/h")}
            />
            <CardMeteo
              icona={<PiCloudRainFill />}
              titolo="Probabilità di Pioggia"
              valore={mostra(meteo.probPioggia, "%")}
            />
            <CardMeteo
              icona={<FaTemperatureHigh />}
              titolo="Temperatura"
              valore={mostra(meteo.temperatura, "°C")}
            >
              <p>
                Max: {mostra(meteo.tempMax, "°C")} alle {meteo.orarioMax}
              </p>
              <p>
                Min: {mostra(meteo.tempMin, "°C")} alle {meteo.orarioMin}
              </p>
            </CardMeteo>
            <CardMeteo
              icona={<RiWaterPercentFill />}
              titolo="Umidità"
              valore={mostra(meteo.umidita, "%")}
            />
          </div>
        </>
      )}
    </main>
  );

  return (
    <>
      <Header ultimeCitta={ultimeCitta} onSearch={handleSearch} />
      <Routes>
        <Route path="/" element={home} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;