# Sibaa Academy | 日本語ラボ (N5 & N4)

Website latihan bahasa Jepang gratis berbasis static HTML/CSS/JS yang siap di-deploy ke **Cloudflare Pages** / **Cloudflare Workers** melalui GitHub.

## Fitur
- **Huruf Lengkap**: Hiragana & Katakana (Seion, Dakuon, Handakuon, Youon, Sokuon/Chouon/Hatsuon) + kanvas latihan menulis & panduan urutan coretan.
- **JLPT N5 & N4**: Kanji (lengkap Onyomi, Kunyomi, jumlah coretan, contoh kata & kanvas tulis), Kotoba per kategori, Bunpou dengan contoh kalimat, dan Flashcard 3D.
- **Simulasi Ujian Dinamis**: Bank soal acak (N5, N4, atau Campuran) tanpa audio.
- **Pencarian Instan & Progres Tracker**: Semua progres tersimpan di `localStorage` browser masing-masing pengguna (tanpa server/database).
- **Mode Terang & Gelap**: Menggunakan palet warna brand Sibaa Academy (`#73A270`).

## Cara Deploy ke GitHub + Cloudflare Pages
1. Ekstrak file ZIP ini dan upload semua isinya ke repository GitHub baru.
2. Buka dashboard **Cloudflare** -> **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
3. Pilih repository tersebut.
4. Pada bagian **Build settings**:
   - Framework preset: `None`
   - Build command: *(kosongkan)*
   - Build output directory: `/` (root)
5. Klik **Save and Deploy**. Website langsung aktif!
