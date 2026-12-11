import { useState } from "react";
import { CiSearch } from "react-icons/ci";
import "./Header.css";

function Header({ ultimeCitta, onSearch, prossimiGiorni, onToggleGiorni }) {
  const [query, setQuery] = useState("");

  const oggi = new Date();
  const mese = oggi
    .toLocaleDateString("it-IT", { month: "short" })
    .replace(".", "");
  const giorno = oggi.getDate();
  const giornoSettimana = oggi.toLocaleDateString("it-IT", { weekday: "long" });
  const dataCompleta = oggi.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const nome = query.trim();
    if (!nome) return;
    onSearch(nome);
    setQuery("");
  };

  return (
    <header className="header">
      <div className="header__date">
        <div className="calendario" aria-hidden="true">
          <span className="calendario__mese">{mese}</span>
          <span className="calendario__giorno">{giorno}</span>
        </div>
        <div className="header__date-testo">
          <span className="header__giorno-settimana">{giornoSettimana}</span>
          <span className="header__data-completa">{dataCompleta}</span>
        </div>
      </div>

      <form className="ricerca" onSubmit={handleSubmit} role="search">
        <CiSearch className="ricerca__icona" aria-hidden="true" />
        <input
          className="ricerca__input"
          type="search"
          placeholder="Cerca una città"
          aria-label="Cerca una città"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      {ultimeCitta.length > 0 && (
        <nav className="recenti" aria-label="Ultime città cercate">
          <span className="recenti__titolo">Recenti</span>
          <ul className="recenti__lista">
            {ultimeCitta.map((citta) => (
              <li key={citta}>
                <button
                  type="button"
                  className="recenti__chip"
                  onClick={() => onSearch(citta)}
                >
                  {citta}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
            <h3 className="giorni-titolo">
        <button
          type="button"
          className={`giorni-toggle${prossimiGiorni ? " giorni-toggle--attivo" : ""}`}
          aria-pressed={prossimiGiorni}
          onClick={onToggleGiorni}
        >
          Prossimi giorni
        </button>
      </h3>
    </header>
  );
}

export default Header;
