import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";

// Nhóm trang có Header + Footer. Ngoặc tròn trong tên thư mục: không thêm đoạn nào vào URL
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="noi-dung" className="flex-grow-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
