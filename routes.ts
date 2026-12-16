// Letters encode chimney heights. Uppercase marks a delivery.
export const chapters = ["Laponia", "Polska", "Alpy", "Londyn", "Paryż"];
export const hints = [
  "Pierwsze loty nad ośnieżonymi dachami.",
  "Uważaj na wysokie kamienice i niskie dachy rynku.",
  "W Alpach czekają gwałtowne podmuchy.",
  "Mgła skrywa odległe cele. Symbole rozjaśniają się, gdy zbliżasz się do domu.",
  "Kominy są węższe. Zrzucaj prezent, gdy zaświeci się zielona obręcz.",
];
export const parisScale = 0.65;
export const chapterSize = 10;
export const chapterAt = (index: number) => Math.floor(index / chapterSize);
export const routes = [
  { name: "Pierwszy lot", street: "AbCDbA", speed: 4.6, wind: 0 },
  { name: "Plac Zegarowy", street: "DCbAdBCA", speed: 4.7, wind: 0 },
  { name: "Aleja Latarni", street: "CaBDacBCAD", speed: 4.8, wind: 0 },
  { name: "Świerkowy Las", street: "ABcDaBCdABD", speed: 4.9, wind: 1 },
  { name: "Polarny wiatr", street: "BcAdDCbaBDAC", speed: 5.1, wind: 1.6 },
  { name: "Dolina Dzwonków", street: "DbCdABCdaBAcD", speed: 5.25, wind: 2 },
  { name: "Wzgórze Elfów", street: "ABcdBAcDDaBdcCA", speed: 5.45, wind: 2 },
  {
    name: "Przełęcz Północy",
    street: "CdBAaDBcADbcCDaBA",
    speed: 5.7,
    wind: 2.4,
  },
  { name: "Pod zorzą", street: "DBaCbDdCABadBADcAC", speed: 6, wind: 2.8 },
  {
    name: "Wigilijna noc",
    street: "CdaBADbCBadBDcADcaBCAD",
    speed: 6.25,
    wind: 3,
  },
  { name: "Stary Rynek", street: "EfBaDEcFAD", speed: 5.1, wind: 0 },
  { name: "Aleja Gwiazd", street: "FeCaDfAEBfD", speed: 5.2, wind: 0.9 },
  { name: "Piernikarnia", street: "BFdEeAaDEcFaC", speed: 5.3, wind: 1.3 },
  { name: "Brama Miejska", street: "EAcFDaCBfEAdFB", speed: 5.45, wind: 1.8 },
  { name: "Złoty Dzwon", street: "AdFBecDFbEeACFdC", speed: 5.6, wind: 2 },
  {
    name: "Zaułek Kupców",
    street: "BCeFAbDEFcEdAEfDB",
    speed: 5.75,
    wind: 2.1,
  },
  { name: "Nad Wisłą", street: "FAeDfEcbADbFeAFEBcF", speed: 5.9, wind: 2.4 },
  { name: "Szlak Szopek", street: "EDaFeBcEDaFCfEbFDEcF", speed: 6, wind: 2.6 },
  {
    name: "Zimowy Jarmark",
    street: "cFeDaEBFdaFBeCEfDBFaCE",
    speed: 6.25,
    wind: 2.8,
  },
  {
    name: "Gwiazdka na rynku",
    street: "EFbAFdCEfDEbAFaeFBDFcEAF",
    speed: 6.4,
    wind: 3,
  },
  { name: "Dolina Świerków", street: "AbDCAcbADbAC", speed: 5.35, wind: 3.2 },
  { name: "Kolejka linowa", street: "BCdADbCcDAaBD", speed: 5.5, wind: 3.4 },
  { name: "Halny", street: "DCAbaCdBABcaBD", speed: 5.65, wind: 3.6 },
  { name: "Górska chata", street: "aCDBaACdbBCbDCA", speed: 5.75, wind: 3.8 },
  { name: "Lodowe iglice", street: "CbADcDdBAcBDcadAB", speed: 5.85, wind: 4 },
  { name: "Podmuchy", street: "AcBDaBCdcBDaBCdDAB", speed: 6.1, wind: 4.2 },
  {
    name: "Nad lodowcem",
    street: "BcDaBAdCDcBAbDBdaDC",
    speed: 6.25,
    wind: 4.4,
  },
  {
    name: "Szlak kozic",
    street: "DCabACdBbCDBcdBAcADC",
    speed: 6.4,
    wind: 4.6,
  },
  {
    name: "Śnieżna grań",
    street: "BaCDcdACdBBacDACdcDAB",
    speed: 6.5,
    wind: 4.8,
  },
  {
    name: "Na szczycie",
    street: "DCAcBAdDcBCdaDBCbcDaBCaA",
    speed: 6.6,
    wind: 5,
  },
  { name: "Nad Tamizą", street: "AcBDaCbDBACd", speed: 5.6, wind: 1 },
  {
    name: "Dzwony Westminsteru",
    street: "BdACbaDCCdaBA",
    speed: 5.7,
    wind: 1.2,
  },
  { name: "Ceglane dachy", street: "DAcABDCadBCaDB", speed: 5.8, wind: 1.5 },
  { name: "Pod latarniami", street: "CaBAdBCdAdBCaDA", speed: 5.9, wind: 1.7 },
  { name: "Most we mgle", street: "BdACbDdBAcBDaABC", speed: 6, wind: 2 },
  {
    name: "Londyńskie oko",
    street: "ACbaDCbABDaCbdCAB",
    speed: 6.1,
    wind: 2.4,
  },
  {
    name: "Zegar wybija północ",
    street: "CDAcbDBaBCbcDDAbCA",
    speed: 6.25,
    wind: 2.5,
  },
  {
    name: "Ulica Baker Street",
    street: "DaBCdcBADcaDBcAaCBD",
    speed: 6.4,
    wind: 2.6,
  },
  {
    name: "Gęsta mgła",
    street: "ABcDaBCdDBacDBCDbaCBD",
    speed: 6.5,
    wind: 2.9,
  },
  {
    name: "Światła Londynu",
    street: "BdcADbcADBCacDBcBaDACbAD",
    speed: 6.7,
    wind: 3,
  },
  { name: "Pod wieżą Eiffla", street: "DbCAcABadDCB", speed: 5.45, wind: 0 },
  { name: "Łacińskie uliczki", street: "ABdDaBCadBCDA", speed: 5.6, wind: 1 },
  { name: "Sekwana", street: "DcBACaDdbACBdC", speed: 5.8, wind: 1.4 },
  { name: "Wyspa Cité", street: "BCadBDAcbCABdcDA", speed: 5.9, wind: 1.5 },
  { name: "Dachy Montmartre", street: "BDcAeDCaBeDAdBAC", speed: 6, wind: 1.8 },
  {
    name: "Pola Elizejskie",
    street: "DaEBacDCAeBdbCEAD",
    speed: 6.15,
    wind: 2,
  },
  { name: "Nad operą", street: "CaBDEaAcBDceCABdDB", speed: 6.3, wind: 2.3 },
  {
    name: "Złote balkony",
    street: "ABeDCadBCdEBaADEcDB",
    speed: 6.45,
    wind: 2.5,
  },
  {
    name: "Wąskie kominy",
    street: "EDbACaDBceDABEdcBCaaDCE",
    speed: 6.6,
    wind: 2.8,
  },
  {
    name: "Miasto świateł",
    street: "ABcEDbaCBaEDCdBAceDEBcaDA",
    speed: 6.8,
    wind: 3.2,
  },
];
export function breeze(index: number, distance: number, strength: number) {
  if (chapterAt(index) === 2) {
    return Math.round(
      strength *
        (0.78 * Math.sin(distance * 0.165) + 0.22 * Math.sin(distance * 0.4)),
    );
  }
  return Math.round(strength * Math.sin(distance * 0.066));
}
export const heights = [4.7, 3.8, 4.35, 5.25, 6.12, 3.06];
export function stopAt(street: string, index: number) {
  const letter = street[index];
  if (!letter) return null;
  const upper = letter.toUpperCase();
  return { height: heights["ABCDEF".indexOf(upper)], good: letter === upper };
}
export function rating(lives: number, perfect: number, street: string) {
  if (lives <= 0) return 0;
  if (lives < 3) return 1;
  return perfect * 2 >= street.replace(/[a-z]/g, "").length ? 3 : 2;
}

export function readStars() {
  let saved: unknown;
  try {
    saved = JSON.parse(
      localStorage.getItem("santa.stars") ??
        localStorage.getItem("santa.lapland") ??
        "[]",
    );
  } catch {}
  return routes.map((_, i) =>
    Array.isArray(saved) && [1, 2, 3].includes(saved[i]) ? Number(saved[i]) : 0,
  );
}
