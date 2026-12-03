// New prices that take effect on PRICES_2027_FROM, shown under the current price on the order page.
// Values are in UAH. Products with cable lengths map each length (in metres) to its price.
// The note stops showing once that date arrives.
export const PRICES_2027_FROM = "2027-01-01";
// True until the new prices take effect (midnight Kyiv time).
export const beforeNewPrices = (now = new Date()) => now < new Date(`${PRICES_2027_FROM}T00:00:00+02:00`);

export const PRICES_2027 = {
  detector: 27000,
  "car-antenna": 8400,
  "car-antenna-amp": { 5: 15840, 10: 17040 },
  "bunker-antenna": { 14: 18720, 20: 19200 },
  "molle-mount": 600,
  "antenna-high": 240,
  "antenna-low": 300,
};
