// città (minuscolo, senza accenti) -> codice IATA dell'aeroporto principale
const AEROPORTI = {
  // Italia
  roma: "FCO",
  rome: "FCO",
  milano: "MXP",
  milan: "MXP",
  napoli: "NAP",
  naples: "NAP",
  torino: "TRN",
  turin: "TRN",
  venezia: "VCE",
  venice: "VCE",
  bologna: "BLQ",
  firenze: "FLR",
  florence: "FLR",
  pisa: "PSA",
  genova: "GOA",
  genoa: "GOA",
  palermo: "PMO",
  catania: "CTA",
  bari: "BRI",
  cagliari: "CAG",
  verona: "VRN",
  brindisi: "BDS",
  olbia: "OLB",
  trieste: "TRS",
  // Europa
  londra: "LHR",
  london: "LHR",
  parigi: "CDG",
  paris: "CDG",
  madrid: "MAD",
  barcellona: "BCN",
  barcelona: "BCN",
  berlino: "BER",
  berlin: "BER",
  "monaco di baviera": "MUC",
  munich: "MUC",
  francoforte: "FRA",
  "francoforte sul meno": "FRA",
  frankfurt: "FRA",
  "frankfurt am main": "FRA",
  amsterdam: "AMS",
  bruxelles: "BRU",
  brussels: "BRU",
  vienna: "VIE",
  zurigo: "ZRH",
  zurich: "ZRH",
  ginevra: "GVA",
  geneva: "GVA",
  lisbona: "LIS",
  lisbon: "LIS",
  atene: "ATH",
  athens: "ATH",
  istanbul: "IST",
  dublino: "DUB",
  dublin: "DUB",
  copenaghen: "CPH",
  copenhagen: "CPH",
  stoccolma: "ARN",
  stockholm: "ARN",
  oslo: "OSL",
  helsinki: "HEL",
  praga: "PRG",
  prague: "PRG",
  varsavia: "WAW",
  warsaw: "WAW",
  budapest: "BUD",
  // Resto del mondo
  dubai: "DXB",
  "new york": "JFK",
  "los angeles": "LAX",
  chicago: "ORD",
  tokyo: "HND",
  sydney: "SYD",
  "il cairo": "CAI",
  cairo: "CAI",
};

function normalizza(testo) {
  return testo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // toglie gli accenti
    .trim();
}

export function trovaCodiceAeroporto(nomeCitta) {
  return AEROPORTI[normalizza(nomeCitta)] ?? null;
}