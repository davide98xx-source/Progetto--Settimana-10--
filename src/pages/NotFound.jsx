import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <main className="contenuto not-found">
      <p className="not-found__codice">404</p>
      <h1 className="not-found__titolo">La città cercata non esiste</h1>
      <p>Controlla di aver scritto bene il nome e riprova.</p>
      <Link to="/" className="not-found__link">
        Torna alla home
      </Link>
    </main>
  );
}

export default NotFound;