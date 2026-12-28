// Chỉ nhận đường dẫn nội bộ như "/trips?x=1".
// Chặn "//evil.com" hay "https://evil.com" để ?next= không bị lợi dụng đưa người dùng sang trang lạ.
export function safeRedirect(next: string | null | undefined, fallback: string) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/^\/(login|register)(\/|\?|$)/.test(next)) return fallback; // tránh vòng lặp về chính trang đăng nhập
  return next;
}
