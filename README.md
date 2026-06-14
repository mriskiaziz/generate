# Thumbnail Generator

Website generator thumbnail untuk portofolio. Pengguna dapat upload logo, upload maksimal 3 screenshot, mengisi judul, memilih tema warna, memilih jenis mockup laptop/mobile/campuran, preview hasil, lalu download dalam format PNG.

## Fitur

- Upload logo
- Upload maksimal 3 screenshot
- Input judul project
- Input brand
- Input subtitle / tech stack
- Pilih device: Laptop, Mobile, atau Laptop + Mobile
- Pilih tema warna: Blue Tech, Brown Gold, Green Medical, Red Corporate
- Preview thumbnail 16:9
- Download PNG menggunakan `html2canvas`

## Teknologi

- Next.js
- React
- Tailwind CSS
- html2canvas
- lucide-react

## Cara Menjalankan

```bash
npm install
npm run dev
```

Buka:

```bash
http://localhost:3000
```

## Struktur Folder

```txt
src/
├── app/
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx
└── components/
    └── ThumbnailGenerator.jsx
```

## Catatan

Project ini berjalan sepenuhnya di browser. File yang diupload hanya dipakai untuk preview lokal menggunakan `URL.createObjectURL`, sehingga tidak otomatis tersimpan ke server.
