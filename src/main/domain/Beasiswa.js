export class Beasiswa {
  constructor({ idBeasiswa, nama, tglBuka, tglTutup }) {
    this.idBeasiswa = idBeasiswa;
    this.nama = nama;
    this.tglBuka = new Date(tglBuka);
    this.tglTutup = new Date(tglTutup);
  }

  periodeAktif(tanggalSekarang = new Date()) {
    return tanggalSekarang >= this.tglBuka && tanggalSekarang <= this.tglTutup;
  }
}