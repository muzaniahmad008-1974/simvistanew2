# Simulator Visi, Misi, Tujuan, dan Program Kegiatan — Versi Cloudflare (Workers + Static Assets, struktur flat)

Versi ini memakai model **Cloudflare Workers dengan Static Assets terpadu**, dengan SEMUA
berkas diletakkan **langsung di root repo** (tidak ada sub-folder sama sekali) — supaya
struktur tidak hilang saat diunggah manual lewat GitHub web uploader (yang kadang tidak
mempertahankan sub-folder dengan baik).

## Struktur Proyek (flat, tanpa sub-folder)

```
.
├── index.html            Frontend aplikasi (sama persis, tidak diubah)
├── worker.js              Entry point Worker: menangani /api/claude, & menyajikan aset statis
├── wrangler.toml          Konfigurasi: main worker + assets directory "."
├── .assetsignore          Mengecualikan worker.js, wrangler.toml, dll agar tidak ikut disajikan publik
├── package.json
├── .dev.vars.example
└── .gitignore
```

`wrangler.toml` mengarahkan `assets.directory` ke `.` (root), sehingga `index.html`
otomatis tersaji di `/`. `.assetsignore` mencegah `worker.js`, `wrangler.toml`, dan
berkas konfigurasi lain ikut menjadi file yang bisa diakses publik.

## PENTING — Cara Upload ke GitHub agar Tidak Gagal Lagi

Karena kegagalan sebelumnya disebabkan struktur folder hilang saat upload manual,
kali ini SEMUA berkas berada di level yang sama (root), jadi cara termudah dan paling aman:

1. Di repo GitHub Anda, **hapus semua isi lama** (folder `public/`, `functions/`, dll dari
   percobaan sebelumnya) supaya tidak tercampur.
2. Klik **"Add file" → "Upload files"**.
3. **Drag SEMUA file dari paket zip ini sekaligus** (index.html, worker.js, wrangler.toml,
   .assetsignore, package.json, .gitignore, .dev.vars.example) ke area upload — karena semua
   berada di level yang sama (root), tidak ada folder yang perlu "dipertahankan strukturnya".
4. Commit langsung ke branch `main`.
5. Buka kembali repo tersebut dan pastikan semua berkas di atas terlihat langsung di root
   (bukan di dalam folder apa pun).

## Deploy ke Cloudflare

### Lewat Cloudflare Dashboard (Git integration)

1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** →
   **Create application** → **Workers** → **Connect to Git** (atau redeploy project yang
   sudah ada bila repo-nya sama).
2. Pilih repository tersebut. Biarkan Build command kosong.
3. **Settings → Variables and Secrets** → tambahkan:
   - **Variable name**: `ANTHROPIC_API_KEY`
   - **Value**: API key dari [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)
   - Tipe: **Secret**
4. **Trigger deployment baru** setelah menambahkan secret (retry/redeploy).
5. Setelah selesai, buka domain `*.workers.dev` yang diberikan.

### Lewat Wrangler CLI

```bash
npm install -g wrangler
cd folder-proyek-ini
wrangler login
wrangler secret put ANTHROPIC_API_KEY
wrangler deploy
```

### Menjalankan secara lokal (opsional)

```bash
npm install -g wrangler
cp .dev.vars.example .dev.vars
# isi ANTHROPIC_API_KEY di .dev.vars
wrangler dev
```

Buka `http://localhost:8787` di peramban.

## Menguji Fungsi Setelah Deploy

Buka `https://nama-worker-anda.workers.dev/api/claude` — kalau muncul JSON
`{"error":{"message":"Metode tidak diizinkan..."}}`, berarti fungsi sudah aktif dengan benar.

## Fitur Aplikasi

- Profil Sekolah & tahap kesiapan
- Analisis Karakteristik (Rapor Pendidikan, Kondisi & Kebutuhan Murid, Karakteristik Pendidik
  & Tenaga Kependidikan, Sarana & Prasarana) dengan contoh isian siap pakai
- Menjaring Aspirasi warga satuan pendidikan dengan contoh jawaban per pertanyaan
- Merumuskan Visi dibantu AI, lengkap dengan akronim visi dari kata-kata di kalimat visi
- Merumuskan Misi (kalimat tindakan per indikator visi)
- Merumuskan Tujuan (SMART + Evaluated + Reviewed, ditautkan ke 8 Dimensi Profil Lulusan)
- Program Kegiatan per tujuan, dengan draf AI dan contoh siap pakai
- Penyelarasan akhir otomatis (7 pertanyaan dari panduan) dan Dokumen Final
- Ekspor: Salin Teks, Unduh .txt, Cetak/Simpan sebagai PDF, dan Unduh Word (.doc)
