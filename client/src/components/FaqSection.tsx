interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Harus install aplikasi atau daftar akun dulu?',
    answer:
      'Tidak perlu. Kamu cukup buka dari browser HP dan kirim link ke grup WhatsApp agar teman langsung memilih pesanannya.',
  },
  {
    question: 'Bagaimana pembagian pajak, service, ongkir, dan diskon?',
    answer:
      'Semua biaya tambahan dan potongan promo dihitung proporsional mengikuti harga item yang dipilih tiap orang.',
  },
  {
    question: 'Bisa dipakai kalau lebih dari satu orang yang nalangin?',
    answer:
      'Bisa. Catat siapa yang membayar di setiap transaksi, lalu splitId menyederhanakan jumlah transfer antar teman.',
  },
  {
    question: 'Apakah pembayaran langsung diproses di dalam splitId?',
    answer:
      'Tidak. Teman transfer langsung ke rekening bank, e-wallet, atau QRIS yang kamu pasang, lalu menandai status sudah bayar.',
  },
  {
    question: 'Apakah data dan foto struk di halaman ini sudah terhubung ke server?',
    answer:
      'Belum. Versi ini adalah pratinjau tampilan dengan data contoh sebelum sistem pemindaian struk dan penyimpanan link aktif.',
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-heading">
      <div className="container faq-grid">
        <div className="faq-intro">
          <h2 id="faq-heading" className="section-title">
            Hal yang sering ditanyakan.
          </h2>
          <p className="section-lede">
            Jawaban singkat tentang cara kerja link, pajak, dan transaksi di splitId.
          </p>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="faq-item">
              <summary className="faq-question">
                <span>{item.question}</span>
                <span className="faq-plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="faq-answer">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
