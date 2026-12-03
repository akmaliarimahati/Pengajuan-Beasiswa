import test from 'node:test';
import assert from 'node:assert/strict';
import { PengajuanRepository } from '../main/repository/PengajuanRepository.js';
import { PengajuanService } from '../main/service/PengajuanService.js';
import { StatusPengajuan } from '../main/domain/StatusPengajuan.js';

const berkasValid = [
  { jenis: 'KTM', namaFile: 'ktm.pdf', ukuranKb: 500 },
  { jenis: 'TRANSKRIP', namaFile: 'transkrip.pdf', ukuranKb: 700 },
  { jenis: 'SURAT_PENGHASILAN', namaFile: 'gaji.pdf', ukuranKb: 400 },
];

const tanggalAktif = new Date('2026-06-01T10:00:00Z');

test('TC-08a: ajukanBeasiswa berhasil jika data, berkas, dan periode valid', () => {
  const repo = new PengajuanRepository();
  const svc = new PengajuanService(repo);
  const input = {
    nim: '254107060039',
    idBeasiswa: 1,
    ipk: 3.85,
    penghasilanOrtu: 3000000,
    alasan: 'Membutuhkan dukungan biaya kuliah dan berprestasi.',
    berkas: berkasValid,
  };

  const result = svc.ajukanBeasiswa(input, tanggalAktif);

  assert.equal(result.idPengajuan, 1);
  assert.equal(result.status, StatusPengajuan.MENUNGGU_VERIFIKASI);
});

test('TC-08b: ajukanBeasiswa gagal jika IPK di luar rentang atau input tidak valid', () => {
  const repo = new PengajuanRepository();
  const svc = new PengajuanService(repo);
  const inputSalah = {
    nim: '254107060039',
    idBeasiswa: 1,
    ipk: 4.5,
    penghasilanOrtu: 3000000,
    alasan: 'Mengajukan beasiswa prestasi.',
    berkas: berkasValid,
  };

  assert.throws(
    () => svc.ajukanBeasiswa(inputSalah, tanggalAktif),
    (err) => err.code === 'VALIDATION_ERROR' && err.statusCode === 400
  );
});

test('TC-08c: ajukanBeasiswa gagal jika berkas persyaratan wajib kurang', () => {
  const repo = new PengajuanRepository();
  const svc = new PengajuanService(repo);
  const inputKurangBerkas = {
    nim: '254107060039',
    idBeasiswa: 1,
    ipk: 3.7,
    penghasilanOrtu: 2500000,
    alasan: 'Mengajukan beasiswa prestasi.',
    berkas: [{ jenis: 'KTM', namaFile: 'ktm.pdf', ukuranKb: 300 }],
  };

  assert.throws(
    () => svc.ajukanBeasiswa(inputKurangBerkas, tanggalAktif),
    (err) => err.code === 'INCOMPLETE_FILES' && err.statusCode === 400
  );
});

test('TC-08d: ajukanBeasiswa gagal jika periode beasiswa sudah tutup', () => {
  const repo = new PengajuanRepository();
  const svc = new PengajuanService(repo);
  const inputTutup = {
    nim: '254107060039',
    idBeasiswa: 2,
    ipk: 3.7,
    penghasilanOrtu: 2500000,
    alasan: 'Mengajukan beasiswa bantuan UKT.',
    berkas: berkasValid,
  };

  assert.throws(
    () => svc.ajukanBeasiswa(inputTutup, tanggalAktif),
    (err) => err.code === 'PERIOD_INACTIVE' && err.statusCode === 400
  );
});

test('TC-09: ajukanBeasiswa gagal jika mahasiswa mengajukan beasiswa yang sama dua kali', () => {
  const repo = new PengajuanRepository();
  const svc = new PengajuanService(repo);
  const input = {
    nim: '254107060039',
    idBeasiswa: 1,
    ipk: 3.8,
    penghasilanOrtu: 2500000,
    alasan: 'Pengajuan pertama dan duplikat.',
    berkas: berkasValid,
  };
  svc.ajukanBeasiswa(input, tanggalAktif);

  assert.throws(
    () => svc.ajukanBeasiswa(input, tanggalAktif),
    (err) => err.code === 'DUPLICATE_SUBMISSION' && err.statusCode === 409
  );
});