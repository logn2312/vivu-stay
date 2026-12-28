// Nén ảnh ngay trên trình duyệt trước khi lưu (mục 7.8 báo cáo): Mock API không có chỗ chứa file,
// ảnh được lưu dạng data URL trong localStorage nên phải nhỏ. Ảnh chụp điện thoại 3–5 MB còn vài chục KB.
export const AVATAR_SIZE = 256;
export const DESTINATION_IMAGE = { width: 800, height: 640 }; // khung 5:4 như thẻ điểm đến ở trang chủ

// Cắt phần giữa ảnh cho đúng tỉ lệ width:height (như object-fit: cover), thu về đúng cỡ rồi xuất WEBP
export async function compressImage(file: File, width: number, height: number, quality = 0.85): Promise<string> {
  const bitmap = await createImageBitmap(file); // đọc được JPG, PNG, WEBP; file hỏng thì báo lỗi
  try {
    const scale = Math.min(bitmap.width / width, bitmap.height / height); // vùng lớn nhất có đúng tỉ lệ
    const sw = width * scale;
    const sh = height * scale;
    const sx = (bitmap.width - sw) / 2;
    const sy = (bitmap.height - sh) / 2;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Trình duyệt không hỗ trợ xử lý ảnh");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, width, height);

    // WEBP nhẹ nhất; trình duyệt nào không xuất được WEBP thì trả PNG (nặng), khi đó dùng JPEG
    const webp = canvas.toDataURL("image/webp", quality);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", quality);
  } finally {
    bitmap.close();
  }
}

// Ảnh đại diện: vuông 256×256, khoảng 7–40 KB
export function compressAvatar(file: File, size = AVATAR_SIZE, quality = 0.85) {
  return compressImage(file, size, size, quality);
}
