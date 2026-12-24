// tindak-lanjut.js: fitur Tindak Lanjut, yaitu tugas yang muncul setelah kegiatan (C.4).
const LayarTindakLanjut = (() => {
  let tampil = 'belum';

  // Warna tenggat: merah bila lewat, kuning bila hari ini atau besok.
  function tenggat(t) {
    const sisa = Waktu.selisihHari(Waktu.hariIni(), t.tenggat);
    const teks = Waktu.relatif(t.tenggat) || Waktu.panjang(t.tenggat);
    if (t.selesai) return html`<span class="chip w-netral">${UI.ikon('calendar', 13)}${teks}</span>`;
    if (sisa < 0) return html`<span class="chip w-danger">${UI.ikon('alert-triangle', 13)}Terlambat · ${teks}</span>`;
    return html`<span class="chip w-${sisa <= 1 ? 'amber' : 'netral'}">${UI.ikon('calendar', 13)}${teks}</span>`;
  }

  const kartuTugas = (t, jadwal) => {
    const asal = jadwal.find(j => j.id === t.jadwalId);
    return html`
      <li class="kartu tugas ${t.selesai && 'selesai'}">
        <input type="checkbox" class="centang" id="tugas-${t.id}" data-selesai="${t.id}" ${t.selesai && 'checked'}>
        <label for="tugas-${t.id}"><b>${t.judul}</b>${asal && html`<small>${UI.ikon('link', 14)}${asal.judul}</small>`}${tenggat(t)}</label>
        <button type="button" class="bulat kecil datar" data-hapus="${t.id}" aria-label="Hapus ${t.judul}">${UI.ikon('trash', 16)}</button>
      </li>`;
  };

  // Lembar "Tambah tindak lanjut". jadwalId terisi bila dibuka dari detail jadwal.
  function bukaForm(jadwalId = '') {
    const { jadwal } = Toko.data();
    UI.lembar(html`
      <h2>Tambah tindak lanjut</h2>
      <form class="isian" novalidate>
        ${UI.kolom({ id: 'tugas', label: 'Tugas', gambar: 'notebook-pen', contoh: 'Misalnya: kirim notula rapat' })}
        ${UI.kolom({ id: 'tenggat', label: 'Tenggat', gambar: 'calendar', jenis: 'date', nilai: Waktu.tambahHari(Waktu.hariIni(), 1) })}
        <div class="bidang"><label for="asal">Jadwal asal (opsional)</label><div class="kotak">${UI.ikon('link')}<select id="asal" name="asal"><option value="">Tanpa jadwal</option>${jadwal.map(j => html`<option value="${j.id}" ${j.id === jadwalId && 'selected'}>${j.judul}</option>`)}</select></div></div>
        ${UI.tombol('Simpan', { gambar: 'check', kirim: true, id: 'simpan-tugas' })}
        <button type="button" class="tombol polos" data-tutup>Batal</button>
      </form>`, dialog => {
      const form = dialog.querySelector('form');
      form.addEventListener('submit', e => {
        e.preventDefault();
        const isi = Object.fromEntries(new FormData(form)), galat = {};
        if (!isi.tugas.trim()) galat.tugas = 'Tugas wajib diisi.';
        if (!isi.tenggat) galat.tenggat = 'Tenggat wajib diisi.';
        if (!UI.periksa(form, galat)) return;
        if (!Toko.simpanTindakLanjut({ id: Toko.idBaru(), judul: isi.tugas.trim(), tenggat: isi.tenggat, jadwalId: isi.asal, selesai: false })) return;
        dialog.close();
        tampil = 'belum';
        App.buka('#/tindak-lanjut');
        UI.pesan('Tindak lanjut tersimpan.');
      });
    });
  }

  function isiDaftar(tugas, jadwal, semua) {
    if (tugas.length) return html`<ul class="daftar">${tugas.map(t => kartuTugas(t, jadwal))}</ul>`;
    if (!semua) return UI.kosong({ gambar: 'list-checks', judul: 'Belum ada tindak lanjut', isi: 'Catat tugas setelah kegiatan supaya tidak terlewat.' });
    return tampil === 'belum'
      ? UI.kosong({ gambar: 'check', judul: 'Semua tindak lanjut selesai', isi: 'Tidak ada tugas yang tertunda. Kerja bagus.' })
      : html`<p class="kartu sepi">Belum ada tugas yang selesai.</p>`;
  }

  const layar = {
    judul: 'Tindak Lanjut',
    html() {
      const { jadwal, tindakLanjut: semua } = Toko.data();
      const selesai = semua.filter(t => t.selesai), belum = semua.filter(t => !t.selesai);
      const persen = semua.length ? Math.round(100 * selesai.length / semua.length) : 0;
      const daftar = (tampil === 'belum' ? belum : selesai).sort((a, b) => a.tenggat.localeCompare(b.tenggat));
      return html`
        <main class="layar dengan-tab">
          ${UI.kepala('Tindak Lanjut', `${belum.length} belum · ${selesai.length} selesai`)}
          ${semua.length > 0 && html`
            <section class="utama hasil"><span class="baris"><span class="utama-judul kecil"><b>${selesai.length} dari ${semua.length} tugas selesai</b><small>Lanjutkan saat kamu siap.</small></span><strong>${persen}%</strong></span><span class="lajur"><i style="width:${persen}%"></i></span></section>
            ${UI.segmen({ nama: 'tampil', label: 'Status tugas', aktif: tampil, opsi: [['belum', `Belum · ${belum.length}`], ['selesai', `Selesai · ${selesai.length}`]] })}`}
          ${isiDaftar(daftar, jadwal, semua.length)}
          ${UI.tombol('Tambah tindak lanjut', { jenis: 'sekunder', gambar: 'plus', id: 'tambah-tugas' })}
        </main>
        ${UI.tabBar('Tindak Lanjut')}`;
    },
    pasang(akar) {
      const cari = id => Toko.data().tindakLanjut.find(t => t.id === id);
      UI.pada(akar, '#tambah-tugas', 'click', () => bukaForm());
      UI.pada(akar, '[data-tampil]', 'click', (e, b) => { tampil = b.dataset.tampil; App.gambar(); });
      UI.pada(akar, '[data-selesai]', 'change', (e, c) => {
        if (!Toko.simpanTindakLanjut({ ...cari(c.dataset.selesai), selesai: c.checked })) { c.checked = !c.checked; return; }
        setTimeout(App.gambar, 350); // beri waktu centangnya terlihat
        UI.pesan(c.checked ? 'Tugas selesai.' : 'Tugas dikembalikan ke daftar belum.');
      });
      UI.pada(akar, '[data-hapus]', 'click', (e, b) => {
        const t = cari(b.dataset.hapus);
        UI.konfirmasi({ gambar: 'trash', judul: 'Hapus tugas ini?', isi: t.judul, ya: 'Hapus tugas', lanjut: () => { if (Toko.hapusTindakLanjut(t.id)) { App.gambar(); UI.pesan('Tugas dihapus.'); } } });
      });
    }
  };

  return { ...layar, bukaForm };
})();
