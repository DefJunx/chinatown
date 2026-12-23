/**
 * Italian price as the menu sketch shows it: "€ 4,50", with a non-breaking space after the euro sign.
 * Thousands are grouped with a dot: "€ 1.234,50".
 */
export const formatPrice = (value: number): string => {
  const [whole, cents] = Math.abs(value).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${value < 0 ? "-" : ""}€\u00a0${grouped},${cents}`;
};
