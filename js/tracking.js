/**
 * BelajarPas: tracking.js
 * Meta Pixel dan event tracking, semuanya diatur di file ini.
 *
 * MODE DEMO: selama PIXEL_ID kosong, Pixel tidak dipasang dan setiap event
 * hanya ditulis ke console browser dengan awalan "[demo]". Tidak ada data
 * yang dikirim ke mana pun.
 *
 * Event:
 *   PageView   standar   setiap halaman dibuka
 *   StartQuiz  custom    tombol "Cek Preferensi Belajarmu" ditekan (atribut data-event)
 *   Lead       standar   formulir valid terkirim (membawa UTM)
 *   ViewResult custom    halaman hasil tampil (membawa preferensi)
 *
 * Aturan data: nama dan email tidak pernah masuk ke parameter event.
 *
 * Tips pengujian: di DevTools > Console, centang "Preserve log" supaya event
 * StartQuiz dan Lead tidak hilang saat pindah halaman.
 */

const PIXEL_ID = ""; // Isi dengan Pixel ID asli nanti. Kosong = mode demo.

const Tracking = (function () {
  const modeDemo = !PIXEL_ID;
  const KUNCI_TERLARANG = ["nama", "name", "email", "em", "fn", "ln", "ph", "phone"];

  /** Buang parameter yang berpotensi membawa data pribadi. */
  function bersihkan(params) {
    const hasil = {};
    Object.keys(params || {}).forEach((kunci) => {
      if (!KUNCI_TERLARANG.includes(kunci.toLowerCase())) hasil[kunci] = params[kunci];
    });
    return hasil;
  }

  /** Kode dasar Meta Pixel, hanya dipasang kalau PIXEL_ID sudah diisi. */
  function pasangPixel() {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0";
      n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("init", PIXEL_ID);
  }

  function kirim(jenis, namaEvent, params) {
    const data = bersihkan(params);
    if (modeDemo) {
      console.log("[demo] " + namaEvent, data);
      return;
    }
    if (typeof window.fbq === "function") window.fbq(jenis, namaEvent, data);
  }

  if (!modeDemo) pasangPixel();

  return {
    modeDemo,
    pageView() { kirim("track", "PageView", {}); },
    /** Standard event, contoh: Lead */
    standar(namaEvent, params) { kirim("track", namaEvent, params); },
    /** Custom event, contoh: StartQuiz, ViewResult */
    custom(namaEvent, params) { kirim("trackCustom", namaEvent, params); },
  };
})();

Tracking.pageView();

/* LP-01: elemen dengan atribut data-event memicu custom event satu kali per klik. */
document.addEventListener("click", function (e) {
  const el = e.target.closest("[data-event]");
  if (el) Tracking.custom(el.getAttribute("data-event"));
});
