import "./CardMeteo.css";

function CardMeteo({ icona, titolo, valore, children }) {
  return (
    <article className="card-meteo">
      <span className="card-meteo__icona" aria-hidden="true">
        {icona}
      </span>
      <div className="card-meteo__testo">
        <p>{titolo}</p>
        <p>{valore}</p>
        {children}
      </div>
    </article>
  );
}

export default CardMeteo;
