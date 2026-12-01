const STATUS_PENGAJUAN = Object.freeze({
  DRAFT: "DRAFT",
  MENUNGGU_VERIFIKASI: "MENUNGGU_VERIFIKASI",
  PERLU_REVISI: "PERLU_REVISI",
  TERVERIFIKASI: "TERVERIFIKASI",
  LOLOS: "LOLOS",
  DITOLAK: "DITOLAK",
});

function isPeriodeAktif(beasiswa, tanggalCek) {
  if (!beasiswa || !beasiswa.tglBuka || !beasiswa.tglTutup || !tanggalCek) {
    return false;
  }
  return tanggalCek >= beasiswa.tglBuka && tanggalCek <= beasiswa.tglTutup;
}

function isBerkasValid(berkas) {
  if (!berkas || !berkas.namaFile) {
    return false;
  }
  const nama = String(berkas.namaFile).trim().toLowerCase();
  const ukuranKb = Number(berkas.ukuranKb);
  const formatValid = nama.endsWith(".pdf");
  const ukuranValid = !Number.isNaN(ukuranKb) && ukuranKb > 0 && ukuranKb <= 2048;
  return formatValid && ukuranValid;
}

function ajukanBeasiswa({
  beasiswa,
  nim,
  namaMahasiswa,
  ipk,
  penghasilanOrtu,
  alasan,
  berkasList,
  tanggalPengajuan,
  riwayatNim = [],
}) {
  if (!beasiswa) {
    return {
      berhasil: false,
      pesan: "Beasiswa tidak ditemukan.",
      pengajuan: null,
    };
  }

  const nimBersih = String(nim ?? "").trim();
  const namaBersih = String(namaMahasiswa ?? "").trim();
  const alasanBersih = String(alasan ?? "").trim();
  const ipkAngka = Number(ipk);
  const penghasilanAngka = Number(penghasilanOrtu);

  // Cek salah ketik (saltik) & format input
  if (!/^\d{8,15}$/.test(nimBersih)) {
    return {
      berhasil: false,
      pesan: "Format NIM tidak valid (harus 8-15 digit angka tanpa huruf/spasi).",
      pengajuan: null,
    };
  }
  if (namaBersih.length < 3) {
    return {
      berhasil: false,
      pesan: "Nama mahasiswa wajib diisi minimal 3 karakter.",
      pengajuan: null,
    };
  }
  if (Number.isNaN(ipkAngka) || ipkAngka < 0 || ipkAngka > 4) {
    return {
      berhasil: false,
      pesan: "Nilai IPK tidak valid (harus di antara 0.00 dan 4.00).",
      pengajuan: null,
    };
  }
  if (Number.isNaN(penghasilanAngka) || penghasilanAngka < 0) {
    return {
      berhasil: false,
      pesan: "Penghasilan orang tua tidak boleh negatif.",
      pengajuan: null,
    };
  }
  if (!alasanBersih) {
    return {
      berhasil: false,
      pesan: "Alasan pengajuan wajib diisi.",
      pengajuan: null,
    };
  }

  // Cek aturan bisnis (periode aktif, minimal IPK, duplikasi, berkas)
  if (!isPeriodeAktif(beasiswa, tanggalPengajuan)) {
    return {
      berhasil: false,
      pesan: "Periode pendaftaran beasiswa sudah ditutup atau belum dibuka.",
      pengajuan: null,
    };
  }
  if (ipkAngka < Number(beasiswa.minimalIpk ?? 0)) {
    return {
      berhasil: false,
      pesan: "IPK belum memenuhi syarat minimal beasiswa.",
      pengajuan: null,
    };
  }
  if (riwayatNim.includes(nimBersih)) {
    return {
      berhasil: false,
      pesan: "Mahasiswa sudah pernah mengajukan beasiswa ini.",
      pengajuan: null,
    };
  }
  if (!Array.isArray(berkasList) || berkasList.length === 0) {
    return {
      berhasil: false,
      pesan: "Berkas persyaratan wajib diunggah.",
      pengajuan: null,
    };
  }
  const semuaBerkasValid = berkasList.every(isBerkasValid);
  if (!semuaBerkasValid) {
    return {
      berhasil: false,
      pesan: "Berkas tidak sesuai (harus .pdf dan ukuran <= 2048 KB).",
      pengajuan: null,
    };
  }

  const pengajuan = {
    nim: nimBersih,
    namaMahasiswa: namaBersih,
    idBeasiswa: beasiswa.idBeasiswa,
    namaBeasiswa: beasiswa.nama,
    ipk: ipkAngka,
    penghasilanOrtu: penghasilanAngka,
    alasan: alasanBersih,
    berkasList,
    tanggalPengajuan,
    status: STATUS_PENGAJUAN.MENUNGGU_VERIFIKASI,
  };

  return {
    berhasil: true,
    pesan: "Pengajuan berhasil dikirim.",
    pengajuan,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    STATUS_PENGAJUAN,
    isPeriodeAktif,
    isBerkasValid,
    ajukanBeasiswa,
  };
}