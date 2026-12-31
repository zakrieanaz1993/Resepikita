# Resepikita

App resepi untuk telefon dan web: resepi masakan Malaysia, checklist bahan, mod masak langkah demi langkah, kalendar menu dan pelan Premium.

JavaScript biasa dengan Vite. Tiada React.

## Jalankan

```bash
npm install
npm run dev
```

Untuk hasil akhir: `npm run build`, folder `dist` sedia dimuat naik. Laman ini juga jalan terus tanpa build, contohnya di GitHub Pages.

## Struktur

| Fail | Isi |
|---|---|
| `index.html` | Rangka halaman |
| `src/resepi.js` | Senarai resepi asal |
| `src/main.js` | Semua fungsi app |
| `src/style.css` | Semua gaya |
| `img/` | Gambar: `-w` lebar, `-s` segi empat, `-c` pinggan bulat, `-t` kecil |

## Tempat penting dalam `src/main.js`

- `tier()`: menentukan Guest atau Premium
- `CIRI`: ciri yang dikunci untuk Guest
- `PRO_RESEPI`: resepi yang dikunci
- `BAYAR`: harga dan pautan Stripe
- `connect()`, `put()`, `del()`: lapisan data, tempat untuk sambungkan Supabase

## Had semasa

- `window.claude` hanya wujud dalam Claude. Di tempat lain semua orang ialah Guest, dan data disimpan dalam pelayar sahaja.
- Kunci Premium hanya pada paparan. Pindahkan resepi Premium ke pangkalan data sebelum menjual akses.
- Pengaktifan automatik selepas bayaran Stripe perlu webhook di pelayan.
