const test = require("node:test");
const assert = require("node:assert/strict");
const {
  STATUS_PENGAJUAN,
  isPeriodeAktif,
  isBerkasValid,
  ajukanBeasiswa,
  formatRupiah,
} = require("../src/pengajuanBeasiswa.js");

const beasiswaAktif = {
  idBeasiswa: 1,
  nama: "Beasiswa Prestasi Akademik",
  tglBuka: "2026-11-01",
  tglTutup: "2026-12-31",
  minimalIpk: 3.25,
};

const berkasValidLengkap = [
  { jenis: "KTM", namaFile: "ktm.pdf", ukuranKb: 250 },
  { jenis: "TRANSKRIP", namaFile: "transkrip.pdf", ukuranKb: 400 },
  { jenis: "SURAT_PENGHASILAN", namaFile: "penghasilan.pdf", ukuranKb: 2048 },
];

// ================= 5 UNIT TESTS =================
test("UT-01: BVA IPK tepat di batas minimal (3.25) diterima", () => {
  const res = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.25,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan.",
    berkasList: berkasValidLengkap,
    tanggalPengajuan: "2026-12-04",
    riwayatNim: [],
  });
  assert.equal(res.berhasil, true);
  assert.equal(res.pengajuan.status, STATUS_PENGAJUAN.MENUNGGU_VERIFIKASI);
});

test("UT-02: BVA IPK tepat di bawah batas minimal (3.24) ditolak", () => {
  const res = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.24,
    penghasilanOrtu: 3500000,
    alasan: "Membutuhkan dukungan biaya pendidikan.",
    berkasList: berkasValidLengkap,
    tanggalPengajuan: "2026-12-04",
  });
  assert.equal(res.berhasil, false);
  assert.equal(res.pengajuan, null);
});

test("UT-03: BVA & EP berkas (2048 KB valid, 2049 KB & .docx invalid)", () => {
  assert.equal(isBerkasValid({ namaFile: "ktm.pdf", ukuranKb: 2048 }), true);
  assert.equal(isBerkasValid({ namaFile: "ktm.pdf", ukuranKb: 2049 }), false);
  assert.equal(isBerkasValid({ namaFile: "ktm.docx", ukuranKb: 200 }), false);
});

test("UT-04: EP periode tanggal aktif vs di luar periode", () => {
  assert.equal(isPeriodeAktif(beasiswaAktif, "2026-12-04"), true);
  assert.equal(isPeriodeAktif(beasiswaAktif, "2026-10-31"), false);
  assert.equal(isPeriodeAktif(beasiswaAktif, "2027-01-01"), false);
});

test("UT-05: EP salah ketik NIM berhuruf & duplikasi NIM ditolak", () => {
  const saltik = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "25410706000A",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.8,
    penghasilanOrtu: 2500000,
    alasan: "Alasan valid.",
    berkasList: berkasValidLengkap,
    tanggalPengajuan: "2026-12-04",
  });
  assert.equal(saltik.berhasil, false);

  const duplikat = ajukanBeasiswa({
    beasiswa: beasiswaAktif,
    nim: "254107060039",
    namaMahasiswa: "Akmalia Rima Hati",
    prodi: "D-IV Sistem Informasi Bisnis",
    jurusan: "Teknologi Informasi",
    ipk: 3.8,
    penghasilanOrtu: 2500000,
    alasan: "Alasan valid.",
    berkasList: berkasValidLengkap,
    tanggalPengajuan: "2026-12-04",
    riwayatNim: ["254107060039"],
  });
  assert.equal(duplikat.berhasil, false);
});

// ================= 2 INTEGRATION TESTS =================
function createPengajuanService(repo) {
  return {
    submit({ payload, tanggalHariIni }) {
      const riwayatNim = repo.getAll().map((item) => item.nim);
      const hasil = ajukanBeasiswa({
        ...payload,
        tanggalPengajuan: tanggalHariIni,
        riwayatNim,
      });
      if (!hasil.berhasil) {
        return { ok: false, pesan: hasil.pesan, data: null };
      }
      const tersimpan = repo.save(hasil.pengajuan);
      return {
        ok: true,
        pesan: hasil.pesan,
        data: {
          ...tersimpan,
          penghasilanFormatted: formatRupiah(tersimpan.penghasilanOrtu),
        },
      };
    },
    getSummary() {
      const semua = repo.getAll();
      return {
        total: semua.length,
        menungguVerifikasi: semua.filter(
          (x) => x.status === STATUS_PENGAJUAN.MENUNGGU_VERIFIKASI
        ).length,
      };
    },
  };
}

test("IT-01: Integrasi ajukanBeasiswa + Repository + formatRupiah saat submit sukses", () => {
  const store = [];
  const repo = {
    save: (item) => {
      store.unshift(item);
      return item;
    },
    getAll: () => store,
  };
  const service = createPengajuanService(repo);

  const out = service.submit({
    tanggalHariIni: "2026-12-04",
    payload: {
      beasiswa: beasiswaAktif,
      nim: "254107060039",
      namaMahasiswa: "Akmalia Rima Hati",
      prodi: "D-IV Sistem Informasi Bisnis",
      jurusan: "Teknologi Informasi",
      ipk: 3.85,
      penghasilanOrtu: 3500000,
      alasan: "Aktif lomba dan membutuhkan bantuan biaya.",
      berkasList: berkasValidLengkap,
    },
  });

  assert.equal(out.ok, true);
  assert.equal(out.data.status, "MENUNGGU_VERIFIKASI");
  assert.equal(out.data.penghasilanFormatted, "Rp 3.500.000");
  assert.deepEqual(service.getSummary(), { total: 1, menungguVerifikasi: 1 });
});

test("IT-02: Integrasi penolakan duplikasi NIM tidak menambah data di Repository", () => {
  const store = [
    { nim: "254107060039", status: STATUS_PENGAJUAN.MENUNGGU_VERIFIKASI },
  ];
  const repo = {
    save: (item) => {
      store.unshift(item);
      return item;
    },
    getAll: () => store,
  };
  const service = createPengajuanService(repo);

  const out = service.submit({
    tanggalHariIni: "2026-12-04",
    payload: {
      beasiswa: beasiswaAktif,
      nim: "254107060039",
      namaMahasiswa: "Akmalia Rima Hati",
      prodi: "D-IV Sistem Informasi Bisnis",
      jurusan: "Teknologi Informasi",
      ipk: 3.9,
      penghasilanOrtu: 2000000,
      alasan: "Pengajuan kedua.",
      berkasList: berkasValidLengkap,
    },
  });

  assert.equal(out.ok, false);
  assert.equal(service.getSummary().total, 1);
});