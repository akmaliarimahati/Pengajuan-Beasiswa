import { PengajuanRepository } from '../repository/PengajuanRepository.js';
import { PengajuanService } from '../service/PengajuanService.js';
import { logger } from '../utils/logger.js';

const repo = new PengajuanRepository(window.localStorage);
const service = new PengajuanService(repo);

function tampilkanAlert(element, tipe, pesan) {
  element.className = `alert alert-${tipe}`;
  element.textContent = pesan;
  element.classList.remove('d-none');
}

function muatDaftarBeasiswa() {
  const select = document.getElementById('idBeasiswa');
  const daftar = service.daftarBeasiswa();
  select.innerHTML = '';

  daftar.forEach((b) => {
    const option = document.createElement('option');
    option.value = b.idBeasiswa;
    option.textContent = `${b.nama} (${b.aktif ? 'Aktif' : 'Tutup'})`;
    select.appendChild(option);
  });
}

function renderRiwayat() {
  const tbody = document.getElementById('tabelRiwayat');
  const data = service.daftarPengajuan();

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Belum ada pengajuan</td></tr>';
    return;
  }

  tbody.innerHTML = data
    .map(
      (item) => `
      <tr>
        <td>#${item.idPengajuan}</td>
        <td>${item.nim}</td>
        <td>${item.namaBeasiswa}</td>
        <td><span class="badge bg-warning text-dark">${item.status}</span></td>
      </tr>
    `
    )
    .join('');
}

function bacaBerkasInput() {
  const mapping = [
    { id: 'fileKtm', jenis: 'KTM' },
    { id: 'fileTranskrip', jenis: 'TRANSKRIP' },
    { id: 'filePenghasilan', jenis: 'SURAT_PENGHASILAN' },
  ];

  const berkas = [];
  mapping.forEach((item) => {
    const fileInput = document.getElementById(item.id);
    if (fileInput && fileInput.files.length > 0) {
      const file = fileInput.files[0];
      berkas.push({
        jenis: item.jenis,
        namaFile: file.name,
        ukuranKb: Number((file.size / 1024).toFixed(2)),
      });
    }
  });
  return berkas;
}

document.addEventListener('DOMContentLoaded', () => {
  muatDaftarBeasiswa();
  renderRiwayat();

  const formPengajuan = document.getElementById('formPengajuan');
  const alertPengajuan = document.getElementById('alertPengajuan');

  formPengajuan.addEventListener('submit', (e) => {
    e.preventDefault();

    const ipkRaw = document.getElementById('ipk').value;
    const penghasilanRaw = document.getElementById('penghasilanOrtu').value;

    const input = {
      nim: document.getElementById('nim').value.trim(),
      idBeasiswa: Number(document.getElementById('idBeasiswa').value),
      ipk: ipkRaw === '' ? NaN : Number(ipkRaw),
      penghasilanOrtu: penghasilanRaw === '' ? NaN : Number(penghasilanRaw),
      alasan: document.getElementById('alasan').value.trim(),
      berkas: bacaBerkasInput(),
    };

    try {
      const result = service.ajukanBeasiswa(input);
      logger.info('Pengajuan berhasil dikirim', { idPengajuan: result.idPengajuan, nim: result.nim });
      tampilkanAlert(
        alertPengajuan,
        'success',
        `Pengajuan berhasil dikirim! ID Pengajuan: #${result.idPengajuan} | Status: ${result.status}`
      );
      formPengajuan.reset();
      renderRiwayat();
    } catch (err) {
      logger.warn('Validasi pengajuan gagal', { code: err.code, message: err.message });
      tampilkanAlert(alertPengajuan, 'danger', `${err.message}`);
    }
  });

  document.getElementById('btnReset').addEventListener('click', () => {
    repo.clear();
    renderRiwayat();
    alertPengajuan.classList.add('d-none');
  });
});