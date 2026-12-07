# Portfolio Langit 🛫 — Skyrio

**Live: https://ryora-max.github.io/skyrio/** (GitHub Pages, repo: `Ryora-max/skyrio`)

Website portfolio perjalanan magang dengan konsep **langit sebagai simbol kebebasan**:
scroll ke bawah = waktu berjalan, dari **fajar** di hero sampai **malam berbintang** di kontak.
Matahari bergerak menyeberang lalu terbenam, bulan dan bintang muncul di malam hari,
dan seekor pesawat kertas terbang mengikuti jalur perjalanan magangmu.

Dibangun dari nol dengan **HTML + CSS + JavaScript murni** — tanpa framework, tanpa template.
Artinya: setiap baris bisa kamu baca, pahami, dan jelaskan saat demo.

---

## 1. Mengganti Foto (wajib!)

**Cukup taruh file foto kamu dengan nama `foto.jpg` di folder `assets/`. Selesai.**
Tidak perlu mengubah kode apa pun — selama `foto.jpg` belum ada, website otomatis
memakai placeholder.

Tips foto (sesuai brief mentor):
- Pakai foto diri sendiri dengan kualitas yang layak, wajah terlihat jelas.
- Foto akan dipotong **lingkaran**, jadi posisikan wajah di tengah.
- Pastikan latar foto tidak memperlihatkan layar monitor/dokumen/internal kantor.
- Kompres fotonya (target di bawah 200 KB, misalnya lewat squoosh.app) —
  foto besar adalah penyebab paling umum skor Lighthouse turun.

## 2. Mengganti Teks & Konten

Konten di **`index.html`** sudah diisi data asli — direkonstruksi dari jejak commit asli
(GitHub publik + GitLab magang), bukan karangan. Kalau ada yang perlu dikoreksi, semua
teks adalah HTML biasa — tidak dirender lewat JavaScript — tinggal edit langsung:

| Bagian | Isi |
|---|---|
| Hero | nama, tagline, ringkasan magang |
| Tentang | latar belakang, benang merah, alasan memilih programming/data |
| Proyek | 5 kartu proyek: masalah, peran, proses, hasil, tech stack |
| Perjalanan | jurnal mingguan — tambah/kurangi `<article class="week">` sesuai kebutuhan |
| Skill | daftar sebelum/sesudah + persen di `style="--before:X; --after:Y"` |
| Kontak | email, LinkedIn, GitHub |

Sesuai brief mentor: **kegagalan juga diceritakan**, bukan cuma keberhasilan —
lihat kartu-kartu `week-fail` di jurnal (22 test gagal, commit yang di-revert).

## 3. Menjalankan di Lokal

Buka langsung `index.html` di browser juga bisa, tapi lebih baik lewat server kecil:

```
python -m http.server 4500
```

lalu buka `http://localhost:4500`.

## 4. Deploy Online (gratis)

Website ini 100% file statis — tidak perlu proses build.

**Netlify (paling gampang):**
1. Buat akun di netlify.com
2. Drag & drop folder proyek ini ke app.netlify.com/drop
3. Online dalam hitungan detik

**Vercel:**
1. Buat akun di vercel.com, klik Add New → Project
2. Hubungkan repo GitHub, atau `npx vercel` dari folder ini

**GitHub Pages:**
1. Buat repo baru di GitHub, upload semua file
2. Settings → Pages → Source: `main` branch, folder `/ (root)`
3. Website tayang di `https://username.github.io/nama-repo/`

> Catatan: folder `.lab/` hanya alat bantu development (screenshot testing).
> Aman untuk tidak di-upload atau dihapus — website tidak membutuhkannya.

## 5. Cek Skor Lighthouse (target brief: ≥ 80)

Di Chrome/Edge: buka website → F12 → tab **Lighthouse** → centang
Performance & Accessibility → Analyze. Hasil terakhir saat development:
**Accessibility 100, SEO 100, Best Practices 96** — kontras warna lolos semua.

Soal Performance: website ini sudah dibuat ringan — tanpa framework, font
self-hosted, animasi berbasis transform/opacity yang berjalan di GPU.
Kalau skor Performance di laptopmu rendah padahal animasi berjalan mulus,
itu biasanya karena mode simulasi Lighthouse yang sengaja memperlambat CPU 4x —
coba jalankan di mode "desktop" atau di mesin yang lebih baru sebagai pembanding.
Semua animasi di sini memakai properti yang tidak memicu layout ulang.

## 6. Cara Kerja Kodenya (bekal demo)

```
index.html      — semua konten & struktur (semantic HTML)
css/style.css   — sistem desain: token warna, layout, animasi CSS
js/main.js      — 8 modul vanilla JS, semuanya berkomentar:
                  1. mesin langit (interpolasi palet per-section)
                  2. nav aktif
                  3. kanvas bintang + bintang jatuh
                  4. pesawat kertas di jalur SVG (getPointAtLength)
                  5. reveal saat scroll (IntersectionObserver)
                  6. loop utama berbasis rAF
                  7. parallaks mouse di hero
                  8. easter egg — ketik "terbang"
assets/         — foto, favicon, placeholder
```

Ide utamanya: setiap `<section>` punya `data-sky` (fajar/pagi/siang/sore/senja/malam).
Saat scroll, JavaScript menghitung posisi di antara dua section dan
**menginterpolasi warna langit, posisi matahari, bulan, dan bintang** —
lalu menuliskannya ke CSS custom properties. Jadi transisinya selalu mulus
berapa pun tinggi kontenmu nanti.

## 7. Lisensi & Atribusi

- Font: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) &
  [Caveat](https://fonts.google.com/specimen/Caveat) — Google Fonts, lisensi OFL.
- Ikon & ilustrasi (awan, pesawat kertas, burung): digambar sendiri sebagai SVG inline.
- Tidak ada foto stok, tidak ada template, tidak ada library eksternal.
