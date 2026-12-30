import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import {
  EmptyStateView,
  ErrorStateView,
  LoadingLedgerView,
} from '../components/PageStateViews';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePreviewStateMode } from '../hooks/usePreviewStateMode';

export function NotFoundPage({ missingToken }: { missingToken?: string }) {
  useDocumentTitle('Link tidak ditemukan | splitId');
  const [previewState, setPreviewState] = usePreviewStateMode();

  return (
    <AppShell
      title="Link patungan nggak ketemu"
      subtitle={
        missingToken
          ? `Tautan "/g/${missingToken}" belum ada atau hanya tersimpan sementara di browser temanmu.`
          : 'Halaman yang kamu buka tidak tersedia di splitId.'
      }
      backTo="/"
      backLabel="Ke halaman utama"
      previewState={previewState}
      onChangePreviewState={setPreviewState}
      thumbAction={
        <div className="thumb-split">
          <Link to="/buat" className="btn btn--primary thumb-primary">
            Buat patungan baru
          </Link>
          <Link to="/g/trip-barelang" className="btn btn--quiet">
            Contoh Trip Barelang
          </Link>
        </div>
      }
    >
      {previewState === 'loading' ? (
        <LoadingLedgerView label="Lagi memeriksa link patungan..." />
      ) : previewState === 'error' ? (
        <ErrorStateView
          title="Link tidak bisa diakses"
          description="Pastikan link dari grup WhatsApp disalin utuh tanpa huruf yang terpotong."
          action={
            <Link to="/g/trip-barelang" className="btn btn--primary">
              Buka contoh Trip Barelang
            </Link>
          }
        />
      ) : previewState === 'empty' ? (
        <EmptyStateView
          title="Belum ada grup tersimpan di link ini"
          description="Di tahap prototipe ini, grup baru hidup di sesi browser saat ini. Kamu bisa buat grup baru atau buka grup contoh."
          action={
            <Link to="/buat" className="btn btn--primary">
              Buat patungan baru
            </Link>
          }
        />
      ) : (
        <section className="app-panel notfound-panel">
          <h2 className="panel-title">Kenapa ini bisa terjadi?</h2>
          <ul className="notfound-reasons">
            <li>Link dari WhatsApp terpotong sebagian saat disalin.</li>
            <li>Grup baru dibuat di perangkat lain dan belum tersambung ke server.</li>
            <li>Alamat URL yang diketik di browser memang tidak ada.</li>
          </ul>
          <div className="notfound-links">
            <Link to="/g/trip-barelang" className="btn btn--quiet">
              Lihat contoh Trip Barelang
            </Link>
            <Link to="/" className="inline-link">
              Kembali ke beranda
            </Link>
          </div>
        </section>
      )}
    </AppShell>
  );
}
