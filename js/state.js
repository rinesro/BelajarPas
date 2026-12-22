/**
 * BelajarPas: state.js
 * Semua penyimpanan data antarhalaman lewat sessionStorage (terhapus otomatis
 * saat tab ditutup) dan penangkapan parameter UTM.
 *
 * Yang disimpan: UTM, set soal sesi ini, urutan pilihan, jawaban, posisi soal, hasil, dan nama.
 * Email TIDAK pernah disimpan.
 */

const KUNCI_STATE = {
  utm: "bp_utm",
  soal: "bp_soal",
  urutan: "bp_urutan",
  jawaban: "bp_jawaban",
  posisi: "bp_posisi",
  hasil: "bp_hasil",
  nama: "bp_nama",
  // Izin masuk halaman kuis dan hasil (lihat navigasi.js). Tidak ikut dihapus resetKuis().
  izinKuis: "bp_izin_kuis",
  izinHasil: "bp_izin_hasil",
};

const PARAM_UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

const State = {
  baca(kunci, cadangan = null) {
    try {
      const nilai = sessionStorage.getItem(kunci);
      return nilai === null ? cadangan : JSON.parse(nilai);
    } catch (e) {
      return cadangan;
    }
  },

  simpan(kunci, nilai) {
    try {
      sessionStorage.setItem(kunci, JSON.stringify(nilai));
    } catch (e) {
      /* sessionStorage penuh atau diblokir: aplikasi tetap jalan tanpa simpan */
    }
  },

  hapus(kunci) {
    try {
      sessionStorage.removeItem(kunci);
    } catch (e) {
      /* abaikan */
    }
  },

  /**
   * LP-02: baca UTM dari alamat. Kunjungan tanpa UTM tidak menimpa UTM
   * yang sudah tersimpan.
   */
  simpanUTM() {
    const params = new URLSearchParams(window.location.search);
    const utm = {};
    PARAM_UTM.forEach((nama) => {
      const nilai = params.get(nama);
      if (nilai) utm[nama] = nilai.trim().slice(0, 100);
    });
    if (Object.keys(utm).length > 0) State.simpan(KUNCI_STATE.utm, utm);
  },

  ambilUTM() {
    return State.baca(KUNCI_STATE.utm, {}) || {};
  },

  /** HS-03: hapus set soal, jawaban, hasil, dan nama. UTM tetap disimpan. */
  resetKuis() {
    ["soal", "urutan", "jawaban", "posisi", "hasil", "nama"].forEach((k) => State.hapus(KUNCI_STATE[k]));
  },
};

State.simpanUTM();
