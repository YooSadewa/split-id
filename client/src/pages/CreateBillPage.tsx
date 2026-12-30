import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import {
  EmptyStateView,
  ErrorStateView,
  LoadingLedgerView,
} from '../components/PageStateViews';
import { useSplitSession } from '../context/splitSessionStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePreviewStateMode } from '../hooks/usePreviewStateMode';

const QUICK_PRESETS = [
  {
    label: 'Trip bareng',
    name: 'Trip Barelang',
    members: ['Raka', 'Dina', 'Tama', 'Nadia', 'Bima'],
  },
  {
    label: 'Nongkrong kafe',
    name: 'Ngopi Sore Senja',
    members: ['Raka', 'Dina', 'Nadia'],
  },
  {
    label: 'Tagihan kontrakan',
    name: 'Kontrakan Bulan Ini',
    members: ['Bima', 'Arif', 'Gilang'],
  },
];

export function CreateBillPage() {
  useDocumentTitle('Buat patungan baru | splitId');
  const navigate = useNavigate();
  const { createGroup } = useSplitSession();
  const [previewState, setPreviewState] = usePreviewStateMode();

  const [groupName, setGroupName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [members, setMembers] = useState<string[]>([]);
  const [newMember, setNewMember] = useState('');
  const [bankInfo, setBankInfo] = useState('');
  const [formError, setFormError] = useState('');
  const [errorField, setErrorField] = useState<'groupName' | 'members' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const groupNameRef = useRef<HTMLInputElement>(null);
  const memberInputRef = useRef<HTMLInputElement>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const focusField = (target: 'groupName' | 'members') => {
    setErrorField(target);
    window.requestAnimationFrame(() => {
      if (target === 'groupName') {
        groupNameRef.current?.focus();
      } else {
        memberInputRef.current?.focus();
      }
    });
  };

  const handleAddMember = () => {
    const clean = newMember.trim();
    if (!clean) {
      setFormError('Tulis nama anggota terlebih dulu sebelum menekan Tambah.');
      focusField('members');
      return;
    }
    if (members.some((m) => m.toLowerCase() === clean.toLowerCase())) {
      setFormError(`Nama "${clean}" sudah ada di daftar anggota.`);
      focusField('members');
      return;
    }
    setMembers((prev) => [...prev, clean]);
    setNewMember('');
    setFormError('');
    setErrorField(null);
  };

  const handleRemoveMember = (index: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== index));
    setFormError('');
    setErrorField(null);
  };

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    setGroupName(preset.name);
    setMembers(preset.members);
    setFormError('');
    setErrorField(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (previewState === 'empty') {
      setPreviewState('normal');
      return;
    }

    if (!groupName.trim()) {
      setFormError('Nama grup belum diisi. Tulis nama acaranya dulu.');
      focusField('groupName');
      return;
    }

    let finalMembers = [...members];
    const pendingMember = newMember.trim();
    if (pendingMember) {
      if (finalMembers.some((m) => m.toLowerCase() === pendingMember.toLowerCase())) {
        setFormError(`Nama "${pendingMember}" sudah ada di daftar anggota.`);
        focusField('members');
        return;
      }
      finalMembers = [...finalMembers, pendingMember];
      setMembers(finalMembers);
      setNewMember('');
    }

    if (finalMembers.length < 2) {
      setFormError('Tambahkan minimal 2 anggota supaya bisa patungan.');
      focusField('members');
      return;
    }

    setFormError('');
    setErrorField(null);
    setIsSubmitting(true);
    submitTimerRef.current = window.setTimeout(() => {
      const token = createGroup({
        name: groupName,
        subtitle,
        memberNames: finalMembers,
        bankInfo,
      });
      setIsSubmitting(false);
      navigate(`/g/${token}`);
    }, 350);
  };

  return (
    <AppShell
      title="Buat patungan baru"
      subtitle="Isi nama grup dan siapa saja yang ikut. Nanti tinggal bagikan link-nya ke WhatsApp."
      backTo="/g/trip-barelang"
      backLabel="Contoh: Trip Barelang"
      previewState={previewState}
      onChangePreviewState={setPreviewState}
      thumbAction={
        previewState === 'normal' ? (
          <button
            type="submit"
            form="create-group-form"
            className="btn btn--primary thumb-primary"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Menyiapkan link...' : 'Buat & buka link grup'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--primary thumb-primary"
            onClick={() => setPreviewState('normal')}
          >
            Kembali ke formulir
          </button>
        )
      }
    >
      {previewState === 'loading' ? (
        <LoadingLedgerView label="Lagi menyiapkan formulir grup patungan..." />
      ) : previewState === 'error' ? (
        <ErrorStateView
          title="Gagal membuat grup patungan"
          description="Koneksi sempat terputus saat menyiapkan link grup. Coba muat ulang formulirnya."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setPreviewState('normal')}
            >
              Coba lagi
            </button>
          }
        />
      ) : previewState === 'empty' ? (
        <EmptyStateView
          title="Belum ada draf grup"
          description="Mulai dari contoh cepat atau isi sendiri nama grup dan teman-teman yang ikut patungan."
          action={
            <>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setGroupName('');
                  setMembers([]);
                  setPreviewState('normal');
                }}
              >
                Isi grup baru
              </button>
              <Link to="/g/trip-barelang" className="btn btn--quiet">
                Buka contoh Trip Barelang
              </Link>
            </>
          }
        />
      ) : (
        <form
          id="create-group-form"
          className="app-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="preset-strip" aria-label="Contoh cepat">
            <span className="field-hint">Mulai cepat:</span>
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="chip-btn"
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="app-panel">
            <div className="field-group">
              <label htmlFor="group-name" className="field-label">
                Nama grup atau acara
              </label>
              <input
                ref={groupNameRef}
                id="group-name"
                type="text"
                className="field-input"
                placeholder="Misal: Trip Barelang atau Bukber Alumni"
                value={groupName}
                aria-invalid={errorField === 'groupName'}
                aria-describedby={errorField === 'groupName' ? 'create-form-error' : undefined}
                onChange={(e) => {
                  setGroupName(e.target.value);
                  if (errorField === 'groupName') {
                    setFormError('');
                    setErrorField(null);
                  }
                }}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="group-subtitle" className="field-label">
                Catatan singkat (opsional)
              </label>
              <input
                id="group-subtitle"
                type="text"
                className="field-input"
                placeholder="Misal: Weekend di Batam, 28-29 Des"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="member-input" className="field-label">
                Anggota yang ikut ({members.length} orang)
              </label>
              <div className="inline-add-row">
                <input
                  ref={memberInputRef}
                  id="member-input"
                  type="text"
                  className="field-input"
                  placeholder="Tambah nama teman"
                  value={newMember}
                  aria-invalid={errorField === 'members'}
                  aria-describedby={errorField === 'members' ? 'create-form-error' : undefined}
                  onChange={(e) => {
                    setNewMember(e.target.value);
                    if (errorField === 'members') {
                      setFormError('');
                      setErrorField(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddMember();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn--quiet"
                  onClick={handleAddMember}
                >
                  Tambah
                </button>
              </div>

              {members.length === 0 ? (
                <p className="empty-inline">
                  Belum ada anggota. Masukkan minimal 2 nama teman di atas.
                </p>
              ) : (
                <ul className="member-chips" aria-label="Daftar anggota">
                  {members.map((member, idx) => (
                    <li key={member} className="member-chip">
                      <span>
                        {member}
                        {idx === 0 ? ' (pembuat)' : ''}
                      </span>
                      <button
                        type="button"
                        className="chip-remove"
                        aria-label={`Hapus ${member}`}
                        onClick={() => handleRemoveMember(idx)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="bank-info" className="field-label">
                Info transfer pembuat grup (opsional)
              </label>
              <input
                id="bank-info"
                type="text"
                className="field-input"
                placeholder="Misal: BCA 8820441209 a.n. Raka atau GoPay"
                value={bankInfo}
                onChange={(e) => setBankInfo(e.target.value)}
              />
              <p className="field-hint">
                Teman bisa menyalin nomor rekening atau e-wallet ini di halaman pelunasan.
              </p>
            </div>

            {formError ? (
              <p id="create-form-error" className="form-error" role="alert">
                {formError}
              </p>
            ) : null}
          </div>

          <div className="inline-sample-note">
            <span>Ingin langsung lihat grup yang sudah berisi 6 transaksi?</span>
            <Link to="/g/trip-barelang" className="inline-link">
              Buka contoh Trip Barelang
            </Link>
          </div>
        </form>
      )}
    </AppShell>
  );
}
