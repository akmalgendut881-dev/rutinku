// komponen.js: potongan tampilan yang dipakai banyak layar (setara komponen di Figma).

// html`...` menyusun HTML dan otomatis mengamankan teks dari pengguna.
class Html { constructor(teks) { this.teks = teks; } toString() { return this.teks; } }
const amankan = n => String(n).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const jadiTeks = n => n instanceof Html ? n.teks : Array.isArray(n) ? n.map(jadiTeks).join('') : n === false || n == null ? '' : amankan(n);
const html = (potongan, ...isi) => new Html(potongan.reduce((hasil, p, i) => hasil + jadiTeks(isi[i - 1]) + p));

const KATEGORI = {
  Akademik: { warna: 'brand', ikon: 'book-open' },
  Kerja: { warna: 'amber', ikon: 'briefcase' },
  Personal: { warna: 'iris', ikon: 'heart' }
};

const UI = (() => {
  const ikon = (nama, ukuran = 20) => new Html(`<svg class="ikon" width="${ukuran}" height="${ukuran}" viewBox="0 0 24 24" aria-hidden="true">${IKON[nama]}</svg>`);
  const ubin = (nama, warna, ukuran = 42) => html`<span class="ubin w-${warna}" style="--s:${ukuran}px">${ikon(nama, Math.round(ukuran * 0.48))}</span>`;

  // ---------- tombol & isian ----------
  const tombol = (label, { jenis = 'primer', gambar, href, id, kirim } = {}) => {
    const isi = html`${gambar && ikon(gambar)}<span>${label}</span>`, tanda = id && html` id="${id}"`;
    return href
      ? html`<a class="tombol ${jenis}" href="${href}"${tanda}>${isi}</a>`
      : html`<button class="tombol ${jenis}" type="${kirim ? 'submit' : 'button'}"${tanda}>${isi}</button>`;
  };

  const kolom = ({ id, label, gambar, jenis = 'text', nilai = '', contoh = '', bantuan = '', lengkapi = 'off', maks = 80, wajib = true }) => html`
    <div class="kolom" data-kolom="${id}">
      <label for="${id}">${label}</label>
      <div class="kotak">
        ${ikon(gambar)}
        <input id="${id}" name="${id}" type="${jenis}" value="${nilai}" placeholder="${contoh}" autocomplete="${lengkapi}" maxlength="${maks}"
          aria-describedby="${id}-bantuan" ${wajib && 'aria-required=true'} ${jenis === 'text' && lengkapi !== 'name' && lengkapi !== 'off' && 'autocapitalize=none spellcheck=false'}>
        ${jenis === 'password' && html`<button class="intip" type="button" data-intip="${id}" aria-label="Tampilkan kata sandi" aria-pressed="false">${ikon('eye')}</button>`}
      </div>
      <p class="bantuan" id="${id}-bantuan" data-asli="${bantuan}">${bantuan}</p>
    </div>`;

  // Menandai isian yang salah: { idKolom: 'pesan' }. Mengembalikan true bila tidak ada yang salah.
  function periksa(akar, galat) {
    akar.querySelectorAll('[data-kolom]').forEach(k => tandai(k, galat[k.dataset.kolom]));
    const pertama = Object.keys(galat)[0];
    if (pertama) akar.querySelector('#' + pertama)?.focus();
    return !pertama;
  }
  function tandai(kolomnya, pesanGalat) {
    const input = kolomnya.querySelector('input'), bantuan = kolomnya.querySelector('.bantuan');
    kolomnya.classList.toggle('salah', !!pesanGalat);
    input.setAttribute('aria-invalid', !!pesanGalat);
    bantuan.textContent = pesanGalat || bantuan.dataset.asli;
  }

  const segmen = ({ nama, opsi, aktif, label, kecil }) => html`
    <div class="segmen ${kecil && 'kecil'}" role="group" aria-label="${label}">
      ${opsi.map(([nilai, teks, href]) => href
        ? html`<a href="${href}" ${nilai === aktif && 'aria-current=page'}>${teks}</a>`
        : html`<button type="button" id="${nama}-${nilai}" data-${nama}="${nilai}" aria-pressed="${String(nilai === aktif)}">${teks}</button>`)}
    </div>`;

  const chip = (label, { gambar, aktif, data, warna } = {}) => data
    ? html`<button type="button" class="chip ${aktif && 'aktif'}" id="chip-${label}" data-${data}="${label}" aria-pressed="${String(!!aktif)}">${gambar && ikon(gambar, 14)}${label}</button>`
    : html`<span class="chip w-${warna}">${gambar && ikon(gambar, 14)}${label}</span>`;

  const pilihan = ({ nama, nilai, judul, sub, aktif }) => html`
    <button type="button" class="pilihan" id="${nama}-${nilai}" data-${nama}="${nilai}" aria-pressed="${String(aktif)}">
      <span class="radio"></span><span><b>${judul}</b><small>${sub}</small></span>
    </button>`;

  const stepper = ({ id, label, nilai, gambar, warna }) => html`
    <div class="stepper" role="group" aria-label="${label}">
      ${ubin(gambar, warna)}
      <div><small>${label}</small><output id="${id}">${nilai} menit</output></div>
      <button type="button" class="bulat kecil" id="${id}-kurang" data-ubah="${id}" data-langkah="-5" aria-label="Kurangi ${label.toLowerCase()} 5 menit" ${nilai <= 0 && 'disabled'}>${ikon('minus', 16)}</button>
      <button type="button" class="bulat kecil isi" id="${id}-tambah" data-ubah="${id}" data-langkah="5" aria-label="Tambah ${label.toLowerCase()} 5 menit" ${nilai >= 180 && 'disabled'}>${ikon('plus', 16)}</button>
    </div>`;

  // Tiga pilihan pengingat untuk jadwal tanpa perjalanan, dipakai di Tambah Jadwal dan Preferensi.
  const pilihanPengingat = (menit, sendiri) => html`
    ${pilihan({ nama: 'ingat', nilai: 'mulai', judul: 'Saat mulai', sub: '0 menit sebelum', aktif: !sendiri && menit === 0 })}
    ${pilihan({ nama: 'ingat', nilai: 'sepuluh', judul: 'Sebelum mulai', sub: '10 menit sebelum', aktif: !sendiri && menit === 10 })}
    ${pilihan({ nama: 'ingat', nilai: 'sendiri', judul: 'Atur sendiri', sub: 'Tentukan jumlah menit', aktif: sendiri })}
    ${sendiri && stepper({ id: 'pengingat', label: 'Ingatkan sebelum mulai', nilai: menit, gambar: 'bell', warna: 'iris' })}`;

  // ---------- waktu & acara ----------
  const jamTitik = t => html`${t.jam}${t.kemarin && html`<sup>H-1</sup>`}`;
  const garisWaktu = titik => html`
    <ol class="garis-waktu">${titik.map(t => html`<li><b>${jamTitik(t)}</b><span>${t.label}</span></li>`)}</ol>`;

  const kartuAcara = (j, tanggal, denganWaktu) => {
    const titik = Waktu.hitungPengingat(j);
    return html`
      <button type="button" class="kartu acara w-${KATEGORI[j.kategori].warna}" data-acara="${j.id}" data-tanggal="${tanggal}">
        <span class="acara-baris">
          <span class="jam"><b>${j.mulai}</b><small>${j.selesai}</small></span>
          <i class="garis"></i>
          <span class="acara-isi"><b>${j.judul}</b><span class="meta">${chip(j.kategori, { gambar: KATEGORI[j.kategori].ikon, warna: KATEGORI[j.kategori].warna })}${j.tag && html`<small>#${j.tag}</small>`}</span></span>
          ${ikon('chevron-right', 18)}
        </span>
        ${denganWaktu && j.perjalanan && html`
          <span class="acara-waktu"><span>${ikon('alarm', 15)}${jamTitik(titik[0])} bersiap</span><span>${ikon('car', 15)}${jamTitik(titik[1])} berangkat</span></span>`}
      </button>`;
  };

  // ---------- kerangka layar ----------
  const kepala = (judul, sub, aksi) => html`
    <header class="kepala"><div><small>${sub}</small><h1 tabindex="-1">${judul}</h1></div>${aksi}</header>`;
  const barJudul = (judul, kembali) => html`
    <header class="bar-judul"><a class="bulat" href="${kembali}" aria-label="Kembali">${ikon('chevron-left')}</a><h1 tabindex="-1">${judul}</h1><span></span></header>`;

  const TAB = [['Beranda', 'home', '#/beranda'], ['Jadwal', 'calendar', '#/jadwal/daftar'], null, ['Tindak Lanjut', 'list-checks', '#/tindak-lanjut'], ['Pengaturan', 'settings', '#/pengaturan']];
  const tabBar = aktif => html`
    <nav class="tab-bar" aria-label="Menu utama">
      ${TAB.map(t => t
        ? html`<a href="${t[2]}" ${t[0] === aktif && 'aria-current=page'}><span>${ikon(t[1])}</span>${t[0]}</a>`
        : html`<a class="fab" href="#/tambah/1" aria-label="Tambah jadwal">${ikon('plus', 26)}</a>`)}
    </nav>`;

  const kosong = ({ gambar, judul, isi, aksi }) => html`
    <section class="kartu kosong"><div class="halo"><span><i>${ikon(gambar, 34)}</i></span></div><h2>${judul}</h2><p>${isi}</p>${aksi}</section>`;

  // ---------- lembar bawah & pesan singkat ----------
  function lembar(isi, pasang) {
    const d = document.createElement('dialog');
    d.className = 'lembar';
    d.innerHTML = html`<div class="lembar-isi"><span class="pegangan"></span>${isi}</div>`;
    document.body.append(d);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-tutup]')) d.close(); });
    pasangUmum(d);
    pasang?.(d);
    d.showModal();
    return d;
  }

  // Lembar pertanyaan sebelum tindakan yang tidak bisa dibatalkan.
  const konfirmasi = ({ gambar, judul, isi, ya, lanjut }) => lembar(html`
    <div class="tengah">${ubin(gambar, 'danger', 60)}<h2>${judul}</h2><p>${isi}</p></div>
    ${tombol(ya, { jenis: 'bahaya', gambar, id: 'ya' })}<button type="button" class="tombol polos" data-tutup>Batal</button>`,
    d => d.querySelector('#ya').addEventListener('click', () => { d.close(); lanjut(); }));

  let hapusPesan;
  function pesan(teks, jenis = 'sukses') {
    const wadah = document.getElementById('pesan');
    wadah.innerHTML = html`<div class="${jenis}">${ikon(jenis === 'galat' ? 'alert-triangle' : 'check', 18)}<span>${teks}</span></div>`;
    clearTimeout(hapusPesan);
    hapusPesan = setTimeout(() => { wadah.innerHTML = ''; }, 3500);
  }

  // Perilaku yang sama di semua layar: intip kata sandi dan hapus tanda salah saat diketik.
  function pasangUmum(akar) {
    pada(akar, '[data-intip]', 'click', (e, b) => {
      const input = akar.querySelector('#' + b.dataset.intip), tampil = input.type === 'password';
      input.type = tampil ? 'text' : 'password';
      b.setAttribute('aria-pressed', tampil);
    });
    pada(akar, '[data-kolom] input', 'input', (e, input) => tandai(input.closest('[data-kolom]')));
  }
  const pada = (akar, pemilih, kejadian, fn) => akar.querySelectorAll(pemilih).forEach(el => el.addEventListener(kejadian, e => fn(e, el)));

  return { ikon, ubin, tombol, kolom, periksa, segmen, chip, pilihan, stepper, pilihanPengingat, jamTitik, garisWaktu, kartuAcara, kepala, barJudul, tabBar, kosong, lembar, konfirmasi, pesan, pasangUmum, pada };
})();
