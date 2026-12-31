# Resepikita

App resepi untuk telefon dan web: simpan resepi, masak langkah demi langkah, kalendar menu dan checklist bahan.

Laman: https://zakrieanaz1993.github.io/Resepikita/

## Cara jalankan

Tiada pemasangan diperlukan. Buka `index.html` dalam pelayar, atau jalankan pelayan ringkas:

```bash
python3 -m http.server 8000
```

Kemudian buka http://localhost:8000.

## Struktur

| Fail | Isi |
|---|---|
| `index.html` | Seluruh app: HTML, CSS dan JavaScript |
| `img/<nama>-w.webp` | Foto lebar untuk halaman resepi |
| `img/<nama>-s.webp` | Foto segi empat sama untuk kad |
| `img/<nama>-c.webp` | Pinggan bulat 400 px |
| `img/<nama>-t.webp` | Pinggan bulat kecil 168 px |

## Tempat penting dalam `index.html`

- `START`: senarai resepi asal
- `PRO_RESEPI`: resepi yang dikunci untuk Guest
- `BAYAR`: harga dan pautan Stripe untuk pelan Bulanan dan Tahunan
- `CIRI`: teks bagi setiap ciri Premium
- `tier()`: menentukan sama ada pengguna Guest atau Premium

## Had semasa

- Log masuk, resepi yang dikongsi, ulasan dan status Premium menggunakan pangkalan data artifact Claude. Di luar Claude, semua orang masuk sebagai Guest dan data disimpan dalam pelayar sahaja.
- Kunci Premium hanya pada paparan. Kandungan resepi Premium ada dalam kod, jadi jangan jual akses sebelum ia dipindahkan ke pelayan.
- Pengaktifan automatik selepas bayaran Stripe memerlukan pelayan dengan webhook, contohnya Supabase.
