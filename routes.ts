// Letters encode chimney heights. Uppercase marks a delivery.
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
];
export const heights = [4.7, 3.8, 4.35, 5.25];
export function stopAt(street: string, index: number) {
  const letter = street[index];
  if (!letter) return null;
  const upper = letter.toUpperCase();
  return { height: heights["ABCD".indexOf(upper)], good: letter === upper };
}
export function rating(lives: number, perfect: number, street: string) {
  if (lives <= 0) return 0;
  if (lives < 3) return 1;
  return perfect * 2 >= street.replace(/[a-z]/g, "").length ? 3 : 2;
}

export function readStars() {
  let saved: unknown;
  try {
    saved = JSON.parse(localStorage.getItem("santa.lapland") ?? "[]");
  } catch {}
  return routes.map((_, i) =>
    Array.isArray(saved) && [1, 2, 3].includes(saved[i]) ? Number(saved[i]) : 0,
  );
}
