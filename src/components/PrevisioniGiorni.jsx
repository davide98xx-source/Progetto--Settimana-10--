import { useState } from "react";
import { FaWind, FaTemperatureHigh } from "react-icons/fa";
import { PiCloudRainFill } from "react-icons/pi";
import { RiWaterPercentFill } from "react-icons/ri";
import CardMeteo from "./CardMeteo";
import { mostra } from "../utils/mostra";
import "./PrevisioniGiorni.css";

// le ore a mezzogiorno evitano slittamenti di data dovuti al fuso orario
function formattaData(data, opzioni) {
  return new Date(`${data}T12:00:00`).toLocaleDateString("it-IT", opzioni);
}

function PrevisioniGiorni({ giorni }) {
  const [selezionato, setSelezionato] = useState(0);
  const giorno = giorni[selezionato];

  if (!giorno) {
    return <p className="messaggio">Previsioni dei prossimi giorni non disponibili.</p>;
  }

  return (
    <section>
      <div className="giorni-tab">
        {giorni.map((g, i) => (
          <button
            key={g.data}
            type="button"
            className={`giorno-tab${i === selezionato ? " giorno-tab--attivo" : ""}`}
            aria-pressed={i === selezionato}
            onClick={() => setSelezionato(i)}
          >
            <span className="giorno-tab__nome">
              {formattaData(g.data, { weekday: "short" })}
            </span>
            <span className="giorno-tab__numero">
              {formattaData(g.data, { day: "numeric" })}
            </span>
          </button>
        ))}
      </div>

      <p className="giorno-data">
        {formattaData(giorno.data, { weekday: "long", day: "numeric", month: "long" })}
      </p>
      <p className="condizione">{giorno.condizione}</p>

      <div className="griglia-meteo">
        <CardMeteo
          icona={<FaWind />}
          titolo="Vento massimo"
          valore={mostra(giorno.ventoMax, " km/h")}
        />
        <CardMeteo
          icona={<PiCloudRainFill />}
          titolo="Probabilità di Pioggia"
          valore={mostra(giorno.probPioggia, "%")}
        />
        <CardMeteo
          icona={<FaTemperatureHigh />}
          titolo="Temperatura"
          valore={`Max: ${mostra(giorno.tempMax, "°C")} alle ${giorno.orarioMax}`}
        >
          <p>
            Min: {mostra(giorno.tempMin, "°C")} alle {giorno.orarioMin}
          </p>
        </CardMeteo>
        <CardMeteo
          icona={<RiWaterPercentFill />}
          titolo="Umidità media"
          valore={mostra(giorno.umiditaMedia, "%")}
        />
      </div>
    </section>
  );
}

export default PrevisioniGiorni;