import React from "react";
import { SchoolSettings } from "../types";

interface KopSuratProps {
  settings: SchoolSettings;
}

export const defaultKabLogo = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23f1f5f9" stroke="%2394a3b8" stroke-width="2"/><path d="M50 20 L75 35 L75 65 L50 80 L25 65 L25 35 Z" fill="%23cbd5e1" stroke="%23475569" stroke-width="2"/><path d="M50 28 L56 45 L44 45 Z" fill="%23eab308"/><circle cx="50" cy="58" r="8" fill="%232563eb"/></svg>`;

export const defaultSekLogo = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23f1f5f9" stroke="%2394a3b8" stroke-width="2"/><path d="M20 40 L50 22 L80 40 L50 58 Z" fill="%231e293b"/><path d="M30 46 L30 64 C30 72, 70 72, 70 64 L70 46" fill="none" stroke="%231e293b" stroke-width="4"/><path d="M50 58 L50 82" fill="none" stroke="%23eab308" stroke-width="3"/></svg>`;

export const KopSurat: React.FC<KopSuratProps> = ({ settings }) => {
  const logoKabupaten = settings.logo_kabupaten || defaultKabLogo;
  const logoSekolah = settings.logo_sekolah || defaultSekLogo;

  return (
    <div className="kop-surat bg-white p-4 border border-gray-200 rounded-xl mb-6 shadow-sm print:border-none print:shadow-none print:p-0 print:m-0 print:mb-6">
      <table width="100%" style={{ borderCollapse: "collapse" }}>
        <tbody>
          <tr>
            {/* Logo Kabupaten (Kiri) */}
            <td style={{ width: "2.7cm", verticalAlign: "middle", textAlign: "center" }}>
              <img
                id="logo-kab"
                src={logoKabupaten}
                alt="Logo Kabupaten"
                style={{ width: "2.5cm", height: "2.5cm", objectFit: "contain" }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </td>
            
            {/* Teks Tengah */}
            <td style={{ textAlign: "center", verticalAlign: "middle", padding: "0 12px", color: "#000000", lineHeight: "1.15" }}>
              <div className="kop-kabupaten uppercase tracking-wide text-xs md:text-sm font-bold" style={{ color: "#000000" }}>
                PEMERINTAH KABUPATEN {settings.nama_kabupaten || "PAMEKASAN"}
              </div>
              <div className="kop-dinas uppercase tracking-wider text-sm md:text-base font-bold mt-0.5" style={{ color: "#000000" }}>
                DINAS PENDIDIKAN DAN KEBUDAYAAN
              </div>
              <div className="kop-sekolah uppercase tracking-wide text-base md:text-lg font-black mt-0.5" style={{ color: "#000000" }}>
                {settings.nama_sekolah || "SD Negeri ..."}
              </div>
              <div className="kop-alamat italic text-[11px] md:text-xs mt-1 font-normal" style={{ color: "#000000" }}>
                {settings.alamat || "Alamat belum diatur dalam pengaturan sekolah."}
              </div>
              <div className="kop-email font-mono text-[10px] md:text-xs mt-0.5 font-normal" style={{ color: "#000000" }}>
                Email: {settings.email || "sekolah@example.com"}
              </div>
            </td>
            
            {/* Logo Sekolah (Kanan) */}
            <td style={{ width: "2.7cm", verticalAlign: "middle", textAlign: "center" }}>
              <img
                id="logo-sek"
                src={logoSekolah}
                alt="Logo Sekolah"
                style={{ width: "2.5cm", height: "2.5cm", objectFit: "contain" }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </td>
          </tr>
        </tbody>
      </table>
      <hr style={{ border: "2px solid #000000", margin: "6px 0 3px 0" }} />
      <hr style={{ border: "0.5px solid #000000", margin: "2px 0 0 0" }} />
    </div>
  );
};
