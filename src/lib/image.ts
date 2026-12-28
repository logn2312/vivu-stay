// Nén ảnh đại diện ngay trên trình duyệt trước khi lưu (mục 7.8 báo cáo): ảnh chụp điện thoại 3–5 MB
// thành ảnh vuông 256×256 khoảng 15–40 KB, đủ nét cho avatar và không làm đầy localStorage của Mock API
export const AVATAR_SIZE = 256;

export async function compressAvatar(file: File, size = AVATAR_SIZE, quality = 0.85): Promise<string> {
  const bitmap = await createImageBitmap(file); // đọc được JPG, PNG, WEBP; file hỏng thì báo lỗi
  try {
    // Cắt hình vuông ở giữa ảnh rồi thu nhỏ
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = (bitmap.width - side) / 2;
    const sy = (bitmap.height - side) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Trình duyệt không hỗ trợ xử lý ảnh");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);

    // WEBP nhẹ nhất; trình duyệt nào không xuất được WEBP thì trả PNG (nặng), khi đó dùng JPEG
    const webp = canvas.toDataURL("image/webp", quality);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", quality);
  } finally {
    bitmap.close();
  }
}
