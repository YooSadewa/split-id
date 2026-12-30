# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Mahasiswa dan pekerja muda Indonesia yang sering patungan atau makan bareng, mayoritas membuka aplikasi dari browser HP melalui tautan yang dibagikan di grup WhatsApp.

## Product Purpose

`splitId` adalah web patungan dan split bill tanpa install dan tanpa login. Produk ini membantu teman-teman membagi tagihan dari foto struk (item terbaca otomatis) maupun mencatat beberapa pengeluaran dalam grup patungan (seperti trip atau acara), lalu langsung menunjukkan rincian bagian masing-masing dan siapa harus bayar ke siapa.

## Positioning

Cukup bagikan link ke grup WhatsApp—tanpa unduh aplikasi dan tanpa bikin akun. Peserta yang membuka link bisa langsung memilih namanya, mengklaim item sendiri, dan menandai sudah bayar, dengan perhitungan pajak, service charge, diskon/promo, dan ongkir proporsional serta info tujuan bayar lokal.

## Operating Context

- **Situasi utama:** Setelah makan bareng di kafe/restoran, pesan delivery bareng, atau selama dan sesudah trip/acara bareng teman.
- **Perangkat & jalur masuk:** Layar ponsel (mobile-first web), dibuka langsung dari link di obrolan WhatsApp.
- **Realita transaksi Indonesia:** Struk sering memiliki pajak (PB1/PPN), service charge, diskon/promo, atau ongkir; sering ada lebih dari satu orang yang nalangin (multi-payer); pembayaran dilakukan lewat transfer rekening bank lokal, e-wallet, atau QRIS.

## Capabilities and Constraints

- **Dua alur utama:**
  1. Split bill per struk (sekali nongkrong) dengan pembacaan item otomatis dari foto struk.
  2. Grup patungan multi-transaksi (trip/acara) dengan penghitungan otomatis siapa bayar ke siapa (termasuk skenario multi-payer).
- **Kolaborasi tanpa login:** Penerima link WhatsApp dapat memilih namanya sendiri, mengklaim item yang ia pesan, dan menandai bahwa dirinya sudah bayar.
- **Rincian biaya & tujuan bayar:** Mendukung pajak (PB1/PPN), service charge, diskon/promo, ongkir proporsional, serta menampilkan tujuan pembayaran (nomor rekening, e-wallet, atau gambar QRIS) di halaman tagihan.
- **Batasan tahap saat ini:** Desain dan implementasi frontend saja menggunakan dummy data pada `client/` (React, Vite, TypeScript, Tailwind CSS, React Router); belum ada backend, database, maupun layanan OCR sungguhan (`server/` masih berupa placeholder Express minimal).
- **Bahasa UI:** Bahasa Indonesia kasual dengan sapaan "kamu".
- **Belum diputuskan:** Opsi bagi rata (equal split) di luar klaim per item, serta aturan sinkronisasi/riwayat permanen setelah backend tersedia nanti.

## Brand Commitments

- **Nama produk:** `splitId`
- **Kepribadian & nada suara:** Santai, jelas, percaya diri; kekinian tapi tidak norak. Bahasa Indonesia kasual memakai sapaan "kamu".
- **Aset saat ini:** Belum ada logo, panduan visual, atau aset brand resmi selain berkas bawaan scaffold Vite.

## Evidence on Hand

- Scaffold frontend di `client/` (Vite + React + TypeScript + Tailwind CSS v4 + React Router) dan placeholder backend minimal di `server/`.
- Belum ada foto struk nyata, gambar QRIS asli, atau testimoni/metrik pengguna; tahap ini memakai dummy data realistis dan tidak boleh memalsukan bukti pengguna atau klaim adopsi.

## Product Principles

- **Zero friction dari link:** Tidak ada keharusan install aplikasi atau login sebelum peserta bisa melihat tagihan, mengklaim item, atau menandai pembayaran.
- **Transparan tanpa hitung ulang manual:** Pembagian item, pajak, service, diskon, ongkir, dan penyelesaian utang multi-payer harus terbaca jelas sekali lihat.
- **Nyaman di HP dan cepat dibagikan:** Pengalaman utama dirancang untuk satu tangan di layar ponsel dan mudah dibawa bolak-balik dengan obrolan WhatsApp.
- **Sesuai kebiasaan bayar di Indonesia:** Mengakomodasi rekening bank, e-wallet, QRIS, serta kondisi nalangin bergantian secara natural.

## Accessibility & Inclusion

Belum ada standar kepatuhan formal yang ditetapkan. Prioritas dasar adalah keterbacaan nominal Rupiah, kejelasan status bayar per peserta, dan target sentuh yang nyaman di layar ponsel.
