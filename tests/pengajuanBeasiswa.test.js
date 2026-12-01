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

test("1. Berhasil mengajukan beasiswa ketika data dan berkas valid", () => {
  const res = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: [{ namaFile: "ktm.pdf", ukuranKb: 450 }],
    tanggalPengajuan: "2026-12-02",
  });

  assert.equal(res.berhasil, true);
  assert.equal(res.pengajuan.status, STATUS_PENGAJUAN.MENUNGGU_VERIFIKASI);
});

test("2. Gagal mengajukan beasiswa ketika periode sudah ditutup", () => {
  const res = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: [{ namaFile: "ktm.pdf", ukuranKb: 450 }],
    tanggalPengajuan: "2027-01-10",
  });

  assert.equal(res.berhasil, false);
  assert.equal(res.pengajuan, null);
});

test("3. Gagal karena salah ketik (saltik) pada NIM atau ekstensi berkas", () => {
  const resNimSaltik = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "25410706003A",
    namaMahasiswa: "Akmalia Rima Hati",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: [{ namaFile: "ktm.pdf", ukuranKb: 450 }],
    tanggalPengajuan: "2026-12-02",
  });

  const resBerkasSaltik = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    ipk: 3.75,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan",
    berkasList: [{ namaFile: "ktm.docx", ukuranKb: 450 }],
    tanggalPengajuan: "2026-12-02",
  });

  assert.equal(resNimSaltik.berhasil, false);
  assert.equal(resBerkasSaltik.berhasil, false);
});