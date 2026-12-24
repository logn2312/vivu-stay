import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "sonner";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/styles/globals.scss";

// Be Vietnam Pro không phải variable font, nên phải liệt kê từng độ đậm thiết kế dùng.
// next/font tải font lúc build và phục vụ từ chính website: trình duyệt không gọi Google Fonts.
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam", // khớp $font-family-sans-serif trong _variables.scss
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Vivu Stay", // trang con chỉ cần đặt title: "Chuyến đi của tôi"
    default: "Vivu Stay: đặt phòng khách sạn khắp Việt Nam",
  },
  description:
    "Tìm và đặt phòng khách sạn tại Việt Nam: giá thật cho cả kỳ nghỉ, chính sách huỷ rõ ràng, quản lý chuyến đi ở một nơi.",
  applicationName: "Vivu Stay",
};

// Màu thanh địa chỉ trên trình duyệt điện thoại, trùng nền trang
export const viewport: Viewport = {
  themeColor: "#e8f0f9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={beVietnam.variable}>
      <body>
        {children}
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          containerAriaLabel="Thông báo"
          toastOptions={{ closeButtonAriaLabel: "Đóng thông báo" }}
          style={{ fontFamily: "var(--font-be-vietnam), system-ui, sans-serif" }}
        />
      </body>
    </html>
  );
}
