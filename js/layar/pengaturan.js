// pengaturan.js: menu Pengaturan, tombol tema, dan fitur Preferensi Pengingat (C.5).
const LayarPengaturan = (() => {
  let draf = null; // preferensi yang sedang diubah, belum disimpan

  const tombolTema = () => html`
    <button type="button" class="tema" id="tema" role="switch" aria-checked="${String(Toko.tema() === 'gelap')}" aria-label="Mode gelap">
      <span class="bintang">${[1, 2, 3, 4, 5].map(i => html`<i class="b${i}"></i>`)}</span><span class="awan"></span><span class="benda"><i></i></span>
    </button>`;

  function pakaiTema(tema) {
    document.documentElement.dataset.tema = tema;
    document.querySelector('meta[name=theme-color]').content = tema === 'gelap' ? '#07120F' : '#F3F8F6';
  }

  const teksPengingat = p => p.pengingat ? `${p.pengingat} menit sebelum` : 'saat mulai';

  const menu = {
    judul: 'Pengaturan',
    html() {
      const a = Toko.akunAktif(), p = Toko.preferensi();
      const inisial = a.nama.split(/\s+/).slice(0, 2).map(k => k[0]).join('').toUpperCase();
      return html`
        <main class="layar dengan-tab">
          ${UI.kepala('Pengaturan', 'Akun & preferensi', tombolTema())}
          <section class="utama profil"><span class="avatar kaca-tipis">${inisial}</span><span class="utama-judul kecil"><b>${a.nama}</b><small>@${a.username} · ${a.email}</small></span></section>
          <h2 class="label-kecil">Pengingat</h2>
          <a class="kartu menu" href="#/pengaturan/pengingat">${UI.ubin('alarm', 'amber', 40)}<span><b>Preferensi pengingat</b><small>Persiapan ${p.durasiPersiapan} menit · perjalanan ${p.durasiPerjalanan} menit · ${teksPengingat(p)}</small></span>${UI.ikon('chevron-right', 18)}</a>
          <h2 class="label-kecil">Akun</h2>
          <button type="button" class="kartu menu bahaya" id="keluar">${UI.ubin('log-out', 'danger', 40)}<span><b>Keluar</b></span></button>
        </main>
        ${UI.tabBar('Pengaturan')}`;
    },
    pasang(akar) {
      UI.pada(akar, '#tema', 'click', (e, b) => {
        const tema = Toko.tema() === 'gelap' ? 'terang' : 'gelap';
        if (!Toko.simpanTema(tema)) return;
        b.setAttribute('aria-checked', String(tema === 'gelap')); // animasinya di CSS
        pakaiTema(tema);
      });
      UI.pada(akar, '#keluar', 'click', () => UI.konfirmasi({
        gambar: 'log-out', judul: 'Keluar dari RutinKu?', ya: 'Keluar',
        isi: 'Jadwal dan pengingatmu tetap tersimpan dan muncul lagi saat kamu masuk.',
        lanjut: () => { Toko.keluar(); LayarTambah.lupakan(); App.buka('#/masuk'); }
      }));
    }
  };

  const pengingat = {
    judul: 'Preferensi pengingat',
    html() {
      draf ??= Toko.preferensi();
      const sendiri = draf.aturSendiri ?? ![0, 10].includes(draf.pengingat);
      return html`
        <main class="layar dengan-aksi">
          ${UI.barJudul('Preferensi pengingat', '#/pengaturan')}
          <form class="isian" id="form-preferensi">
            <p>Nilai awal saat menambah jadwal baru. Tiap jadwal tetap bisa diubah.</p>
            ${UI.stepper({ id: 'durasiPersiapan', label: 'Durasi persiapan', nilai: draf.durasiPersiapan, gambar: 'backpack', warna: 'amber' })}
            ${UI.stepper({ id: 'durasiPerjalanan', label: 'Durasi perjalanan', nilai: draf.durasiPerjalanan, gambar: 'car', warna: 'brand' })}
            <h2 class="h3">Pengingat jadwal tanpa perjalanan</h2>
            ${UI.pilihanPengingat(draf.pengingat, sendiri)}
          </form>
        </main>
        <footer class="aksi-bawah"><button class="tombol primer" type="submit" form="form-preferensi" id="simpan-preferensi">Simpan${UI.ikon('check')}</button></footer>`;
    },
    pasang(akar) {
      pasangDurasi(akar, draf, perubahan => { Object.assign(draf, perubahan); App.gambar(); });
      akar.querySelector('form').addEventListener('submit', e => {
        e.preventDefault();
        const { aturSendiri, ...nilai } = draf;
        if (!Toko.simpanPreferensi(nilai)) return;
        App.buka('#/pengaturan');
        UI.pesan('Preferensi tersimpan. Dipakai saat menambah jadwal baru.');
      });
    }
  };

  // Tombol +/- dan pilihan pengingat. Dipakai juga di langkah 3 Tambah Jadwal.
  function pasangDurasi(akar, nilai, ganti) {
    UI.pada(akar, '[data-ubah]', 'click', (e, b) => {
      const kunci = b.dataset.ubah;
      ganti({ [kunci]: Math.min(180, Math.max(0, nilai[kunci] + Number(b.dataset.langkah))) });
    });
    UI.pada(akar, '[data-ingat]', 'click', (e, b) => ganti({
      mulai: { pengingat: 0, aturSendiri: false },
      sepuluh: { pengingat: 10, aturSendiri: false },
      sendiri: { pengingat: [0, 10].includes(nilai.pengingat) ? 15 : nilai.pengingat, aturSendiri: true }
    }[b.dataset.ingat]));
  }

  return { menu, pengingat, pasangDurasi, pakaiTema, buang: () => { draf = null; } };
})();
