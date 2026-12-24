// tambah-jadwal.js: fitur Tambah Jadwal, empat langkah sampai tersimpan (C.2).
const LayarTambah = (() => {
  let draf = null;      // isian yang sedang dikerjakan
  let terakhir = null;  // jadwal yang baru disimpan, untuk layar "Jadwal tersimpan"

  // Jadwal baru memakai nilai awal dari Preferensi pengingat.
  function drafBaru(tanggal = Waktu.hariIni()) {
    const p = Toko.preferensi();
    return {
      id: Toko.idBaru(), judul: '', tanggal, mulai: '09:00', selesai: '10:00', kategori: 'Akademik', tag: '', prioritas: 'Sedang',
      ulang: 'tidak', hari: [Waktu.hariKe(tanggal)], perjalanan: true,
      durasiPersiapan: p.durasiPersiapan, durasiPerjalanan: p.durasiPerjalanan, pengingat: p.pengingat, catatan: ''
    };
  }
  const mulaiBaru = tanggal => { draf = drafBaru(tanggal); };
  const ubah = jadwal => { draf = { ...structuredClone(jadwal), lama: true }; App.buka('#/tambah/1'); };

  function validasi(d) {
    const galat = {};
    if (!d.judul.trim()) galat.judul = 'Judul wajib diisi.';
    if (!d.tanggal) galat.tanggal = 'Tanggal wajib diisi.';
    else if (d.tanggal < '2000-01-01') galat.tanggal = 'Periksa tahunnya.';
    if (!d.mulai) galat.mulai = 'Jam mulai wajib diisi.';
    if (!d.selesai) galat.selesai = 'Jam selesai wajib diisi.';
    else if (d.mulai && d.selesai <= d.mulai) galat.selesai = 'Harus setelah jam mulai.';
    return galat;
  }

  const teksJam = d => `${d.mulai}–${d.selesai}`;
  function penjelasan(d) {
    const t = Waktu.hitungPengingat(d);
    if (!d.perjalanan) return d.pengingat ? `Tanpa perjalanan. Pengingat muncul ${d.pengingat} menit sebelum mulai.` : 'Tanpa perjalanan. Pengingat muncul saat kegiatan mulai.';
    return `Mulai ${d.mulai} − ${d.durasiPerjalanan} menit = berangkat ${t[1].jam}. Dikurangi persiapan ${d.durasiPersiapan} menit = ${t[0].jam}${t[0].kemarin ? ' di hari sebelumnya' : ''}.`;
  }
  const kartuHasil = d => html`
    <section class="utama hasil" aria-live="polite"><span class="label-kecil">${UI.ikon('sparkles', 16)}HASIL HITUNG OTOMATIS</span>${UI.garisWaktu(Waktu.hitungPengingat(d))}<small>${penjelasan(d)}</small></section>`;

  const LANGKAH = [
    { nama: 'Informasi', isi: d => html`
      ${UI.kolom({ id: 'judul', label: 'Judul', gambar: 'notebook-pen', nilai: d.judul, contoh: 'Misalnya: Kuliah Desain', maks: 60 })}
      ${UI.kolom({ id: 'tanggal', label: 'Tanggal', gambar: 'calendar', jenis: 'date', nilai: d.tanggal, bantuan: d.tanggal && Waktu.lengkap(d.tanggal) })}
      <div class="dua">${UI.kolom({ id: 'mulai', label: 'Jam mulai', gambar: 'clock', jenis: 'time', nilai: d.mulai })}${UI.kolom({ id: 'selesai', label: 'Jam selesai', gambar: 'clock', jenis: 'time', nilai: d.selesai })}</div>
      <div class="bidang"><span>Kategori</span><div class="chips">${Object.entries(KATEGORI).map(([k, v]) => UI.chip(k, { gambar: v.ikon, aktif: d.kategori === k, data: 'kategori' }))}</div></div>
      ${UI.kolom({ id: 'tag', label: 'Tag (opsional)', gambar: 'tag', nilai: d.tag, contoh: 'Misalnya: desain', maks: 24, wajib: false })}
      <div class="bidang"><span>Prioritas</span>${UI.segmen({ nama: 'prioritas', label: 'Prioritas', aktif: d.prioritas, opsi: ['Rendah', 'Sedang', 'Tinggi'].map(p => [p, p]) })}</div>` },

    { nama: 'Pengulangan', isi: d => html`
      <div><h2>Apakah jadwal ini berulang?</h2><p>Opsional. Kamu bisa mengubahnya nanti.</p></div>
      ${UI.pilihan({ nama: 'ulang', nilai: 'tidak', judul: 'Tidak berulang', sub: `Hanya ${Waktu.lengkap(d.tanggal)}`, aktif: d.ulang === 'tidak' })}
      ${UI.pilihan({ nama: 'ulang', nilai: 'harian', judul: 'Harian', sub: 'Setiap hari pada jam yang sama', aktif: d.ulang === 'harian' })}
      ${UI.pilihan({ nama: 'ulang', nilai: 'mingguan', judul: 'Mingguan', sub: 'Pilih hari di bawah', aktif: d.ulang === 'mingguan' })}
      ${d.ulang === 'mingguan' && html`<div class="bidang"><span>Ulangi setiap</span><div class="hari">${Waktu.HARI_PENDEK.map((h, i) => html`<button type="button" id="hari-${i}" data-hari="${i}" aria-label="${Waktu.HARI[i]}" aria-pressed="${String(d.hari.includes(i))}">${h}</button>`)}</div></div>`}
      <p class="rangkum">${UI.ikon('repeat', 18)}${Waktu.teksUlang(d)}, ${teksJam(d)}</p>` },

    { nama: 'Perjalanan dan pengingat', isi: d => html`
      <div><h2>Perlu perjalanan?</h2><p>Isi durasi sendiri; RutinKu menghitung waktunya.</p></div>
      ${UI.segmen({ nama: 'perjalanan', label: 'Perlu perjalanan?', aktif: d.perjalanan ? 'ya' : 'tidak', opsi: [['ya', 'Ya'], ['tidak', 'Tidak']] })}
      ${d.perjalanan
        ? html`${UI.stepper({ id: 'durasiPersiapan', label: 'Durasi persiapan', nilai: d.durasiPersiapan, gambar: 'backpack', warna: 'amber' })}${UI.stepper({ id: 'durasiPerjalanan', label: 'Durasi perjalanan', nilai: d.durasiPerjalanan, gambar: 'car', warna: 'brand' })}`
        : html`<h3>Ingatkan saya</h3>${UI.pilihanPengingat(d.pengingat, sendiri(d))}`}
      ${kartuHasil(d)}` },

    { nama: 'Bahan diskusi', isi: d => {
      const t = Waktu.hitungPengingat(d), k = KATEGORI[d.kategori];
      return html`
      <div><h2>Bahan diskusi</h2><p>Opsional. Catat hal yang ingin dibahas sebelum acara.</p></div>
      <div class="bidang"><label for="catatan">Catatan</label><textarea id="catatan" rows="4" maxlength="500" placeholder="Misalnya: tanya tenggat tugas kelompok">${d.catatan}</textarea></div>
      <section class="kartu ringkasan"><h3>Ringkasan jadwal</h3>
        <div>${UI.ubin(k.ikon, k.warna, 38)}<span><b>${d.judul}</b><small>${Waktu.teksUlang(d)}, ${teksJam(d)}</small></span></div>
        <div>${UI.ubin('tag', 'iris', 38)}<span><b>${d.kategori}${d.tag && ` · #${bersihTag(d.tag)}`}</b><small>Prioritas ${d.prioritas.toLowerCase()}</small></span></div>
        <div>${UI.ubin('alarm', 'amber', 38)}<span><b>${t[0].label} ${UI.jamTitik(t[0])}</b><small>${d.perjalanan ? html`Berangkat ${UI.jamTitik(t[1])}` : 'Tanpa perjalanan'}</small></span></div>
      </section>`;
    } }
  ];

  const sendiri = d => d.aturSendiri ?? ![0, 10].includes(d.pengingat);
  const bersihTag = t => t.trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase();

  function simpan() {
    const { lama, aturSendiri, ...jadwal } = draf;
    jadwal.judul = jadwal.judul.trim();
    jadwal.tag = bersihTag(jadwal.tag);
    jadwal.catatan = jadwal.catatan.trim();
    if (!Toko.simpanJadwal(jadwal)) return;
    terakhir = jadwal;
    draf = null;
    App.buka('#/tersimpan', true);
  }

  const wizard = {
    judul: 'Tambah jadwal',
    // Langkah 2 sampai 4 hanya bisa dibuka bila langkah 1 sudah benar.
    jaga(langkah) {
      if (!LANGKAH[langkah - 1]) return '#/tambah/1';
      if (!draf) mulaiBaru();
      return langkah > 1 && Object.keys(validasi(draf)).length ? '#/tambah/1' : null;
    },
    html(nomor) {
      const n = Number(nomor), langkah = LANGKAH[n - 1];
      const kembali = n > 1 ? `#/tambah/${n - 1}` : draf.lama ? '#/jadwal/daftar' : '#/beranda';
      return html`
        <main class="layar dengan-aksi">
          ${UI.barJudul(draf.lama ? 'Ubah jadwal' : 'Tambah jadwal', kembali)}
          <div class="progres"><div>${LANGKAH.map((_, i) => html`<i class="${i < n && 'aktif'}"></i>`)}</div><small>Langkah ${n} dari 4 · ${langkah.nama}</small></div>
          <form class="isian" id="form-langkah" novalidate>${langkah.isi(draf)}</form>
        </main>
        <footer class="aksi-bawah">
          <button class="tombol primer" type="submit" form="form-langkah" id="lanjut">${n < 4 ? 'Lanjut' : 'Simpan'}${UI.ikon(n < 4 ? 'arrow-right' : 'check')}</button>
          ${UI.tombol(n === 1 ? 'Batal' : 'Kembali', { jenis: 'polos', href: kembali })}
        </footer>`;
    },
    pasang(akar, nomor) {
      const n = Number(nomor), form = akar.querySelector('form');
      const ganti = perubahan => { Object.assign(draf, perubahan); App.gambar(); };

      UI.pada(akar, 'input, textarea', 'input', (e, el) => {
        draf[el.id] = el.value;
        if (el.id === 'tanggal') {
          if (el.value && draf.ulang !== 'mingguan') draf.hari = [Waktu.hariKe(el.value)];
          const teks = akar.querySelector('#tanggal-bantuan');
          teks.dataset.asli = teks.textContent = el.value ? Waktu.lengkap(el.value) : '';
        }
      });
      UI.pada(akar, '[data-kategori]', 'click', (e, b) => ganti({ kategori: b.dataset.kategori }));
      UI.pada(akar, '[data-prioritas]', 'click', (e, b) => ganti({ prioritas: b.dataset.prioritas }));
      UI.pada(akar, '[data-ulang]', 'click', (e, b) => ganti({ ulang: b.dataset.ulang }));
      UI.pada(akar, '[data-perjalanan]', 'click', (e, b) => ganti({ perjalanan: b.dataset.perjalanan === 'ya' }));
      UI.pada(akar, '[data-hari]', 'click', (e, b) => {
        const h = Number(b.dataset.hari), sisa = draf.hari.filter(x => x !== h);
        if (!draf.hari.includes(h)) ganti({ hari: [...draf.hari, h].sort() });
        else if (sisa.length) ganti({ hari: sisa });
        else UI.pesan('Pilih minimal satu hari.', 'galat');
      });
      LayarPengaturan.pasangDurasi(akar, draf, ganti);

      form.addEventListener('submit', e => {
        e.preventDefault();
        if (n === 1 && !UI.periksa(form, validasi(draf))) return;
        if (n < 4) App.buka(`#/tambah/${n + 1}`); else simpan();
      });
    }
  };

  const tersimpan = {
    judul: 'Jadwal tersimpan',
    jaga: () => terakhir ? null : '#/jadwal/daftar',
    html() {
      const j = terakhir, t = Waktu.hitungPengingat(j), k = KATEGORI[j.kategori];
      return html`
        <main class="layar dengan-aksi tersimpan">
          <div class="konfeti" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => html`<i style="--i:${i}"></i>`)}</div>
          <div class="halo besar"><span><i>${UI.ikon('check', 44)}</i></span></div>
          <h1 tabindex="-1">Jadwal tersimpan</h1>
          <p>${j.perjalanan ? html`Pengingat persiapan ${UI.jamTitik(t[0])}, berangkat ${UI.jamTitik(t[1])}.` : html`Pengingat ${UI.jamTitik(t[0])}.`} Pengingat muncul selama RutinKu dibuka.</p>
          <section class="kartu ringkasan">
            <div>${UI.ubin(k.ikon, k.warna, 46)}<span><b>${j.judul}</b><small>${Waktu.teksUlang(j)}, ${teksJam(j)}</small></span></div>
            <ol class="tiga">${t.map(x => html`<li><small>${x.label}</small><b>${UI.jamTitik(x)}</b></li>`)}</ol>
          </section>
        </main>
        <footer class="aksi-bawah">${UI.tombol('Lihat jadwal', { gambar: 'calendar', href: Waktu.pertamaKali(j) ? '#/jadwal/daftar' : `#/jadwal/bulan?t=${j.tanggal}` })}${UI.tombol('Tambah jadwal lain', { jenis: 'polos', href: '#/tambah/1' })}</footer>`;
    }
  };

  return { wizard, tersimpan, mulaiBaru, ubah, buang: () => { draf = null; }, lupakan: () => { draf = terakhir = null; } };
})();
