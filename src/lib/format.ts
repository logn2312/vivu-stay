const numberFormat = new Intl.NumberFormat("vi-VN");
const scoreFormat = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// 1874 → "1.874"
export function formatNumber(value: number) {
  return numberFormat.format(value);
}

// 9.8 → "9,8"
export function formatScore(score: number) {
  return scoreFormat.format(score);
}

// Điểm LiteAPI trên thang 10
export function scoreLabel(score: number) {
  if (score >= 9) return "Xuất sắc";
  if (score >= 8) return "Rất tốt";
  if (score >= 7) return "Tốt";
  if (score >= 6) return "Dễ chịu";
  return "Đánh giá";
}

const moneyFormat = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

// 7392689 → "7.392.689 ₫"
export function formatPrice(amount: number) {
  return moneyFormat.format(Math.round(amount));
}

// Ghim trên bản đồ cần ngắn: 7392689 → "7,4 tr", 856000 → "856 N"
export function formatShortPrice(amount: number) {
  if (amount >= 1_000_000) return `${scoreFormat.format(amount / 1_000_000)} tr`;
  return `${numberFormat.format(Math.round(amount / 1000))} N`;
}
