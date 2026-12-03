const form = document.getElementById("formPengajuan");
const hasilBox = document.getElementById("hasil");
const viewForm = document.getElementById("viewForm");
const viewDashboard = document.getElementById("viewDashboard");
const tabForm = document.getElementById("tabForm");
const tabDashboard = document.getElementById("tabDashboard");
const btnKembaliForm = document.getElementById("btnKembaliForm");

const badgeCount = document.getElementById("badgeCount");
const statTotal = document.getElementById("statTotal");
const statMenunggu = document.getElementById("statMenunggu");
const dashEmpty = document.getElementById("dashEmpty");
const dashList = document.getElementById("dashList");

const alertBackdrop = document.getElementById("alertBackdrop");
const alertBox = document.getElementById("alertBox");
const alertEmot = document.getElementById("alertEmot");
const alertTitle = document.getElementById("alertTitle");
const alertMessage = document.getElementById("alertMessage");
const alertCloseBtn = document.getElementById("alertCloseBtn");

const daftarPengajuan = [];
let bukaDashboardSetelahAlert = false;

function pindahHalaman(target) {
  const keDashboard = target === "dashboard";
  viewForm.classList.toggle("tersembunyi", keDashboard);
  viewDashboard.classList.toggle("tersembunyi", !keDashboard);
  tabForm.classList.toggle("aktif", !keDashboard);
  tabDashboard.classList.toggle("aktif", keDashboard);
}

function renderDashboard() {
  const total = daftarPengajuan.length;
  const menunggu = daftarPengajuan.filter(
    (item) => item.status === STATUS_PENGAJUAN.MENUNGGU_VERIFIKASI
  ).length;

  badgeCount.textContent = String(total);
  statTotal.textContent = String(total);
  statMenunggu.textContent = String(menunggu);

  if (total === 0) {
    dashEmpty.classList.remove("tersembunyi");
    dashList.innerHTML = "";
    return;
  }

  dashEmpty.classList.add("tersembunyi");
  dashList.innerHTML = daftarPengajuan
    .map((item) => {
      const berkasHtml = (item.berkasList || [])
        .map(
          (b) =>
            `<span class="berkas-tag"><i class="bi bi-file-earmark-pdf-fill"></i> ${b.jenis}: ${b.namaFile} (${b.ukuranKb} KB)</span>`
        )
        .join("");

      return `
        <article class="dash-item">
          <div class="dash-item-top">
            <strong><i class="bi bi-person-badge"></i> ${item.namaMahasiswa} (${item.nim})</strong>
            <span class="status-pill"><i class="bi bi-clock-history"></i> ${item.status}</span>
          </div>
          <div class="dash-item-meta">
            ${item.prodi} &bull; ${item.jurusan}<br />
            ${item.namaBeasiswa} &bull; IPK: <b>${item.ipk.toFixed(2)}</b> &bull; Penghasilan Ortu: <b>${formatRupiah(item.penghasilanOrtu)}</b> &bull; Tgl: ${item.tanggalPengajuan}
          </div>
          <p class="dash-item-alasan">"${item.alasan}"</p>
          <div class="dash-berkas-list">${berkasHtml}</div>
        </article>
      `;
    })
    .join("");
}

function tampilkanAlert({ berhasil, judul, detailHtml, keDashboard = false }) {
  bukaDashboardSetelahAlert = berhasil && keDashboard;
  alertBox.classList.remove("alert-sukses", "alert-gagal");
  if (berhasil) {
    alertBox.classList.add("alert-sukses");
    alertEmot.innerHTML = '<i class="bi bi-check-circle-fill"></i>';
  } else {
    alertBox.classList.add("alert-gagal");
    alertEmot.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i>';
  }
  alertTitle.textContent = judul;
  alertMessage.innerHTML = detailHtml;
  alertBackdrop.classList.remove("tersembunyi");
}

function tutupAlert() {
  alertBackdrop.classList.add("tersembunyi");
  if (bukaDashboardSetelahAlert) {
    bukaDashboardSetelahAlert = false;
    pindahHalaman("dashboard");
  }
}

function ambilFileBerkas(inputId, jenis) {
  const file = document.getElementById(inputId).files[0];
  if (!file) return null;
  return {
    jenis,
    namaFile: file.name,
    ukuranKb: Math.max(1, Math.round(file.size / 1024)),
  };
}

tabForm.addEventListener("click", () => pindahHalaman("form"));
tabDashboard.addEventListener("click", () => pindahHalaman("dashboard"));
btnKembaliForm.addEventListener("click", () => pindahHalaman("form"));

alertCloseBtn.addEventListener("click", tutupAlert);
alertBackdrop.addEventListener("click", (e) => {
  if (e.target === alertBackdrop) {
    tutupAlert();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const selectEl = document.getElementById("beasiswa");
  const opt = selectEl.options[selectEl.selectedIndex];
  const beasiswa = {
    idBeasiswa: Number(opt.value),
    nama: opt.dataset.nama,
    tglBuka: opt.dataset.buka,
    tglTutup: opt.dataset.tutup,
    minimalIpk: Number(opt.dataset.ipk),
  };

  const berkasList = [
    ambilFileBerkas("berkasKtm", "KTM"),
    ambilFileBerkas("berkasTranskrip", "TRANSKRIP"),
    ambilFileBerkas("berkasPenghasilan", "SURAT_PENGHASILAN"),
  ].filter(Boolean);

  const riwayatNim = daftarPengajuan.map((item) => item.nim);

  const res = ajukanBeasiswa({
    beasiswa,
    nim: document.getElementById("nim").value,
    namaMahasiswa: document.getElementById("nama").value,
    prodi: document.getElementById("prodi").value,
    jurusan: document.getElementById("jurusan").value,
    ipk: document.getElementById("ipk").value,
    penghasilanOrtu: document.getElementById("penghasilan").value,
    alasan: document.getElementById("alasan").value,
    berkasList,
    tanggalPengajuan: document.getElementById("tanggal").value,
    riwayatNim,
  });

  hasilBox.classList.remove("tersembunyi", "sukses", "gagal");
  if (res.berhasil) {
    daftarPengajuan.unshift(res.pengajuan);
    renderDashboard();
    form.reset();
    document.getElementById("tanggal").value = "2026-12-03";

    const detailHtml = `
      <strong>${res.pesan}</strong><br />
      NIM: ${res.pengajuan.nim} | Nama: ${res.pengajuan.namaMahasiswa}<br />
      Status: <b>${res.pengajuan.status}</b>
    `;
    hasilBox.classList.add("sukses");
    hasilBox.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${detailHtml}`;
    tampilkanAlert({
      berhasil: true,
      judul: "Pengajuan Terkirim!",
      detailHtml,
      keDashboard: true,
    });
  } else {
    const detailHtml = `<strong>Gagal:</strong> ${res.pesan}`;
    hasilBox.classList.add("gagal");
    hasilBox.innerHTML = `<i class="bi bi-exclamation-circle-fill"></i> ${detailHtml}`;
    tampilkanAlert({
      berhasil: false,
      judul: "Pengajuan Gagal",
      detailHtml,
      keDashboard: false,
    });
  }
});