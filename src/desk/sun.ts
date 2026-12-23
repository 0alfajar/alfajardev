/** Small solar maths: enough for a believable sky and approximate prayer times. */
const rad = Math.PI / 180;
export const ISTANBUL = { lat: 41.01, lon: 28.96, tz: 3 };

function solar(date: Date) {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const n = (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 864e5;
  const b = (2 * Math.PI * (n - 81)) / 364;
  return {
    decl: 23.45 * Math.sin((2 * Math.PI * (284 + n)) / 365),
    eot: 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), // minutes
  };
}
const noonAt = (date: Date) => 12 + ISTANBUL.tz - ISTANBUL.lon / 15 - solar(date).eot / 60;

/** Sun elevation in degrees over Istanbul at a decimal local hour. */
export function istanbulSun(date: Date, hour: number) {
  const { decl } = solar(date);
  const h = (hour - noonAt(date)) * 15;
  const { lat } = ISTANBUL;
  return Math.asin(Math.sin(lat * rad) * Math.sin(decl * rad) + Math.cos(lat * rad) * Math.cos(decl * rad) * Math.cos(h * rad)) / rad;
}

export function prayerTimes(date: Date) {
  const { decl } = solar(date);
  const { lat } = ISTANBUL;
  const noon = noonAt(date);
  const offset = (elev: number) =>
    Math.acos((Math.sin(elev * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) / (Math.cos(lat * rad) * Math.cos(decl * rad))) / rad / 15;
  const asrElev = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * rad))) / rad;
  return { fajr: noon - offset(-18), dhuhr: noon + 5 / 60, asr: noon + offset(asrElev), maghrib: noon + offset(-0.83) };
}

/** Rough sun elevation for the visitor's own clock. */
export const localSun = (hour: number) => Math.max(-30, 58 * Math.sin(((hour - 6) / 12) * Math.PI));
export const clock = (h: number) => {
  const m = Math.round(h * 60);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
