# Dokumentasi API - Modul Pengajuan Beasiswa

Mengacu pada kontrak antarmuka `IPengajuan` (Pertemuan 12) dan kontrak REST (Pertemuan 14).

## 1. `ajukanBeasiswa(input)` (Pemetaan: `POST /api/v1/pengajuan`)
Mengirim pengajuan beasiswa baru setelah validasi isian, berkas, periode aktif, dan idempotensi.

- **Input Object**:
```json
{
  "nim": "254107060039",
  "idBeasiswa": 1,
  "ipk": 3.85,
  "penghasilanOrtu": 3000000,
  "alasan": "Membutuhkan dukungan biaya kuliah",
  "berkas": [
    { "jenis": "KTM", "namaFile": "ktm.pdf", "ukuranKb": 450 },
    { "jenis": "TRANSKRIP", "namaFile": "transkrip.pdf", "ukuranKb": 600 },
    { "jenis": "SURAT_PENGHASILAN", "namaFile": "slip_gaji.pdf", "ukuranKb": 300 }
  ]
}