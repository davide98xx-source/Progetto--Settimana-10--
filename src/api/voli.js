import { trovaCodiceAeroporto } from "./aeroporti";

const VOLI_URL = "https://api.aviationstack.com/v1/flights";
const API_KEY = import.meta.env.VITE_AVIATIONSTACK_KEY;
const DURATA_CACHE = 10 * 60 * 1000; // 10 minuti
const MAX_VOLI = 5;

// IATA -> { istante, promessa }: evita richieste ripetute (100/mese sul piano gratuito)
const cache = new Map();

async function richiediVoli(parametri) {
  const params = new URLSearchParams({
    access_key: API_KEY,
    flight_status: "scheduled",
    limit: 100,
    ...parametri,
  });

  const res = await fetch(`${VOLI_URL}?${params}`);
  const dati = await res.json().catch(() => ({}));

  if (dati.error) throw new Error(dati.error.message ?? "Errore dell'API voli");
  if (!res.ok) throw new Error("Errore nel recupero dei voli");

  return dati.data ?? [];
}

// i prossimi voli, ordinati per orario previsto della tratta indicata
function prossimiVoli(voli, tratta) {
  return voli
    .filter((v) => v[tratta]?.scheduled)
    .sort((a, b) => a[tratta].scheduled.localeCompare(b[tratta].scheduled))
    .slice(0, MAX_VOLI);
}

function semplifica(volo, tratta) {
  const altra = tratta === "departure" ? volo.arrival : volo.departure;
  const data = volo.flight_date ?? "";

  return {
    id: `${volo.flight?.iata ?? "volo"}-${volo[tratta].scheduled}`,
    numero: volo.flight?.iata ?? "N/D",
    compagnia: volo.airline?.name ?? "N/D",
    orario: volo[tratta].scheduled.slice(11, 16), // "HH:mm" locale dell'aeroporto
    data: data ? `${data.slice(8, 10)}/${data.slice(5, 7)}` : "",
    ritardo: volo[tratta].delay,
    altroAeroporto: altra?.airport ?? altra?.iata ?? "N/D",
  };
}

// restituisce null se per la città non conosciamo l'aeroporto
export async function cercaVoli(nomeCitta) {
  if (!API_KEY) throw new Error("Chiave API voli mancante nel file .env");

  const iata = trovaCodiceAeroporto(nomeCitta);
  if (!iata) return null;

  const inCache = cache.get(iata);
  if (inCache && Date.now() - inCache.istante < DURATA_CACHE) {
    return inCache.promessa;
  }

  const promessa = Promise.all([
    richiediVoli({ dep_iata: iata }),
    richiediVoli({ arr_iata: iata }),
  ]).then(([partenze, arrivi]) => ({
    iata,
    partenze: prossimiVoli(partenze, "departure").map((v) => semplifica(v, "departure")),
    arrivi: prossimiVoli(arrivi, "arrival").map((v) => semplifica(v, "arrival")),
  }));

  cache.set(iata, { istante: Date.now(), promessa });
  promessa.catch(() => cache.delete(iata)); // se fallisce, la prossima volta riprova

  return promessa;
}