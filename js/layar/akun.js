// akun.js: fitur Akun, yaitu layar Masuk dan Buat Akun (C.1).
const LayarAkun = (() => {
  const POLA_USERNAME = /^[a-z0-9._]{3,20}$/;
  const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Mengembalikan pesan salah per kolom; objek kosong berarti semua isian benar.
  function validasiDaftar({ nama, username, email, sandi }) {
    const galat = {};
    if (!nama) galat.nama = 'Nama wajib diisi.';
    if (!POLA_USERNAME.test(username)) galat.username = 'Pakai 3–20 huruf kecil, angka, titik, atau garis bawah.';
    else if (username === 'demo' || Toko.cariAkun(username)) galat.username = 'Username ini sudah dipakai.';
    if (!POLA_EMAIL.test(email)) galat.email = 'Tulis email yang benar, misalnya nama@contoh.id.';
    if (sandi.length < 8) galat.sandi = 'Kata sandi minimal 8 karakter.';
    return galat;
  }

  const bacaForm = form => {
    const isi = Object.fromEntries(new FormData(form));
    for (const k of ['nama', 'username', 'email']) if (k in isi) isi[k] = isi[k].trim();
    if (isi.username) isi.username = isi.username.toLowerCase();
    return isi;
  };

  // Mencegah tombol ditekan dua kali selama kata sandi diproses.
  const kirim = (form, proses) => form.addEventListener('submit', async e => {
    e.preventDefault();
    const tombol = form.querySelector('[type=submit]');
    if (tombol.disabled) return;
    tombol.disabled = true;
    try { await proses(bacaForm(form)); }
    catch { UI.pesan('Akun butuh koneksi aman. Buka RutinKu lewat https atau localhost.', 'galat'); }
    finally { tombol.disabled = false; }
  });

  const daftar = {
    judul: 'Buat Akun',
    html: () => html`
      <main class="layar akun">
        <a class="bulat" href="#/masuk" aria-label="Kembali">${UI.ikon('chevron-left')}</a>
        <div class="akun-judul"><h1 tabindex="-1">Buat Akun</h1><p>Mulai atur rutinitasmu dalam satu menit.</p></div>
        <form class="kartu kaca" novalidate>
          ${UI.kolom({ id: 'nama', label: 'Nama lengkap', gambar: 'user', contoh: 'Masukkan nama lengkap', lengkapi: 'name' })}
          ${UI.kolom({ id: 'username', label: 'Username', gambar: 'user', contoh: 'Buat username', lengkapi: 'username', maks: 20 })}
          ${UI.kolom({ id: 'email', label: 'Email', gambar: 'mail', jenis: 'email', contoh: 'nama@contoh.id', lengkapi: 'email' })}
          ${UI.kolom({ id: 'sandi', label: 'Kata sandi', gambar: 'lock', jenis: 'password', contoh: 'Minimal 8 karakter', lengkapi: 'new-password' })}
          ${UI.tombol('Buat Akun', { kirim: true, id: 'tombol-daftar' })}
        </form>
        <p class="catatan">Ini versi uji. Akun hanya tersimpan di peramban ini, jadi jangan pakai kata sandi aslimu.</p>
        <p class="kaki">Sudah punya akun? <a href="#/masuk">Masuk</a></p>
      </main>`,
    pasang(akar) {
      const form = akar.querySelector('form');
      kirim(form, async isi => {
        if (!UI.periksa(form, validasiDaftar(isi))) return;
        if (!await Toko.buatAkun(isi)) return;
        Toko.masuk(isi.username);
        App.buka('#/beranda');
        UI.pesan(`Akun dibuat. Halo, ${isi.nama.split(' ')[0]}!`);
      });
    }
  };

  const masuk = {
    judul: 'Masuk',
    html: () => html`
      <main class="layar akun">
        <img class="logo" src="aset/logo.svg" alt="Logo RutinKu" width="64" height="64">
        <div class="akun-judul"><h1 class="display" tabindex="-1">Masuk Dulu Yuk!</h1><p>Lanjutkan rutinitasmu hari ini.</p></div>
        <form class="kartu kaca" novalidate>
          ${UI.kolom({ id: 'username', label: 'Username', gambar: 'user', contoh: 'Username kamu', lengkapi: 'username', maks: 20 })}
          ${UI.kolom({ id: 'sandi', label: 'Kata sandi', gambar: 'lock', jenis: 'password', contoh: 'Kata sandi', lengkapi: 'current-password' })}
          <label class="centang-baris"><input type="checkbox" class="centang" name="tetap" checked> Tetap masuk di perangkat ini</label>
          ${UI.tombol('Masuk', { kirim: true })}
        </form>
        <div class="pemisah">atau lihat-lihat dulu</div>
        ${UI.tombol('Coba akun demo', { jenis: 'sekunder', gambar: 'sparkles', id: 'demo' })}
        <p class="kaki">Belum punya akun? <a href="#/daftar">Buat Akun</a></p>
      </main>`,
    pasang(akar) {
      const form = akar.querySelector('form');
      kirim(form, async ({ username, sandi, tetap }) => {
        if (!await Toko.cocokkan(username, sandi)) return UI.periksa(form, { sandi: 'Username atau kata sandi salah.' });
        Toko.masuk(username, !!tetap);
        App.buka('#/beranda');
      });
      akar.querySelector('#demo').addEventListener('click', () => { if (Toko.masukDemo()) App.buka('#/beranda'); });
    }
  };

  return { daftar, masuk };
})();
