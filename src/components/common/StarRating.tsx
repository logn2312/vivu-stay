// Hạng sao khách sạn (1–5). Trình đọc màn hình đọc "Khách sạn 4 sao" thay vì đọc từng icon.
export default function StarRating({ stars }: { stars: number }) {
  const count = Math.round(stars);
  if (count < 1) return null;
  return (
    <span className="text-warning d-inline-flex gap-1" role="img" aria-label={`Khách sạn ${count} sao`}>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} className="bi bi-star-fill" style={{ fontSize: "0.8em" }} aria-hidden="true" />
      ))}
    </span>
  );
}
