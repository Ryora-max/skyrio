# Skyrio Quest — Portfolio Pixel RPG

**Live: https://ryora-max.github.io/skyrio/** (GitHub Pages, repo: `Ryora-max/skyrio`)

Portfolio perjalanan magang Ahmad Rio Prawiro yang dibangun ulang sebagai **dunia pixel side-scroller**. Scroll halaman berarti bergerak melewati dunia: langit berubah dari fajar ke malam, gunung dan pepohonan bergerak dengan parallax, sprite pemain ikut berjalan di progress bar, proyek tampil sebagai misi, dan jurnal mingguan menjadi quest log.

Dibangun dengan **HTML + CSS + JavaScript murni** — tanpa framework, tanpa template. Semua konten utama tetap HTML semantik yang bisa dibaca tanpa JavaScript.

---

## 1. Mengganti foto

Taruh file foto dengan nama `foto.jpg` di folder `assets/`. Tidak perlu mengubah kode. Jika file tidak ada, `assets/foto-placeholder.svg` dipakai sebagai cadangan.

## 2. Mengganti teks dan konten

Semua konten ada di `index.html`:

| Bagian | Isi |
|---|---|
| Hero | nama, tagline, ringkasan 22 minggu magang, kartu pemain |
| Tentang | latar belakang dan catatan personal |
| Misi | tiga proyek magang: masalah, peran, proses, hasil, stack |
| Quest Log | jurnal minggu 1–22+, termasuk kegagalan dan revert |
| Skill | perbandingan sebelum/sesudah + meter level |
| Save Point | email, LinkedIn, GitHub |

## 3. Menjalankan lokal

```
python -m http.server 4500
```

Buka `http://localhost:4500`.

## 4. Struktur kode

```
index.html           — konten dan struktur semantik
css/style.css        — sistem pixel UI, layout responsif, HUD, panel, meter
js/main.js           — canvas pixel-world, interpolasi palet, parallax,
                       scrollspy HUD, progress pemain, counter, skill meter,
                       easter egg "terbang"
assets/foto.jpg      — foto asli
assets/rio-sprite.svg — sprite pixel pemain
assets/fonts/        — Press Start 2P dan VT323, self-hosted, lisensi OFL
```

Dunia pixel digambar di canvas beresolusi rendah lalu diskalakan dengan `image-rendering: pixelated`. Offset tiap lapisan berbeda — awan, gunung jauh, gunung dekat, bukit, pohon, dan tanah — sehingga scroll menghasilkan efek side-scrolling parallax.

## 5. Verifikasi cepat

Skrip development ada di `.lab/` dan tidak ikut deploy. Setelah server lokal berjalan:

```
node .lab/pixel-check.mjs
```

Skrip itu membuka halaman di Edge headless pada lebar desktop, mobile, dan 320px, mengambil screenshot ke `.lab/out/`, serta melaporkan error JS dan overflow horizontal.

## 6. Deploy

Website ini statis dan tidak perlu build. GitHub Pages membaca branch `main` folder root, jadi deploy cukup dengan push commit ke `main`.

## 7. Lisensi font

- [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) — SIL Open Font License
- [VT323](https://fonts.google.com/specimen/VT323) — SIL Open Font License
