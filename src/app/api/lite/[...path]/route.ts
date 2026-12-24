import type { NextRequest } from "next/server";
import { cacheLife } from "next/cache";
import type { LiteError } from "@/types/lite";

const HOSTS = {
  data: "https://api.liteapi.travel/v3.0",
  book: "https://book.liteapi.travel/v3.0",
};

interface Rule {
  method: "GET" | "POST" | "PUT";
  pattern: RegExp;
  host: keyof typeof HOSTS;
  cache?: boolean;
}

// Chỉ 12 endpoint ở mục 8.1 báo cáo được đi qua, còn lại trả 404
const RULES: Rule[] = [
  { method: "GET", pattern: /^data\/(cities|hotels|hotel|reviews|facilities)$/, host: "data", cache: true },
  { method: "POST", pattern: /^hotels\/rates$/, host: "data" },
  { method: "POST", pattern: /^rates\/(prebook|book)$/, host: "book" },
  { method: "GET", pattern: /^bookings(\/[\w-]+)?$/, host: "book" },
  { method: "PUT", pattern: /^bookings\/[\w-]+(\/amend)?$/, host: "book" },
];

interface Upstream {
  status: number;
  body: string;
}

function liteError(status: number, message: string) {
  const body: LiteError = { error: { code: status, message } };
  return Response.json(body, { status });
}

async function callLite(url: string, method: string, body?: string): Promise<Upstream> {
  const res = await fetch(url, {
    method,
    headers: {
      "X-API-Key": process.env.LITEAPI_KEY ?? "",
      accept: "application/json",
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body,
    signal: AbortSignal.timeout(20_000),
  });
  return { status: res.status, body: await res.text() };
}

// Dữ liệu tĩnh của khách sạn ít đổi nên cache; lỗi chỉ cache rất ngắn
async function callLiteCached(url: string): Promise<Upstream> {
  "use cache: remote";
  const result = await callLite(url, "GET");
  if (result.status === 200) cacheLife("hours");
  else cacheLife("seconds");
  return result;
}

async function handle(request: NextRequest, ctx: RouteContext<"/api/lite/[...path]">) {
  if (!process.env.LITEAPI_KEY) return liteError(500, "Chưa cấu hình LITEAPI_KEY");

  const { path } = await ctx.params;
  const joined = path.join("/");
  const rule = RULES.find((r) => r.method === request.method && r.pattern.test(joined));
  if (!rule) return liteError(404, "Không tìm thấy");

  const url = `${HOSTS[rule.host]}/${joined}${request.nextUrl.search}`;
  const body = request.method === "GET" ? undefined : await request.text();

  try {
    const result = rule.cache ? await callLiteCached(url) : await callLite(url, request.method, body);
    return new Response(result.body, {
      status: result.status,
      headers: { "content-type": "application/json" },
    });
  } catch {
    return liteError(502, "Không kết nối được LiteAPI");
  }
}

export { handle as GET, handle as POST, handle as PUT };
