// Bỏ dấu tiếng Việt: "Đà Nẵng" → "Da Nang". NFD tách chữ và dấu thành hai ký tự, rồi xoá phần dấu.
export function removeDiacritics(text: string) {
  // đ không có dấu tách rời nên phải đổi riêng. Ð (chữ eth, U+00D0) trông giống hệt Đ và có lẫn trong dữ liệu LiteAPI
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đð]/g, "d").replace(/[ĐÐ]/g, "D");
}

// Chuẩn hoá để so khớp ô tìm kiếm: bỏ dấu, chữ thường, gộp khoảng trắng
export function normalizeSearch(text: string) {
  return removeDiacritics(text).toLowerCase().replace(/\s+/g, " ").trim();
}
