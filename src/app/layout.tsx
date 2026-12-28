import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "sonner";
import AuthBootstrap from "@/features/auth/AuthBootstrap";
import StoreProvider from "@/store/StoreProvider";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/styles/globals.scss";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"], // không phải variable font
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Vivu Stay",
    default: "Vivu Stay: đặt phòng khách sạn khắp Việt Nam",
  },
  description:
    "Tìm và đặt phòng khách sạn tại Việt Nam: giá thật cho cả kỳ nghỉ, chính sách huỷ rõ ràng, quản lý chuyến đi ở một nơi.",
  applicationName: "Vivu Stay",
};

export const viewport: Viewport = {
  themeColor: "#e8f0f9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: Bootstrap bật cuộn mượt, Next cần biết để tắt nó khi chuyển trang
    <html lang="vi" className={beVietnam.variable} data-scroll-behavior="smooth">
      {/* flex dọc + min-vh-100: trang ít nội dung thì footer vẫn nằm sát đáy */}
      <body className="d-flex flex-column min-vh-100">
        <StoreProvider>
          <AuthBootstrap />
          {children}
        </StoreProvider>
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
