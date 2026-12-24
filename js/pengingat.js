// pengingat.js: memunculkan pengingat di dalam aplikasi saat waktunya tiba.
// Hanya bekerja selama RutinKu dibuka; notifikasi saat aplikasi ditutup butuh server.
const Pengingat = (() => {
  const KUNCI = 'rutinku.sudah';
  const TOLERANSI = 5; // menit; peramban memperlambat tab yang tidak aktif
  const PESAN = {
    Bersiap: j => `Waktunya bersiap untuk ${j.judul}.`,
    Berangkat: j => `Waktunya berangkat ke ${j.judul}.`,
    Pengingat: j => j.pengingat ? `${j.judul} mulai ${j.pengingat} menit lagi.` : `${j.judul} dimulai sekarang.`
  };

  // Pengingat yang jatuh dalam 5 menit terakhir. Acara besok ikut dicek karena bisa bersiap sejak hari ini.
  function jatuhTempo(jadwal, hariIni, kini) {
    return [0, 1].flatMap(besok => Waktu.padaTanggal(jadwal, Waktu.tambahHari(hariIni, besok)).flatMap(j =>
      Waktu.hitungPengingat(j)
        .filter(t => PESAN[t.label])
        .map(t => ({ kunci: `${j.id}|${Waktu.tambahHari(hariIni, besok)}|${t.label}`, lewat: kini - (t.menit + besok * 1440), teks: PESAN[t.label](j) }))
        .filter(x => x.lewat >= 0 && x.lewat < TOLERANSI)));
  }

  function periksa() {
    if (!Toko.akunAktif()) return;
    const sudah = JSON.parse(sessionStorage.getItem(KUNCI) || '[]');
    const baru = jatuhTempo(Toko.data().jadwal, Waktu.hariIni(), Waktu.menitSekarang()).filter(x => !sudah.includes(x.kunci));
    if (!baru.length) return;
    sessionStorage.setItem(KUNCI, JSON.stringify([...sudah, ...baru.map(x => x.kunci)]));
    baru.forEach(tampilkan);
  }

  function tampilkan({ teks }) {
    const b = document.createElement('div');
    b.className = 'pengingat';
    b.setAttribute('role', 'alert');
    b.innerHTML = html`${UI.ubin('bell', 'amber', 40)}<span><b>Pengingat</b><small>${teks}</small></span><button type="button" class="bulat kecil datar" aria-label="Tutup pengingat">${UI.ikon('x', 16)}</button>`;
    b.querySelector('button').addEventListener('click', () => b.remove());
    document.body.append(b);
    setTimeout(() => b.remove(), 20000);
  }

  return { periksa, jatuhTempo };
})();
