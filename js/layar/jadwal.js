// jadwal.js: fitur Lihat Jadwal, yaitu daftar serta kalender hari, minggu, dan bulan (C.3).
const LayarJadwal = (() => {
  let saring = 'Semua';
  let dipilih = Waktu.hariIni(); // tanggal yang sedang dibuka di kalender

  const warna = j => `w-${KATEGORI[j.kategori].warna}`;
  const angka = t => Waktu.keTanggal(t).getDate();
  const titikAcara = acara => html`<span class="titik">${acara.slice(0, 3).map(j => html`<i class="${warna(j)}"></i>`)}</span>`;

  // ---------- bulan ----------
  function tampilBulan(jadwal) {
    const bulan = dipilih.slice(0, 7), hariIni = Waktu.hariIni();
    return html`
      <section class="kartu kalender" aria-label="Kalender ${Waktu.namaBulan(dipilih)}">
        ${navigasi(Waktu.namaBulan(dipilih), 'bulan')}
        <div class="kotak-hari nama">${Waktu.HARI_PENDEK.map(h => html`<small>${h}</small>`)}</div>
        <div class="kotak-hari">${Waktu.kotakBulan(dipilih).map(t => {
          const acara = Waktu.padaTanggal(jadwal, t);
          return html`<button type="button" id="tgl-${t}" data-pilih="${t}" class="${t.slice(0, 7) !== bulan && 'luar'} ${t === hariIni && 'kini'}"
            aria-pressed="${String(t === dipilih)}" aria-label="${Waktu.panjang(t)}, ${acara.length} kegiatan"><b>${angka(t)}</b>${titikAcara(acara)}</button>`;
        })}</div>
      </section>
      ${acaraTanggal(jadwal)}`;
  }

  // ---------- minggu ----------
  function tampilMinggu(jadwal) {
    const senin = Waktu.awalMinggu(dipilih), minggu = Waktu.tambahHari(senin, 6);
    const rentang = senin.slice(0, 7) === minggu.slice(0, 7) ? `${angka(senin)}–${angka(minggu)} ${Waktu.namaBulan(senin)}` : `${angka(senin)} ${Waktu.namaBulan(senin).slice(0, 3)} – ${angka(minggu)} ${Waktu.namaBulan(minggu)}`;
    return html`
      <section class="kartu kalender">
        ${navigasi(rentang, 'minggu')}
        <div class="kotak-hari minggu">${Waktu.HARI_PENDEK.map((h, i) => {
          const t = Waktu.tambahHari(senin, i), acara = Waktu.padaTanggal(jadwal, t);
          return html`<button type="button" id="tgl-${t}" data-pilih="${t}" aria-pressed="${String(t === dipilih)}" aria-label="${Waktu.panjang(t)}, ${acara.length} kegiatan"><small>${h}</small><b>${angka(t)}</b><span class="batang">${acara.slice(0, 3).map(j => html`<i class="${warna(j)}"></i>`)}</span></button>`;
        })}</div>
      </section>
      ${acaraTanggal(jadwal)}`;
  }

  const acaraTanggal = jadwal => {
    const acara = Waktu.padaTanggal(jadwal, dipilih);
    return html`
      <div class="judul-baris" aria-live="polite"><h2>${Waktu.panjang(dipilih)}</h2><small>${acara.length} kegiatan</small></div>
      <div class="daftar">${acara.map(j => UI.kartuAcara(j, dipilih))}
        <button type="button" class="tombol putus" id="tambah-di-sini">${UI.ikon('plus', 18)}<span>Tambah di tanggal ini</span></button></div>`;
  };

  // ---------- hari ----------
  function tampilHari(jadwal) {
    const acara = Waktu.padaTanggal(jadwal, dipilih).map(j => ({ j, a: Waktu.keMenit(j.mulai), b: Waktu.keMenit(j.selesai), lajur: 0 }));
    const awal = Math.min(7, ...acara.map(x => Math.floor(x.a / 60))), akhir = Math.max(20, ...acara.map(x => Math.ceil(x.b / 60)));
    // Kegiatan yang bertabrakan ditaruh berdampingan.
    const ujung = [];
    for (const x of acara) { x.lajur = ujung.findIndex(b => b <= x.a); if (x.lajur < 0) x.lajur = ujung.length; ujung[x.lajur] = x.b; }
    const kini = Waktu.menitSekarang();
    return html`
      ${navigasi(Waktu.panjang(dipilih), 'hari')}
      <section class="kartu linimasa" style="--jam:${akhir - awal}">
        ${Array.from({ length: akhir - awal + 1 }, (_, i) => html`<small style="--y:${i}">${Waktu.keJam((awal + i) * 60)}</small>`)}
        <div class="bidang-acara">${acara.map(({ j, a, b, lajur }) => html`
          <button type="button" class="blok ${warna(j)}" data-acara="${j.id}" data-tanggal="${dipilih}" style="--y:${a / 60 - awal};--t:${(b - a) / 60};--l:${lajur};--n:${ujung.length}"><b>${j.judul}</b><small>${j.mulai}–${j.selesai}${j.perjalanan && ` · berangkat ${Waktu.hitungPengingat(j)[1].jam}`}</small></button>`)}
        </div>
        ${dipilih === Waktu.hariIni() && kini >= awal * 60 && kini <= akhir * 60 && html`<i class="kini" style="--y:${kini / 60 - awal}"></i>`}
      </section>
      ${!acara.length && html`<p class="kartu sepi">Tidak ada kegiatan di hari ini.</p>`}`;
  }

  // ---------- daftar ----------
  function tampilDaftar(jadwal) {
    const terpakai = jadwal.filter(j => saring === 'Semua' || j.kategori === saring);
    const hariIni = Waktu.hariIni();
    // Dua minggu ke depan, ditambah kemunculan pertama jadwal yang lebih jauh.
    const tanggal = new Set(Array.from({ length: 14 }, (_, i) => Waktu.tambahHari(hariIni, i)));
    terpakai.forEach(j => { const t = Waktu.pertamaKali(j); if (t) tanggal.add(t); });
    const grup = [...tanggal].sort().map(t => [t, Waktu.padaTanggal(terpakai, t)]).filter(([, a]) => a.length);
    return html`
      <div class="chips">${['Semua', ...Object.keys(KATEGORI)].map(k => UI.chip(k, { gambar: KATEGORI[k]?.ikon, aktif: saring === k, data: 'saring' }))}</div>
      ${grup.map(([t, acara]) => html`
        <h2 class="label-kecil">${[Waktu.relatif(t), Waktu.panjang(t)].filter(Boolean).join(' · ')}</h2>
        <div class="daftar">${acara.map(j => UI.kartuAcara(j, t, true))}</div>`)}
      ${!grup.length && UI.kosong({ gambar: 'calendar', judul: 'Belum ada jadwal', isi: saring === 'Semua' ? 'Tambah kegiatan rutinmu supaya muncul di sini.' : `Tidak ada jadwal ${saring} yang akan datang.`, aksi: UI.tombol('Tambah jadwal', { gambar: 'plus', href: '#/tambah/1' }) })}`;
  }

  const navigasi = (judul, satuan) => html`
    <div class="navigasi"><button type="button" class="bulat kecil" id="mundur" data-geser="-1" aria-label="${satuan} sebelumnya">${UI.ikon('chevron-left', 16)}</button><h2>${judul}</h2><button type="button" class="bulat kecil" id="maju" data-geser="1" aria-label="${satuan} berikutnya">${UI.ikon('chevron-right', 16)}</button></div>`;

  const TAMPILAN = { daftar: tampilDaftar, hari: tampilHari, minggu: tampilMinggu, bulan: tampilBulan };
  const GESER = { hari: n => Waktu.tambahHari(dipilih, n), minggu: n => Waktu.tambahHari(dipilih, 7 * n), bulan: n => Waktu.geserBulan(dipilih, n) };

  const layar = {
    judul: 'Jadwal',
    // ?t=tanggal dipakai sekali lalu dihapus, supaya tombol maju dan mundur tidak kembali ke tanggal itu.
    jaga(mode, tanya) {
      if (!TAMPILAN[mode]) return '#/jadwal/daftar';
      if (/^\d{4}-\d\d-\d\d$/.test(tanya.get('t'))) { dipilih = tanya.get('t'); history.replaceState(null, '', `#/jadwal/${mode}`); }
      return null;
    },
    html: mode => html`
      <main class="layar dengan-tab">
        ${UI.kepala('Jadwal', Waktu.namaBulan(mode === 'daftar' ? Waktu.hariIni() : dipilih))}
        ${UI.segmen({ label: 'Jenis tampilan', aktif: mode === 'daftar' ? 'daftar' : 'kalender', opsi: [['daftar', 'Daftar', '#/jadwal/daftar'], ['kalender', 'Kalender', '#/jadwal/hari']] })}
        ${mode !== 'daftar' && UI.segmen({ label: 'Rentang kalender', kecil: true, aktif: mode, opsi: ['hari', 'minggu', 'bulan'].map(m => [m, m[0].toUpperCase() + m.slice(1), `#/jadwal/${m}`]) })}
        ${TAMPILAN[mode](Toko.data().jadwal)}
      </main>
      ${UI.tabBar('Jadwal')}`,
    pasang(akar, mode) {
      UI.pada(akar, '[data-saring]', 'click', (e, b) => { saring = b.dataset.saring; App.gambar(); });
      UI.pada(akar, '[data-pilih]', 'click', (e, b) => { dipilih = b.dataset.pilih; App.gambar(); });
      UI.pada(akar, '[data-geser]', 'click', (e, b) => { dipilih = GESER[mode](Number(b.dataset.geser)); App.gambar(); });
      UI.pada(akar, '#tambah-di-sini', 'click', () => { LayarTambah.mulaiBaru(dipilih); App.buka('#/tambah/1'); });
      pasangDetail(akar);
    }
  };

  // ---------- lembar detail ----------
  const pasangDetail = akar => UI.pada(akar, '[data-acara]', 'click', (e, b) => bukaDetail(b.dataset.acara, b.dataset.tanggal));

  function bukaDetail(id, tanggal) {
    const d = Toko.data(), j = d.jadwal.find(x => x.id === id), k = KATEGORI[j.kategori];
    const tugas = d.tindakLanjut.filter(t => t.jadwalId === id && !t.selesai);
    UI.lembar(html`
      <div class="detail-judul">${UI.ubin(k.ikon, k.warna, 48)}<div><h2>${j.judul}</h2><small>${Waktu.lengkap(tanggal)}, ${j.mulai}–${j.selesai}</small></div></div>
      <section class="utama hasil">${UI.garisWaktu(Waktu.hitungPengingat(j))}</section>
      <p class="rangkum">${UI.ikon('repeat', 18)}${j.ulang === 'tidak' ? 'Tidak berulang' : Waktu.teksUlang(j)}${j.tag && ` · #${j.tag}`} · Prioritas ${j.prioritas.toLowerCase()}</p>
      ${j.catatan && html`<div class="catatan-isi"><h3>Bahan diskusi</h3><p>${j.catatan}</p></div>`}
      ${tugas.length > 0 && html`<div class="catatan-isi"><h3>Tindak lanjut</h3><p>${tugas.map(t => `• ${t.judul}`).join('\n')}</p></div>`}
      ${UI.tombol('Tambah tindak lanjut', { gambar: 'list-checks', id: 'detail-tugas' })}
      <div class="dua">${UI.tombol('Ubah', { jenis: 'sekunder', gambar: 'pencil', id: 'detail-ubah' })}${UI.tombol('Hapus', { jenis: 'bahaya', gambar: 'trash', id: 'detail-hapus' })}</div>
      <button type="button" class="tombol polos" data-tutup>Tutup</button>`, dialog => {
      UI.pada(dialog, '#detail-tugas', 'click', () => { dialog.close(); LayarTindakLanjut.bukaForm(id); });
      UI.pada(dialog, '#detail-ubah', 'click', () => { dialog.close(); LayarTambah.ubah(j); });
      UI.pada(dialog, '#detail-hapus', 'click', () => {
        dialog.close();
        UI.konfirmasi({
          gambar: 'trash', judul: 'Hapus jadwal ini?', ya: 'Hapus jadwal',
          isi: `${j.judul} akan hilang${j.ulang === 'tidak' ? '' : ' beserta semua pengulangannya'}. Tindak lanjutnya tetap ada.`,
          lanjut: () => { if (Toko.hapusJadwal(id)) { App.gambar(); UI.pesan('Jadwal dihapus.'); } }
        });
      });
    });
  }

  return { ...layar, pasangDetail };
})();
