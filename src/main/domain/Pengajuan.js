import { StatusPengajuan } from './StatusPengajuan.js';
import { APP_CONFIG } from '../../../configs/appConfig.js';

export class Pengajuan {
  constructor({ idPengajuan, nim, idBeasiswa, ipk, penghasilanOrtu, alasan, berkas = [] }) {
    this.idPengajuan = idPengajuan || null;
    this.nim = nim;
    this.idBeasiswa = idBeasiswa;
    this.ipk = ipk;
    this.penghasilanOrtu = penghasilanOrtu;
    this.alasan = alasan;
    this.berkas = berkas;
    this.status = StatusPengajuan.DRAFT;
    this.tglPengajuan = null;
  }

  validasiIsian() {
    const nimValid = typeof this.nim === 'string' && this.nim.trim().length > 0;
    const beasiswaValid = Number.isInteger(this.idBeasiswa) && this.idBeasiswa > 0;
    const ipkValid =
      typeof this.ipk === 'number' && !Number.isNaN(this.ipk) && this.ipk >= 0 && this.ipk <= 4.0;
    const penghasilanValid =
      typeof this.penghasilanOrtu === 'number' &&
      !Number.isNaN(this.penghasilanOrtu) &&
      this.penghasilanOrtu >= 0;
    const alasanValid = typeof this.alasan === 'string' && this.alasan.trim().length >= 5;

    return nimValid && beasiswaValid && ipkValid && penghasilanValid && alasanValid;
  }

berkasLengkap() {
    if (!Array.isArray(this.berkas)) {
      return false;
    }
    const jenisTerkirim = this.berkas.map((b) => b.jenis);
    const semuaWajibAda = APP_CONFIG.berkasWajib.every((wajib) => jenisTerkirim.includes(wajib));
    const semuaBerkasValid = this.berkas.every(
      (b) =>
        typeof b.namaFile === 'string' &&
        b.namaFile.toLowerCase().endsWith('.pdf') &&
        typeof b.ukuranKb === 'number' &&
        b.ukuranKb > 0 &&
        b.ukuranKb <= APP_CONFIG.maxFileSizeKb
    );
    return semuaWajibAda && semuaBerkasValid;
}

  kirim() {
    this.status = StatusPengajuan.MENUNGGU_VERIFIKASI;
    this.tglPengajuan = new Date().toISOString();
  }

  ubahStatus(statusBaru) {
    if (!Object.values(StatusPengajuan).includes(statusBaru)) {
      throw new Error(`Status tidak valid: ${statusBaru}`);
    }
    this.status = statusBaru;
  }
}