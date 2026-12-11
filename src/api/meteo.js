const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const METEO_URL = "https://api.open-meteo.com/v1/forecast";
const GIORNI_PREVISIONE = 7; // oggi + 6 giorni successivi

export class CittaNonTrovataError extends Error {
  constructor(nomeCitta) {
    super(`Città "${nomeCitta}" non trovata`);
    this.name = "CittaNonTrovataError";
  }
}

// codici meteo di Open-Meteo tradotti in italiano
const DESCRIZIONI_METEO = {
  0: "Sereno",
  1: "Prevalentemente sereno",
  2: "Parzialmente nuvoloso",
  3: "Nuvoloso",
  45: "Nebbia",
  48: "Nebbia con brina",
  51: "Pioviggine debole",
  53: "Pioviggine moderata",
  55: "Pioviggine intensa",
  56: "Pioviggine gelata",
  57: "Pioviggine gelata intensa",
  61: "Pioggia debole",
  63: "Pioggia moderata",
  65: "Pioggia forte",
  66: "Pioggia gelata",
  67: "Pioggia gelata forte",
  71: "Neve debole",
  73: "Neve moderata",
  75: "Neve forte",
  77: "Granelli di neve",
  80: "Rovesci deboli",
  81: "Rovesci moderati",
  82: "Rovesci violenti",
  85: "Rovesci di neve",
  86: "Rovesci di neve forti",
  95: "Temporale",
  96: "Temporale con grandine",
  99: "Temporale con forte grandine",
};

function descriviMeteo(codice) {
  return DESCRIZIONI_METEO[codice] ?? "Condizioni non disponibili";
}

// trova il valore estremo (max o min) tra le temperature orarie e la sua ora
function trovaEstremo(temperature, orari, èMigliore) {
  let indice = 0;
  temperature.forEach((t, i) => {
    if (èMigliore(t, temperature[indice])) indice = i;
  });
  return {
    valore: temperature[indice],
    orario: orari[indice].slice(11, 16), // da "2026-12-11T14:00" a "14:00"
  };
}

function media(valori) {
  const validi = valori.filter((v) => v != null);
  if (validi.length === 0) return null;
  return Math.round(validi.reduce((somma, v) => somma + v, 0) / validi.length);
}

export async function cercaMeteo(nomeCitta) {
  // 1. da nome città a coordinate
  const geoRes = await fetch(
    `${GEO_URL}?name=${encodeURIComponent(nomeCitta)}&count=1&language=it`
  );
  if (!geoRes.ok) throw new Error("Errore nella ricerca della città");

  const geo = await geoRes.json();
  if (!geo.results || geo.results.length === 0) {
    throw new CittaNonTrovataError(nomeCitta);
  }
  const { name, country, latitude, longitude } = geo.results[0];

  // 2. da coordinate a dati meteo (oggi + prossimi giorni)
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
    hourly: "temperature_2m,relative_humidity_2m",
    daily: "weather_code,precipitation_probability_max,wind_speed_10m_max",
    timezone: "auto",
    forecast_days: GIORNI_PREVISIONE,
  });
  const meteoRes = await fetch(`${METEO_URL}?${params}`);
  if (!meteoRes.ok) throw new Error("Errore nel recupero dei dati meteo");

  const dati = await meteoRes.json();

  // un oggetto per ogni giorno: i dati orari sono 24 valori per giorno
  const giorni = dati.daily.time.map((data, i) => {
    const inizio = i * 24;
    const fine = inizio + 24;
    const temperature = dati.hourly.temperature_2m.slice(inizio, fine);
    const orari = dati.hourly.time.slice(inizio, fine);
    const massima = trovaEstremo(temperature, orari, (a, b) => a > b);
    const minima = trovaEstremo(temperature, orari, (a, b) => a < b);

    return {
      data, // "2026-12-12"
      condizione: descriviMeteo(dati.daily.weather_code[i]),
      probPioggia: dati.daily.precipitation_probability_max[i],
      ventoMax: dati.daily.wind_speed_10m_max[i],
      tempMax: massima.valore,
      orarioMax: massima.orario,
      tempMin: minima.valore,
      orarioMin: minima.orario,
      umiditaMedia: media(dati.hourly.relative_humidity_2m.slice(inizio, fine)),
    };
  });

  const oggi = giorni[0];

  return {
    citta: name,
    paese: country,
    oraRicerca: new Date().toLocaleTimeString("it-IT", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    condizione: descriviMeteo(dati.current.weather_code),
    temperatura: dati.current.temperature_2m,
    umidita: dati.current.relative_humidity_2m,
    vento: dati.current.wind_speed_10m, // km/h
    probPioggia: oggi.probPioggia,
    tempMax: oggi.tempMax,
    orarioMax: oggi.orarioMax,
    tempMin: oggi.tempMin,
    orarioMin: oggi.orarioMin,
    giorni: giorni.slice(1), // solo i giorni dopo oggi
  };
}