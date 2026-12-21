/**
 * BelajarPas: navigasi.js
 * Dimuat di semua halaman, tepat setelah state.js, di awal <body>.
 *
 * Bagian A: pengunjung selalu mulai dari halaman utama.
 *   - Tautan ber-atribut data-mulai-kuis menyimpan izin masuk kuis (bp_izin_kuis).
 *   - kuis.js menyimpan izin masuk hasil (bp_izin_hasil) sebelum pindah ke hasil.html.
 *   - kuis.html dan hasil.html diperiksa sebelum isinya tampil:
 *     muat ulang boleh lanjut, ada izin boleh masuk, selain itu progres direset
 *     dan pengunjung dipindahkan ke halaman utama.
 *   - Kembali lewat tombol Back (halaman dari cache browser) juga mereset progres.
 *
 * Bagian B: reset progres saat keluar.
 *   - Halaman kuis: tautan di header atau footer menampilkan pop up konfirmasi
 *     kalau sudah ada jawaban; tanpa jawaban langsung pindah dan progres direset.
 *   - Menutup tab saat kuis berjalan memunculkan dialog bawaan browser.
 *   - Halaman hasil: tautan di header atau footer mereset progres tanpa pop up.
 *
 * File ini tidak mengirim event tracking apa pun.
 */
(function () {
  "use strict";

  // Di halaman 404 yang dibuka langsung dari komputer (file://), state.js bisa gagal dimuat.
  if (typeof State === "undefined" || typeof KUNCI_STATE === "undefined") return;

  const halaman = document.body ? document.body.getAttribute("data-halaman") : null;

  /* ================= Bagian A: izin masuk ================= */

  function jenisNavigasi() {
    try {
      const entri = performance.getEntriesByType("navigation")[0];
      if (entri && entri.type) return entri.type; // "navigate", "reload", "back_forward", "prerender"
    } catch (e) {
      /* abaikan, pakai cara lama di bawah */
    }
    if (performance && performance.navigation) {
      return performance.navigation.type === 1 ? "reload" : "navigate";
    }
    return "navigate";
  }

  /** Reset progres lalu pindah ke halaman utama, tanpa memperlihatkan isi halaman ini. */
  function kembaliKeBeranda() {
    document.documentElement.style.display = "none";
    State.resetKuis();
    window.location.replace("index.html");
  }

  if (halaman === "kuis") {
    if (jenisNavigasi() !== "reload") {
      if (State.baca(KUNCI_STATE.izinKuis)) {
        // Masuk lewat tombol mulai kuis: mulai kuis baru dari soal 1.
        State.hapus(KUNCI_STATE.izinKuis);
        State.resetKuis();
      } else {
        kembaliKeBeranda();
        return;
      }
    }
  } else if (halaman === "hasil") {
    const adaHasil = State.baca(KUNCI_STATE.hasil) !== null;
    if (jenisNavigasi() === "reload" && adaHasil) {
      // Muat ulang: tampilkan hasil seperti biasa.
    } else if (State.baca(KUNCI_STATE.izinHasil)) {
      State.hapus(KUNCI_STATE.izinHasil);
    } else {
      kembaliKeBeranda();
      return;
    }
  }

  // Halaman kuis atau hasil yang ditampilkan dari cache browser (tombol Back).
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && (halaman === "kuis" || halaman === "hasil")) kembaliKeBeranda();
  });

  // Tautan menuju kuis yang sah: simpan izin masuk.
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-mulai-kuis]")) State.simpan(KUNCI_STATE.izinKuis, true);
  });

  /* ================= Bagian B: reset progres saat keluar ================= */

  function adaProgres() {
    const jawaban = State.baca(KUNCI_STATE.jawaban, {}) || {};
    return Object.keys(jawaban).length > 0; // layar formulir berarti semua soal sudah dijawab
  }

  /** Tautan di header atau footer yang membuka halaman situs ini di tab yang sama. */
  function tautanInternalKeluar(target) {
    const a = target.closest(".header a[href], .footer a[href]");
    if (!a || a.target === "_blank") return null;
    try {
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return null;
    } catch (err) {
      return null;
    }
    return a;
  }

  // B3. Menutup tab atau browser saat kuis berjalan: dialog bawaan browser.
  let bolehKeluar = false;
  function peringatanTutupTab(e) {
    // Tidak memperingatkan setelah "Ya, Keluar", saat formulir valid dikirim
    // (kuis.js menyimpan bp_izin_hasil tepat sebelum pindah), atau kalau belum ada jawaban.
    if (bolehKeluar || State.baca(KUNCI_STATE.izinHasil) || !adaProgres()) return;
    e.preventDefault();
    e.returnValue = ""; // browser lama
  }
  if (halaman === "kuis") window.addEventListener("beforeunload", peringatanTutupTab);

  function lepasPeringatan() {
    bolehKeluar = true;
    window.removeEventListener("beforeunload", peringatanTutupTab);
  }

  // B2. Pop up konfirmasi (elemen <dialog> di kuis.html).
  let tautanTertahan = null;

  function siapkanDialog() {
    const dialog = document.getElementById("dialog-keluar");
    if (!dialog || typeof dialog.showModal !== "function") return null;
    if (dialog.dataset.siap) return dialog;
    dialog.dataset.siap = "1";

    dialog.querySelector("[data-aksi='lanjut']").addEventListener("click", function () {
      dialog.close();
    });

    dialog.querySelector("[data-aksi='keluar']").addEventListener("click", function () {
      const tujuan = tautanTertahan ? tautanTertahan.href : "index.html";
      tautanTertahan = null;
      State.resetKuis();
      lepasPeringatan();
      dialog.close();
      window.location.href = tujuan;
    });

    // Klik di luar kartu sama dengan "Lanjutkan Kuis".
    dialog.addEventListener("click", function (e) {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const diLuar = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (diLuar) dialog.close();
    });

    // Esc memicu "cancel" lalu "close". Setelah tertutup, fokus kembali ke tautan yang diklik.
    dialog.addEventListener("close", function () {
      if (tautanTertahan) {
        tautanTertahan.focus();
        tautanTertahan = null;
      }
    });
    return dialog;
  }

  document.addEventListener("click", function (e) {
    if (halaman !== "kuis" && halaman !== "hasil") return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = tautanInternalKeluar(e.target);
    if (!a) return;

    // B4. Halaman hasil: reset lalu pindah, tanpa pop up.
    if (halaman === "hasil") {
      State.resetKuis();
      return;
    }

    // B1. Halaman kuis tanpa jawaban: langsung pindah, progres direset.
    if (!adaProgres()) {
      State.resetKuis();
      return;
    }

    // B1. Halaman kuis dengan progres: tahan dan tanyakan dulu.
    const dialog = siapkanDialog();
    if (!dialog) {
      // Browser tanpa dukungan <dialog>: pakai konfirmasi bawaan.
      if (!window.confirm("Apakah Anda yakin ingin keluar? Progres tidak akan disimpan!")) {
        e.preventDefault();
        return;
      }
      State.resetKuis();
      lepasPeringatan();
      return;
    }
    e.preventDefault();
    tautanTertahan = a;
    dialog.showModal();
  });

  /* ================= Bantuan tampilan ================= */

  // <details data-buka-lebar> terbuka otomatis di layar lebar (dipakai daftar sumber di Tentang).
  document.addEventListener("DOMContentLoaded", function () {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    document.querySelectorAll("details[data-buka-lebar]").forEach(function (d) {
      d.open = true;
    });
  });
})();
