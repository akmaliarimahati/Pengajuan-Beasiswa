const test = require("node:test");
const assert = require("node:assert/strict");
const { ajukanBeasiswa, STATUS_PENGAJUAN } = require("../src/pengajuanBeasiswa");

const beasiswaAktif = {
  idBeasiswa: 1,
  nama: "Beasiswa Prestasi Akademik",
  tglBuka: "2026-11-01",
  tglTutup: "2026-12-31",
  minimalIpk: 3.25,
};

const berkasLengkapValid = [
  { jenis: "KTM", namaFile: "ktm.pdf", ukuranKb: 450 },
  { jenis: "TRANSKRIP", namaFile: "transkrip.pdf", ukuranKb: 820 },
  { jenis: "SURAT_PENGHASILAN", namaFile: "surat_penghasilan.pdf", ukuranKb: 600 },
];

test("1. Berhasil mengajukan beasiswa ketika data dan 3 berkas wajib valid", () => {
  const res = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: berkasLengkapValid,
    tanggalPengajuan: "2026-12-03",
  });

  assert.equal(res.berhasil, true);
  assert.equal(res.pengajuan.status, STATUS_PENGAJUAN.MENUNGGU_VERIFIKASI);
});

test("2. Gagal mengajukan beasiswa ketika periode tutup atau berkas wajib kurang", () => {
  const resPeriodeTutup = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: berkasLengkapValid,
    tanggalPengajuan: "2027-01-10",
  });

  const resBerkasKurang = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: [{ jenis: "KTM", namaFile: "ktm.pdf", ukuranKb: 450 }],
    tanggalPengajuan: "2026-12-03",
  });

  assert.equal(resPeriodeTutup.berhasil, false);
  assert.equal(resBerkasKurang.berhasil, false);
});

test("3. Gagal karena salah ketik (saltik) pada NIM atau ekstensi berkas", () => {
  const resNimSaltik = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "25410706003A",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: berkasLengkapValid,
    tanggalPengajuan: "2026-12-03",
  });

  const resBerkasSaltik = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: [
      { jenis: "KTM", namaFile: "ktm.docx", ukuranKb: 450 },
      { jenis: "TRANSKRIP", namaFile: "transkrip.pdf", ukuranKb: 820 },
      { jenis: "SURAT_PENGHASILAN", namaFile: "surat_penghasilan.pdf", ukuranKb: 600 },
    ],
    tanggalPengajuan: "2026-12-03",
  });

  assert.equal(resNimSaltik.berhasil, false);
  assert.equal(resBerkasSaltik.berhasil, false);
});