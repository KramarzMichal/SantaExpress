export const flights = {
  cozy: {
    name: "Spokojny lot",
    icon: "❄",
    detail: "Bez utraty serc i bez wiatru. Leć we własnym tempie.",
  },
  rush: {
    name: "Wyścig z czasem",
    icon: "◷",
    detail: "Masz 90 sekund. Idealna dostawa dodaje sekundę.",
  },
  precision: {
    name: "Próba celności",
    icon: "◎",
    detail: "Wybierz cele dla 12 prezentów. Liczą się tylko trafienia.",
  },
  daily: {
    name: "Trasa dnia",
    icon: "✦",
    detail: "24 domy, 3 serca. Wspólna trasa zmienia się o północy UTC.",
  },
};
export type Flight = keyof typeof flights | "endless";
export function dailyFlight(day = new Date().toISOString().slice(0, 10)) {
  let seed = Number(day.replaceAll("-", ""));
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let street = "";
  for (let j = 0; j < 8; j++) {
    const skip = Math.floor(roll() * 3);
    for (let i = 0; i < 3; i++) {
      const letter = "ABCD"[Math.floor(roll() * 4)];
      street += i === skip ? letter.toLowerCase() : letter;
    }
  }
  const bonuses = Array.from({ length: 4 }, (_, i) => ({
    distance: 19 + i * 39,
    height: 7.8 + roll() * 2.9,
    name: ["Magnes", "Tarcza", "Punkty ×2"][Math.floor(roll() * 3)],
  }));
  return {
    day,
    name: flights.daily.name,
    speed: 5.7,
    wind: 2 + roll(),
    street,
    bonuses,
  };
}
export function bestKey(kind: Flight, day: string) {
  if (kind === "endless") return "santaRecord";
  return "santa.best." + kind + (kind === "daily" ? "." + day : "");
}
export function bestFor(kind: Flight, day: string) {
  try {
    return Number(localStorage.getItem(bestKey(kind, day))) || 0;
  } catch {
    return 0;
  }
}
