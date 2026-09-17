export const brl = new Intl.NumberFormat("pt-BR", {
  currency: "BRL",
  style: "currency",
});
export const percentage = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  style: "percent",
});
export const number = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});
export const showMoney = (value: number | null) =>
  value === null ? "—" : brl.format(value);
export const showPercent = (value: number | null) =>
  value === null ? "—" : percentage.format(value);
export const showNumber = (value: number | null) =>
  value === null ? "—" : number.format(value);
