// mostra "N/D" se l'API non fornisce il dato
export function mostra(valore, unita) {
  return valore == null ? "N/D" : `${valore}${unita}`;
}