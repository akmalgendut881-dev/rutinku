// penyimpanan.js: akun dan data pengguna di localStorage peramban (belum ada server).
const Toko = (() => {
  const AWALAN = 'rutinku.';
  const PREFERENSI_AWAL = { durasiPersiapan: 20, durasiPerjalanan: 30, pengingat: 10 };

  const baca = (kunci, bawaan) => {
    try { return JSON.parse(localStorage.getItem(AWALAN + kunci)) ?? bawaan; } catch { return bawaan; }
  };
  const tulis = (kunci, nilai) => {
    try { localStorage.setItem(AWALAN + kunci, JSON.stringify(nilai)); return true; }
    catch { UI.pesan('Peramban menolak menyimpan data. Matikan mode penyamaran lalu coba lagi.', 'galat'); return false; }
  };
  const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ---------- akun ----------
  // Kata sandi tidak pernah disimpan apa adanya, hanya hasil PBKDF2 dengan garam acak.
  const heks = data => Array.from(new Uint8Array(data), b => b.toString(16).padStart(2, '0')).join('');
  async function acakSandi(sandi, garam) {
    const kunci = await crypto.subtle.importKey('raw', new TextEncoder().encode(sandi), 'PBKDF2', false, ['deriveBits']);
    return heks(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(garam), iterations: 150000 }, kunci, 256));
  }
  const cariAkun = username => baca('akun', []).find(a => a.username === username);

  async function buatAkun({ nama, username, email, sandi }) {
    const garam = heks(crypto.getRandomValues(new Uint8Array(16)));
    const akun = { nama, username, email, garam, sandi: await acakSandi(sandi, garam) };
    return tulis('akun', [...baca('akun', []), akun]);
  }
  async function cocokkan(username, sandi) {
    const akun = cariAkun(username);
    return !!akun && !!akun.garam && akun.sandi === await acakSandi(sandi, akun.garam);
  }

  // ---------- sesi ----------
  // "Tetap masuk" memakai localStorage; tanpa itu sesi hilang saat tab ditutup.
  const KUNCI_SESI = AWALAN + 'sesi';
  const username = () => { try { return sessionStorage.getItem(KUNCI_SESI) || localStorage.getItem(KUNCI_SESI); } catch { return null; } };
  const masuk = (nama, tetap = true) => { keluar(); (tetap ? localStorage : sessionStorage).setItem(KUNCI_SESI, nama); };
  const keluar = () => { sessionStorage.removeItem(KUNCI_SESI); localStorage.removeItem(KUNCI_SESI); };
  const akunAktif = () => { const u = username(); return u ? cariAkun(u) : undefined; };

  // ---------- data milik akun yang sedang masuk ----------
  const data = () => ({ jadwal: [], tindakLanjut: [], ...baca('data.' + username(), {}) });
  const ubahData = fn => { const d = data(); fn(d); return tulis('data.' + username(), d); };
  const simpanKe = daftar => item => ubahData(d => {
    const i = d[daftar].findIndex(x => x.id === item.id);
    if (i >= 0) d[daftar][i] = item; else d[daftar].push(item);
  });
  const hapusDari = daftar => id => ubahData(d => { d[daftar] = d[daftar].filter(x => x.id !== id); });

  const preferensi = () => ({ ...PREFERENSI_AWAL, ...data().preferensi });
  const simpanPreferensi = nilai => ubahData(d => { d.preferensi = nilai; });

  // ---------- akun demo ----------
  // Tanpa kata sandi; datanya diisi ulang setiap kali tombol demo ditekan.
  function masukDemo() {
    if (!cariAkun('demo') && !tulis('akun', [...baca('akun', []), { nama: 'Raka Pratama', username: 'demo', email: 'raka@contoh.id' }])) return false;
    const senin = Waktu.awalMinggu(Waktu.hariIni());
    const lalu = Waktu.tambahHari(senin, -28);
    const buat = (judul, kategori, tag, mulai, selesai, lain) => ({
      id: idBaru(), judul, kategori, tag, mulai, selesai, prioritas: 'Sedang', tanggal: lalu, ulang: 'mingguan', hari: [0],
      perjalanan: false, durasiPersiapan: 20, durasiPerjalanan: 30, pengingat: 10, catatan: '', ...lain
    });
    const kuliah = buat('Kuliah Desain', 'Akademik', 'desain', '09:00', '10:30', { hari: [0, 3], perjalanan: true, prioritas: 'Tinggi', catatan: 'Contoh prioritas mingguan\nTanya tenggat tugas kelompok' });
    const rapat = buat('Rapat Tim Proyek', 'Kerja', 'proyek', '13:00', '14:00', { hari: [0, 2, 4] });
    const tugas = (judul, hari, jadwal, selesai = false) => ({ id: idBaru(), judul, tenggat: Waktu.tambahHari(Waktu.hariIni(), hari), jadwalId: jadwal.id, selesai });
    masuk('demo');
    return tulis('data.demo', {
      jadwal: [kuliah, rapat,
        buat('Praktikum Basis Data', 'Akademik', 'praktikum', '08:00', '09:40', { hari: [1], perjalanan: true }),
        buat('Olahraga sore', 'Personal', 'olahraga', '19:00', '20:00', { hari: [0, 3, 5] })],
      tindakLanjut: [tugas('Susun prioritas tugas', 1, kuliah), tugas('Kirim notula rapat ke tim', 2, rapat), tugas('Revisi proposal kegiatan', 4, rapat), tugas('Baca kembali catatan', -2, kuliah, true)],
      preferensi: PREFERENSI_AWAL
    });
  }

  return {
    idBaru, cariAkun, buatAkun, cocokkan, masuk, keluar, akunAktif, masukDemo, data, preferensi, simpanPreferensi,
    simpanJadwal: simpanKe('jadwal'), hapusJadwal: hapusDari('jadwal'),
    simpanTindakLanjut: simpanKe('tindakLanjut'), hapusTindakLanjut: hapusDari('tindakLanjut'),
    tema: () => baca('tema', 'terang'), simpanTema: t => tulis('tema', t)
  };
})();
