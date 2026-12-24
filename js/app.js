// app.js: menentukan layar dari alamat (#/beranda, #/tambah/2, ...) lalu menampilkannya.
// Tiap layar punya: judul, html(param), dan bila perlu pasang(akar, param) serta jaga(param, tanya).
const App = (() => {
  const LAYAR = {
    masuk: LayarAkun.masuk,
    daftar: LayarAkun.daftar,
    beranda: LayarBeranda,
    jadwal: LayarJadwal,
    tambah: LayarTambah.wizard,
    tersimpan: LayarTambah.tersimpan,
    'tindak-lanjut': LayarTindakLanjut,
    pengaturan: LayarPengaturan.menu,
    'pengaturan/pengingat': LayarPengaturan.pengingat
  };
  const TANPA_AKUN = ['masuk', 'daftar'];
  const akar = document.getElementById('app');
  let alamatLama;

  const buka = (alamat, ganti) => {
    if (location.hash === alamat) gambar();
    else if (ganti) location.replace(alamat);
    else location.hash = alamat;
  };

  function gambar() {
    const [jalur, tanya] = location.hash.slice(2).split('?');
    const [nama, param] = jalur.split('/');
    const layar = LAYAR[jalur] || LAYAR[nama];
    const punyaAkun = !!Toko.akunAktif();

    // Penjaga: layar tak dikenal atau butuh akun dialihkan.
    if (!layar) return buka(punyaAkun ? '#/beranda' : '#/masuk', true);
    if (punyaAkun === TANPA_AKUN.includes(nama)) return buka(punyaAkun ? '#/beranda' : '#/masuk', true);
    const alih = layar.jaga?.(param, new URLSearchParams(tanya));
    if (alih) return buka(alih, true);

    const pindah = alamatLama !== location.hash;
    alamatLama = location.hash;
    if (pindah) {
      document.querySelectorAll('dialog').forEach(d => d.close());
      if (nama !== 'tambah') LayarTambah.buang();
      if (jalur !== 'pengaturan/pengingat') LayarPengaturan.buang();
    }

    const fokus = document.activeElement?.id;
    akar.innerHTML = layar.html(param);
    akar.classList.toggle('pindah', pindah);
    document.title = `${layar.judul} · RutinKu`;
    UI.pasangUmum(akar);
    layar.pasang?.(akar, param);
    if (pindah) { scrollTo(0, 0); akar.querySelector('h1')?.focus({ preventScroll: true }); }
    else if (fokus) document.getElementById(fokus)?.focus({ preventScroll: true });
  }

  // Tiap 15 detik: cek pengingat. Beranda digambar ulang tiap menit supaya hitung mundurnya benar.
  let menit = Waktu.menitSekarang();
  function detak() {
    Pengingat.periksa();
    if (menit === Waktu.menitSekarang()) return;
    menit = Waktu.menitSekarang();
    if (location.hash === '#/beranda' && !document.querySelector('dialog')) gambar();
  }

  LayarPengaturan.pakaiTema(Toko.tema());
  addEventListener('hashchange', gambar);
  setInterval(detak, 15000);
  document.addEventListener('DOMContentLoaded', () => { gambar(); Pengingat.periksa(); });

  return { buka, gambar };
})();
