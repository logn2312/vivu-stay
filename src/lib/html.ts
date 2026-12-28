// Mô tả khách sạn của LiteAPI là HTML: "<p><strong>Tiêu đề</strong><br>Nội dung…</p>".
// Không dùng dangerouslySetInnerHTML với HTML từ bên thứ ba: lỡ có <img onerror=…> hay <script> là chạy
// được mã lạ trên trang (XSS). Thay vào đó chỉ lấy CHỮ ra, rồi để React tự hiện (React luôn escape chữ).
export interface TextBlock {
  heading?: string;
  text: string;
}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

// DOMParser tạo một tài liệu "trơ": script không chạy, ảnh không tải. Chỉ gọi trên trình duyệt.
export function htmlToBlocks(html: string): TextBlock[] {
  if (!html) return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const blocks: TextBlock[] = [];

  // Mỗi <p> (hoặc <li>) là một đoạn; <strong> đứng đầu đoạn là tiêu đề của đoạn đó
  const nodes = doc.body.querySelectorAll("p, li");
  if (nodes.length === 0) {
    const text = clean(doc.body.textContent ?? "");
    return text ? [{ text }] : [];
  }

  let pending: string | undefined; // "<p><strong>Tiêu đề</strong></p><p>Nội dung</p>": tiêu đề đứng riêng một đoạn
  for (const node of nodes) {
    const first = node.firstElementChild;
    const full = clean(node.textContent ?? "");
    const startsWithHeading = first?.tagName === "STRONG" && full.startsWith(clean(first.textContent ?? ""));
    const heading = startsWithHeading ? clean(first.textContent ?? "") : undefined;
    const text = heading ? clean(full.slice(heading.length)) : full;

    if (heading && !text) {
      if (pending) blocks.push({ text: pending }); // hai tiêu đề liền nhau: tiêu đề trước thành đoạn thường
      pending = heading;
    } else if (text) {
      blocks.push({ heading: heading ?? pending, text });
      pending = undefined;
    }
  }
  if (pending) blocks.push({ text: pending });
  return blocks.map((b) => (b.heading ? b : { text: b.text }));
}
