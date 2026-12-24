// beranda.js: kegiatan berikutnya, ringkasan tindak lanjut, dan agenda hari ini.
const LayarBeranda = (() => {
  // Kegiatan terdekat yang belum selesai dalam 14 hari ke depan.
  function berikutnya(jadwal) {
    const hariIni = Waktu.hariIni(), kini = Waktu.menitSekarang();
    for (let i = 0; i <= 14; i++) {
      const tanggal = Waktu.tambahHari(hariIni, i);
      const j = Waktu.padaTanggal(jadwal, tanggal).find(x => i > 0 || Waktu.keMenit(x.selesai) > kini);
      if (j) return { j, tanggal, menitKe: i * 1440 - kini }; // menitKe + menit acara = sisa waktu
    }
    return null;
  }

  function kartuUtama({ j, tanggal, menitKe }) {
    const titik = Waktu.hitungPengingat(j);
    const sisaMulai = Waktu.keMenit(j.mulai) + menitKe, sisaSelesai = Waktu.keMenit(j.selesai) + menitKe;
    const berlangsung = sisaMulai <= 0;
    const persen = Math.round(100 * (1 - sisaSelesai / (Waktu.keMenit(j.selesai) - Waktu.keMenit(j.mulai))));
    const tujuan = titik.find(t => t.menit + menitKe > 0);
    const hari = Waktu.relatif(tanggal) || Waktu.panjang(tanggal);
    return html`
      <button type="button" class="utama" data-acara="${j.id}" data-tanggal="${tanggal}">
        <span class="baris"><span class="chip-kaca">${UI.ikon('sparkles', 14)}${berlangsung ? 'SEDANG BERLANGSUNG' : 'KEGIATAN BERIKUTNYA'}</span><span class="chip-kaca">${UI.ikon(KATEGORI[j.kategori].ikon, 14)}${j.kategori}</span></span>
        <span class="utama-judul"><b>${j.judul}</b><small>${hari}, ${j.mulai}–${j.selesai}</small></span>
        ${berlangsung
          ? html`<span class="lajur" role="img" aria-label="${persen}% berjalan"><i style="width:${persen}%"></i></span>`
          : UI.garisWaktu(titik)}
        <span class="pil">${UI.ikon(berlangsung ? 'clock' : j.perjalanan ? 'car' : 'bell', 18)}<b>${berlangsung ? `Selesai ${Waktu.lama(sisaSelesai)} lagi` : `${tujuan.label} ${Waktu.lama(tujuan.menit + menitKe)} lagi`}</b><i>${UI.ikon('arrow-right', 16)}</i></span>
      </button>`;
  }

  const stripMinggu = jadwal => {
    const hariIni = Waktu.hariIni(), senin = Waktu.awalMinggu(hariIni);
    return html`<div class="strip">${Waktu.HARI_PENDEK.map((h, i) => {
      const t = Waktu.tambahHari(senin, i), acara = Waktu.padaTanggal(jadwal, t);
      return html`<a href="#/jadwal/hari?t=${t}" class="${t === hariIni && 'aktif'}" aria-label="${Waktu.panjang(t)}, ${acara.length} kegiatan">
        <small>${h}</small><b>${Waktu.keTanggal(t).getDate()}</b><span class="titik">${acara.slice(0, 3).map(j => html`<i class="w-${KATEGORI[j.kategori].warna}"></i>`)}</span></a>`;
    })}</div>`;
  };

  return {
    judul: 'Beranda',
    html() {
      const akun = Toko.akunAktif(), { jadwal, tindakLanjut } = Toko.data();
      const hariIni = Waktu.hariIni(), agenda = Waktu.padaTanggal(jadwal, hariIni), lanjut = berikutnya(jadwal);
      const selesai = tindakLanjut.filter(t => t.selesai).length, belum = tindakLanjut.length - selesai;
      return html`
        <main class="layar dengan-tab">
          <header class="sapa"><span class="avatar">${akun.nama[0].toUpperCase()}</span><div><small>${Waktu.panjang(hariIni)}</small><h1 tabindex="-1">Halo, ${akun.nama.split(' ')[0]}</h1></div></header>
          ${stripMinggu(jadwal)}
          ${lanjut && kartuUtama(lanjut)}
          ${tindakLanjut.length > 0 && html`
            <a class="kartu ringkas" href="#/tindak-lanjut">${UI.ubin('list-checks', 'brand', 40)}
              <span><b>${belum ? `${belum} tindak lanjut belum selesai` : 'Semua tindak lanjut selesai'}</b><span class="lajur terang"><i style="width:${100 * selesai / tindakLanjut.length}%"></i></span></span>
              <small>${selesai} / ${tindakLanjut.length}</small></a>`}
          ${lanjut || agenda.length ? html`
            <div class="judul-baris"><h2>Agenda hari ini</h2><a href="#/jadwal/daftar">Lihat jadwal</a></div>
            ${agenda.length ? html`<div class="daftar">${agenda.map(j => UI.kartuAcara(j, hariIni))}</div>` : html`<p class="kartu sepi">Tidak ada kegiatan hari ini.</p>`}`
          : UI.kosong({ gambar: 'calendar', judul: 'Belum ada agenda hari ini', isi: 'Tambah jadwal pertamamu, lalu RutinKu mengingatkan tepat waktu.', aksi: UI.tombol('Tambah jadwal', { gambar: 'plus', href: '#/tambah/1' }) })}
        </main>
        ${UI.tabBar('Beranda')}`;
    },
    pasang: akar => LayarJadwal.pasangDetail(akar)
  };
})();
