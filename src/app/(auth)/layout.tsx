import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";

// Nhóm trang Đăng nhập / Đăng ký: cùng Header + Footer nhưng nội dung là một khung hai cột
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="noi-dung" className="flex-grow-1 container py-4 py-lg-5">
        {children}
      </main>
      <Footer />
    </>
  );
}
