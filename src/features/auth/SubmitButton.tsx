// Nút gửi form: đang xử lý thì hiện vòng xoay và khoá nút, chặn bấm hai lần
export default function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" className="btn btn-dark btn-lg w-100" disabled={pending}>
      {pending && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
      {children}
    </button>
  );
}
