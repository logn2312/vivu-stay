"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { formatPrice, formatScore, formatShortPrice } from "@/lib/format";
import styles from "./HotelMap.module.scss";

export interface MapHotel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  price?: number;
  rating: number;
  thumbnail?: string;
}

interface HotelMapProps {
  hotels: MapHotel[];
  query?: string; // gắn vào link sang trang chi tiết
  height?: string;
  hideLink?: boolean; // trang chi tiết: popup không cần nút sang chính trang đó
  scrollWheelZoom?: boolean; // tắt khi bản đồ nằm giữa trang dài: lăn chuột để cuộn trang, không zoom
}

// Ghim là một nhãn giá (divIcon = HTML thường), không dùng ảnh marker mặc định của Leaflet.
// Tên khách sạn đã được React escape ở popup; nhãn ghim chỉ chứa số nên ghép chuỗi HTML an toàn.
function priceIcon(price?: number) {
  return L.divIcon({
    className: styles.pin,
    html: `<span>${price ? formatShortPrice(price) : '<i class="bi bi-geo-alt-fill"></i>'}</span>`,
    iconSize: undefined, // để CSS tự quyết kích thước theo chữ
    iconAnchor: [0, 0],
  });
}

// Đổi danh sách (lọc, đổi trang) thì thu/phóng bản đồ cho vừa mọi ghim
function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 15);
    else if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 16 });
  }, [map, points]);
  return null;
}

// Tải bằng next/dynamic { ssr: false }: Leaflet đọc window ngay khi import
export default function HotelMap({ hotels, query, height = "70vh", hideLink = false, scrollWheelZoom = true }: HotelMapProps) {
  const located = useMemo(() => hotels.filter((h) => Number.isFinite(h.latitude) && Number.isFinite(h.longitude) && (h.latitude || h.longitude)), [hotels]);
  const points = useMemo(() => located.map((h) => [h.latitude, h.longitude] as [number, number]), [located]);
  const center = points[0] ?? [16.0544, 108.2022]; // chưa có ghim thì đặt ở Đà Nẵng

  return (
    <div className={styles.wrap} style={{ height }}>
      <MapContainer center={center} zoom={13} className={styles.map} scrollWheelZoom={scrollWheelZoom}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <FitBounds points={points} />
        {located.map((h) => (
          <Marker key={h.id} position={[h.latitude, h.longitude]} icon={priceIcon(h.price)} title={h.name} alt={h.name}>
            <Popup>
              <div className={styles.popup}>
                {h.thumbnail && (
                  // Ảnh nhỏ trong popup (chỉ render khi đã bấm ghim nên tải ngay); Leaflet tự đo kích thước nên dùng <img> thường
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={h.thumbnail} alt="" width={220} height={124} />
                )}
                <strong>{h.name}</strong>
                <span className="small text-body-secondary">Điểm {formatScore(h.rating)}</span>
                {!!h.price && <span className="fw-bold">{formatPrice(h.price)}</span>}
                {!hideLink && (
                  <Link href={`/hotels/${h.id}${query ? `?${query}` : ""}`} className="btn btn-primary btn-sm mt-1">
                    Xem phòng
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
