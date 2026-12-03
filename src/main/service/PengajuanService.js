import { Pengajuan } from '../domain/Pengajuan.js';
import { AppError } from '../utils/AppError.js';

export class PengajuanService {
  constructor(pengajuanRepository) {
    this.repo = pengajuanRepository;
  }

  daftarBeasiswa(tanggalSekarang = new Date()) {
    return this.repo.getAllBeasiswa().map((b) => ({
      idBeasiswa: b.idBeasiswa,
      nama: b.nama,
      aktif: b.periodeAktif(tanggalSekarang),
    }));
  }

  ajukanBeasiswa(input, tanggalSekarang = new Date()) {
    const pengajuan = new Pengajuan(input);

    if (!pengajuan.validasiIsian()) {
      throw new AppError(
        400,
        'Data formulir belum lengkap atau tidak valid (cek NIM, IPK 0-4.0, penghasilan, dan alasan min. 5 karakter).',
        'VALIDATION_ERROR'
      );
    }

    if (!pengajuan.berkasLengkap()) {
      throw new AppError(
        400,
        'Berkas wajib (KTM, Transkrip, Surat Penghasilan) harus lengkap, berformat .pdf, dan maksimal 2 MB.',
        'INCOMPLETE_FILES'
      );
    }

    const beasiswa = this.repo.findBeasiswaById(pengajuan.idBeasiswa);
    if (!beasiswa) {
      throw new AppError(404, 'Jenis beasiswa tidak ditemukan.', 'SCHOLARSHIP_NOT_FOUND');
    }

    if (!beasiswa.periodeAktif(tanggalSekarang)) {
      throw new AppError(400, 'Periode pendaftaran beasiswa sedang tidak aktif.', 'PERIOD_INACTIVE');
    }

    const sudahAda = this.repo.findByNimAndBeasiswa(pengajuan.nim, pengajuan.idBeasiswa);
    if (sudahAda) {
      throw new AppError(409, 'Anda sudah pernah mengajukan jenis beasiswa ini.', 'DUPLICATE_SUBMISSION');
    }

    pengajuan.kirim();
    const tersimpan = this.repo.save(pengajuan);

    return {
      idPengajuan: tersimpan.idPengajuan,
      nim: tersimpan.nim,
      idBeasiswa: tersimpan.idBeasiswa,
      namaBeasiswa: beasiswa.nama,
      status: tersimpan.status,
      tglPengajuan: tersimpan.tglPengajuan,
    };
  }

  daftarPengajuan() {
    return this.repo.findAll().map((p) => {
      const beasiswa = this.repo.findBeasiswaById(p.idBeasiswa);
      return {
        ...p,
        namaBeasiswa: beasiswa ? beasiswa.nama : '-',
      };
    });
  }
}