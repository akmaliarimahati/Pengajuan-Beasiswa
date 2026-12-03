import { Beasiswa } from '../domain/Beasiswa.js';
import { APP_CONFIG } from '../../../configs/appConfig.js';

export class PengajuanRepository {
  constructor(storage = null) {
    this.storage = storage;
    this.beasiswaList = [
      new Beasiswa({
        idBeasiswa: 1,
        nama: 'Beasiswa Prestasi Akademik',
        tglBuka: '2026-01-01T00:00:00Z',
        tglTutup: '2027-12-31T23:59:59Z',
      }),
      new Beasiswa({
        idBeasiswa: 2,
        nama: 'Beasiswa Bantuan UKT (Sudah Tutup)',
        tglBuka: '2025-01-01T00:00:00Z',
        tglTutup: '2025-12-31T23:59:59Z',
      }),
    ];

    this.pengajuanList = this._loadInitialData();
    this.nextId =
      this.pengajuanList.length > 0
        ? Math.max(...this.pengajuanList.map((p) => p.idPengajuan)) + 1
        : 1;
  }

  _loadInitialData() {
    if (!this.storage) {
      return [];
    }
    const raw = this.storage.getItem(APP_CONFIG.storageKey);
    return raw ? JSON.parse(raw) : [];
  }

  _syncStorage() {
    if (this.storage) {
      this.storage.setItem(APP_CONFIG.storageKey, JSON.stringify(this.pengajuanList));
    }
  }

  getAllBeasiswa() {
    return this.beasiswaList;
  }

  findBeasiswaById(idBeasiswa) {
    return this.beasiswaList.find((b) => b.idBeasiswa === idBeasiswa) || null;
  }

  findByNimAndBeasiswa(nim, idBeasiswa) {
    return this.pengajuanList.find((p) => p.nim === nim && p.idBeasiswa === idBeasiswa) || null;
  }

  findById(idPengajuan) {
    return this.pengajuanList.find((p) => p.idPengajuan === idPengajuan) || null;
  }

  findAll() {
    return [...this.pengajuanList];
  }

  save(pengajuan) {
    pengajuan.idPengajuan = this.nextId;
    this.nextId += 1;
    this.pengajuanList.push({ ...pengajuan });
    this._syncStorage();
    return pengajuan;
  }

  clear() {
    this.pengajuanList = [];
    this.nextId = 1;
    this._syncStorage();
  }
}