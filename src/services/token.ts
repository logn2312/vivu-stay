const TOKEN_KEY = "vivu.accessToken";

// localStorage chỉ có trên trình duyệt, nên kiểm tra window trước khi dùng
export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
