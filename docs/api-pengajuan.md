# Dokumentasi Fitur Pengajuan Beasiswa

## Ringkasan Fitur
Implementasi fitur pengajuan beasiswa (`UC-02` / `FR-02`) berbasis HTML, CSS, dan JavaScript dengan validasi input, aturan periode aktif, kelayakan IPK, validasi berkas `.pdf` (maksimal `2048 KB`), popup alert, dan dashboard riwayat pengajuan berstatus awal `MENUNGGU_VERIFIKASI`.

## Fungsi Utama
- `ajukanBeasiswa(payload)` -> mengembalikan `{ berhasil, pesan, pengajuan }`.