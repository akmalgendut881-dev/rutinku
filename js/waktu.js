// waktu.js: semua perhitungan tanggal dan jam. Tidak menyentuh tampilan.
// Tanggal disimpan sebagai teks "2026-12-28", jam sebagai "09:00".
const Waktu = (() => {
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI_PENDEK = HARI.map(h => h.slice(0, 3));
  const dua = n => String(n).padStart(2, '0');

  // ---------- tanggal ----------
  const keTeks = d => `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
  const keTanggal = teks => { const [t, b, h] = teks.split('-').map(Number); return new Date(t, b - 1, h); };
  const hariIni = () => keTeks(new Date());
  const tambahHari = (teks, n) => { const d = keTanggal(teks); d.setDate(d.getDate() + n); return keTeks(d); };
  const hariKe = teks => (keTanggal(teks).getDay() + 6) % 7; // 0 = Senin
  const awalMinggu = teks => tambahHari(teks, -hariKe(teks));
  const selisihHari = (dari, ke) => Math.round((keTanggal(ke) - keTanggal(dari)) / 86400000);

  const panjang = teks => { const d = keTanggal(teks); return `${HARI[hariKe(teks)]}, ${d.getDate()} ${BULAN[d.getMonth()]}`; };
  const lengkap = teks => `${panjang(teks)} ${keTanggal(teks).getFullYear()}`;
  const namaBulan = teks => { const d = keTanggal(teks); return `${BULAN[d.getMonth()]} ${d.getFullYear()}`; };
  const relatif = teks => ({ '-1': 'Kemarin', 0: 'Hari ini', 1: 'Besok' })[selisihHari(hariIni(), teks)] || '';

  // ---------- jam ----------
  const keMenit = jam => { const [j, m] = jam.split(':').map(Number); return j * 60 + m; };
  const keJam = menit => { const m = ((menit % 1440) + 1440) % 1440; return `${dua(Math.floor(m / 60))}:${dua(m % 60)}`; };
  const menitSekarang = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const lama = menit => {
    if (menit >= 1440) return `${Math.floor(menit / 1440)} hari`;
    const j = Math.floor(menit / 60), m = menit % 60;
    return [j && `${j} jam`, (m || !j) && `${m} menit`].filter(Boolean).join(' ');
  };

  // Inti RutinKu: berangkat = mulai - perjalanan, bersiap = berangkat - persiapan.
  // Menit negatif berarti jatuh di hari sebelumnya (H-1).
  function hitungPengingat({ mulai, perjalanan, durasiPersiapan, durasiPerjalanan, pengingat }) {
    const titik = (label, menit) => ({ label, menit, jam: keJam(menit), kemarin: menit < 0 });
    const jamMulai = keMenit(mulai);
    if (!perjalanan) return [titik('Pengingat', jamMulai - pengingat), titik('Mulai', jamMulai)];
    const berangkat = jamMulai - durasiPerjalanan;
    const bersiap = berangkat - durasiPersiapan;
    return [titik('Bersiap', bersiap), titik('Berangkat', berangkat), titik('Mulai', jamMulai)];
  }

  // ---------- pengulangan ----------
  function terjadiPada(jadwal, tanggal) {
    if (tanggal < jadwal.tanggal) return false;
    if (jadwal.ulang === 'harian') return true;
    if (jadwal.ulang === 'mingguan') return jadwal.hari.includes(hariKe(tanggal));
    return tanggal === jadwal.tanggal;
  }
  const padaTanggal = (daftar, tanggal) => daftar
    .filter(j => terjadiPada(j, tanggal))
    .sort((a, b) => a.mulai.localeCompare(b.mulai));

  // Tanggal pertama jadwal ini terjadi mulai hari ini, atau null bila sudah lewat.
  function pertamaKali(jadwal) {
    const mulai = jadwal.tanggal > hariIni() ? jadwal.tanggal : hariIni();
    for (let i = 0; i < 7; i++) if (terjadiPada(jadwal, tambahHari(mulai, i))) return tambahHari(mulai, i);
    return null;
  }

  const teksUlang = j => {
    if (j.ulang === 'harian') return 'Setiap hari';
    if (j.ulang === 'mingguan') return 'Setiap ' + j.hari.map(h => HARI[h]).join(', ');
    return lengkap(j.tanggal);
  };

  // 42 kotak (6 minggu) untuk kalender, dimulai hari Senin.
  function kotakBulan(teks) {
    const d = keTanggal(teks);
    const awal = awalMinggu(keTeks(new Date(d.getFullYear(), d.getMonth(), 1)));
    return Array.from({ length: 42 }, (_, i) => tambahHari(awal, i));
  }
  const geserBulan = (teks, n) => { const d = keTanggal(teks); return keTeks(new Date(d.getFullYear(), d.getMonth() + n, 1)); };

  return { HARI, HARI_PENDEK, keTanggal, hariIni, tambahHari, hariKe, awalMinggu, selisihHari, panjang, lengkap, namaBulan, relatif, keMenit, keJam, menitSekarang, lama, hitungPengingat, terjadiPada, padaTanggal, pertamaKali, teksUlang, kotakBulan, geserBulan };
})();
