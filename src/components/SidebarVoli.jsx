import { useEffect, useState } from "react";
import { FaPlaneDeparture, FaPlaneArrival } from "react-icons/fa";
import { cercaVoli } from "../api/voli";
import "./SidebarVoli.css";

function ListaVoli({ titolo, icona, prefisso, voli }) {
  return (
    <section className="voli-sezione">
      <h3 className="voli-sezione__titolo">
        {icona}
        {titolo}
      </h3>

      {voli.length === 0 ? (
        <p className="voli-vuoto">Nessun volo programmato al momento.</p>
      ) : (
        <ul className="voli-lista">
          {voli.map((volo, i) => (
            <li key={`${volo.id}-${i}`} className="volo">
              <span className="volo__orario">
                {volo.orario}
                <small>{volo.data}</small>
              </span>
              <div className="volo__dettagli">
                <span className="volo__numero">
                  {volo.numero} · {volo.compagnia}
                </span>
                <span className="volo__rotta">
                  {prefisso} {volo.altroAeroporto}
                </span>
                {volo.ritardo > 0 && (
                  <span className="volo__ritardo">Ritardo +{volo.ritardo} min</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SidebarVoli({ citta }) {
  const [stato, setStato] = useState({ caricamento: true, voli: null, errore: "" });

  useEffect(() => {
    let annullato = false;

    cercaVoli(citta)
      .then((voli) => {
        if (!annullato) setStato({ caricamento: false, voli, errore: "" });
      })
      .catch((err) => {
        if (!annullato) setStato({ caricamento: false, voli: null, errore: err.message });
      });

    return () => {
      annullato = true;
    };
  }, [citta]);

  const { caricamento, voli, errore } = stato;

  return (
    <aside className="sidebar-voli" aria-label={`Voli a ${citta}`}>
      <h2 className="sidebar-voli__titolo">Voli a {citta}</h2>

      {caricamento && <p className="messaggio">Caricamento voli…</p>}
      {errore && <p className="messaggio messaggio--errore">{errore}</p>}
      {!caricamento && !errore && !voli && (
        <p className="voli-vuoto">Nessun aeroporto trovato per {citta}.</p>
      )}

      {voli && (
        <>
          <ListaVoli
            titolo="Prossime partenze"
            icona={<FaPlaneDeparture />}
            prefisso="Per"
            voli={voli.partenze}
          />
          <ListaVoli
            titolo="Prossimi arrivi"
            icona={<FaPlaneArrival />}
            prefisso="Da"
            voli={voli.arrivi}
          />
        </>
      )}
    </aside>
  );
}

export default SidebarVoli;