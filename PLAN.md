# Implementation Plan splitId

Thio · 30 Desember 2026

## Ringkasan

splitId adalah web patungan tanpa login: buat grup, bagikan link, catat pengeluaran, lalu lihat siapa bayar ke siapa. Desain frontend sudah jadi dengan data dummy. Rencana ini mencakup backend, integrasi, scan struk, dan rilis.

**Stack:** React, Vite, TypeScript, Tailwind, React Router, TanStack Query, Express, PostgreSQL, Prisma, Zod, Gemini Flash.

**Target versi 1:** pengguna bisa menyelesaikan satu patungan dari awal sampai lunas lewat HP, dan data tetap ada setelah halaman dimuat ulang.

## Aturan hitung

- Semua uang disimpan sebagai bilangan bulat rupiah.
- Pajak, service, dan diskon dibagi sebanding dengan pesanan tiap orang.
- Sisa pembulatan dibagikan satu rupiah per orang dengan urutan tetap.
- Item yang belum ada pemiliknya tidak dibebankan ke siapa pun dan ditampilkan terpisah.
- Saldo = dibayarkan − bagian + transfer keluar − transfer masuk. Jumlah saldo grup harus nol jika semua item sudah diklaim.
- Server yang menghitung. Frontend hanya menampilkan.

## Fase 0: Persiapan

- [ ] Selesaikan temuan bug dari critique di frontend
- [ ] Buat folder `server/` dengan Express dan TypeScript
- [ ] Siapkan PostgreSQL lokal dan Prisma
- [ ] Buat `.env` dan `.env.example`, pastikan `.env` masuk `.gitignore`

**Selesai jika:** client dan server jalan bersamaan dan server terhubung ke database.

## Fase 1: Database dan fungsi hitung

| Tabel | Isi utama |
| --- | --- |
| Group | token acak, nama |
| Member | grup, nama, rekening, e-wallet |
| Expense | grup, pembayar, judul, mode, pajak, service, diskon, total |
| ExpenseItem | pengeluaran, nama, jumlah, total harga |
| ItemClaim | item, anggota |
| ExpenseShare | pengeluaran, anggota, nominal |
| Payment | grup, dari, ke, nominal, waktu lunas |

- [ ] Tulis skema Prisma dan migrasi pertama
- [ ] Pindahkan fungsi hitung ke server
- [ ] Unit test: bagi rata, per nominal, per item, pembulatan, diskon, dan saldo

**Selesai jika:** semua test lulus dan total pembagian selalu sama dengan total tagihan.

## Fase 2: API

Semua endpoint berada di bawah `/api`.

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| POST | /groups | Buat grup |
| GET | /groups/:token | Data grup, saldo, dan saran transfer |
| POST | /groups/:token/members | Tambah anggota |
| PATCH, DELETE | /groups/:token/members/:id | Ubah atau hapus anggota |
| POST | /groups/:token/expenses | Tambah pengeluaran |
| PUT, DELETE | /groups/:token/expenses/:id | Ubah atau hapus pengeluaran |
| PUT | /groups/:token/items/:id/claims | Pilih pemesan item |
| POST, DELETE | /groups/:token/payments | Tandai atau batalkan lunas |
| POST | /groups/:token/scan | Baca foto struk |

- [ ] Validasi semua input dengan Zod
- [ ] Pastikan setiap data yang diubah milik grup pada token
- [ ] Tolak hapus anggota yang masih punya transaksi
- [ ] Pasang Helmet, CORS, dan rate limit

**Selesai jika:** semua endpoint lulus tes Supertest, termasuk kasus input salah dan akses lintas grup.

## Fase 3: Integrasi frontend

- [ ] Ganti data dummy dengan TanStack Query
- [ ] Sambungkan buat grup, ringkasan, tambah pengeluaran, dan pelunasan
- [ ] Tambahkan pilihan “Saya siapa?” agar teman bisa klaim item dari link
- [ ] Hubungkan state loading, kosong, dan error ke respons asli
- [ ] Perbarui data secara berkala supaya perubahan teman terlihat

**Selesai jika:** dua HP membuka link yang sama dan melihat data yang sama.

## Fase 4: Scan struk

- [ ] Panggil Gemini Flash dari server dengan output JSON sesuai skema
- [ ] Terima JPG, PNG, atau WEBP maksimal 5 MB, tanpa menyimpan foto di server
- [ ] Batasi scan per grup dan per alamat IP
- [ ] Tampilkan foto di halaman koreksi dan beri peringatan jika total tidak cocok
- [ ] Sediakan input manual saat scan gagal atau kuota habis
- [ ] Beri tahu pengguna bahwa foto diproses Google
- [ ] Uji dengan 10–20 struk asli dan catat akurasinya

**Selesai jika:** hasil scan bisa dikoreksi dan disimpan, dan kegagalan scan tidak menghalangi pencatatan.

## Fase 5: Uji dan rilis

- [ ] Uji alur penuh di HP Android dan iPhone, lebar mulai 360px
- [ ] Jalankan `/impeccable audit` dan `/impeccable polish`
- [ ] Deploy frontend, backend, dan database
- [ ] Atur variabel environment dan CORS produksi
- [ ] Minta 5–10 teman memakainya untuk patungan sungguhan

**Selesai jika:** teman bisa menyelesaikan patungan tanpa dibantu.

## Ditunda ke versi berikutnya

- Unggah gambar QRIS (hapus dulu klaimnya dari landing page)
- PIN grup dan riwayat perubahan
- Login dan daftar grup milik pengguna
- Input pengeluaran lewat kalimat
- Model OCR sendiri

## Risiko

| Risiko | Penanganan |
| --- | --- |
| Siapa pun yang punya link bisa mengubah data | Token acak; PIN di versi berikutnya |
| Kuota Gemini habis | Batas scan dan input manual |
| Struk salah terbaca | Koreksi wajib sebelum simpan |
| Backend gratis lambat saat pertama diakses | Tampilkan loading yang jelas |

## Cara memakai rencana ini dengan agent

Simpan dokumen ini sebagai `PLAN.md` di root proyek. Minta agent mengerjakan satu fase saja, jalankan test, cek hasilnya, lalu commit sebelum lanjut.
