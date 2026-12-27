# MauStore Next

Port MauStore dari Laravel/Inertia ke Next.js App Router, TypeScript, Prisma 7, MariaDB, Zod, Tailwind CSS 4, shadcn/ui dengan Radix, Lucide React, dan Framer Motion.

## Menjalankan proyek

Gunakan Node.js 22.12 atau lebih baru dan MariaDB yang berjalan. Buat database kosong, salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL`. Gunakan encoding URL untuk karakter khusus dalam nama pengguna atau kata sandi database.

```powershell
npm ci
npm run db:deploy
npm run dev
```

Buka [MauStore](http://localhost:3000). Siapkan `QRIS_IMAGE_PATH` dengan gambar QRIS merchant sebelum menerima pembayaran. `/images/qris.jpg` merupakan aset QRIS dari clone Laravel. Default pengembangan menggunakan gambar placeholder. Isi `QRIS_WHATSAPP_NUMBER` jika konfirmasi WhatsApp diperlukan. Bukti pembayaran disimpan di `storage/next-payment-proofs`. Atur `PAYMENT_PROOF_DIR` ke volume persisten saat deployment.

Untuk membuat akun admin di database baru, isi variabel lingkungan `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` untuk proses lokal, lalu jalankan `npm run admin:create`. Buka [dashboard](http://localhost:3000/dashboard) untuk menambahkan kategori, produk, dan varian.

## Berpindah dari Laravel

Gunakan salinan database yang telah menjalankan seluruh migrasi Laravel, dengan tabel toko dan pengguna yang sesuai dengan `prisma/schema.prisma`. Setel `DATABASE_URL` ke salinan tersebut, daftarkan baseline dari skema Laravel, lalu buat tabel sesi Next.js.

```powershell
npx prisma migrate resolve --applied 20261222000000_store
npm run db:deploy
```

Akun Laravel dengan hash bcrypt dapat digunakan untuk login. Salin gambar yang tersimpan di storage Laravel ke `public/storage`. Setel `LEGACY_STORAGE_DIR` ke salinan direktori `storage/app/public` lama untuk menampilkan bukti pembayaran lama di dashboard.

Setel `BOT_SYNC_TOKEN` untuk API bot yang sudah ada di `/api/bot`. Jadwalkan pemanggilan `/cron/expire-orders/{token}` dengan `CRON_TOKEN` untuk mengembalikan stok pesanan kedaluwarsa. Isi konfigurasi Duitku jika masih menerima callback untuk transaksi lama. Checkout baru menggunakan QRIS manual.

## Pemeriksaan

```powershell
npm run lint
npm run typecheck
npm run build
```

Konfigurasi mengacu pada [panduan Next.js App Router](https://nextjs.org/docs/app/getting-started/installation), [konektor MariaDB Prisma 7](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/mysql), dan [panduan shadcn/ui untuk Next.js](https://ui.shadcn.com/docs/installation/next).
