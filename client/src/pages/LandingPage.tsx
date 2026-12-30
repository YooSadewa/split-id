import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { FaqSection } from '../components/FaqSection';
import { HeroReceiptDemo } from '../components/HeroReceiptDemo';
import { SituationSwitcher } from '../components/SituationSwitcher';
import { SplitIdLogo } from '../components/SplitIdLogo';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type SectionId = 'cara-kerja' | 'situasi' | 'faq';

const NAV_ITEMS: Array<{ id: SectionId; label: string }> = [
  { id: 'cara-kerja', label: 'Cara kerja' },
  { id: 'situasi', label: 'Situasi' },
  { id: 'faq', label: 'Tanya jawab' },
];

const STEPS = [
  {
    title: 'Foto atau unggah struk',
    body: 'Item, harga satuan, PB1, dan service langsung terbaca jadi daftar yang rapi.',
    previewLabel: '2x Bakmi Ayam Jamur',
    previewValue: 'Rp76.000',
  },
  {
    title: 'Bagikan link ke WhatsApp',
    body: 'Teman buka link dari browser HP, pilih namanya, lalu centang pesanannya sendiri.',
    previewLabel: 'split.id/kopi-senja',
    previewValue: 'Tanpa login',
  },
  {
    title: 'Tahu siapa bayar ke siapa',
    body: 'Lihat nominal pas per orang lengkap dengan nomor rekening, e-wallet, atau QRIS.',
    previewLabel: 'Dina bayar ke Raka',
    previewValue: 'Rp62.100',
  },
];

export function LandingPage() {
  useDocumentTitle('splitId, Patungan beres, pertemanan awet');
  const stepsListRef = useRef<HTMLOListElement>(null);
  const scrollFrameRef = useRef<number | null>(null);
  const cleanupInterruptRef = useRef<(() => void) | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [stepsRevealed, setStepsRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduced || !('IntersectionObserver' in window);
  });

  const cancelSmoothScroll = useCallback(() => {
    if (scrollFrameRef.current !== null) {
      window.cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    }
    if (cleanupInterruptRef.current) {
      cleanupInterruptRef.current();
      cleanupInterruptRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelSmoothScroll();
  }, [cancelSmoothScroll]);

  useEffect(() => {
    if (stepsRevealed) return;
    const el = stepsListRef.current;
    if (!el) return;

    try {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        const frame = window.requestAnimationFrame(() => setStepsRevealed(true));
        return () => window.cancelAnimationFrame(frame);
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
              setStepsRevealed(true);
              observer.disconnect();
              break;
            }
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      );

      observer.observe(el);
      return () => observer.disconnect();
    } catch {
      const frame = window.requestAnimationFrame(() => setStepsRevealed(true));
      return () => window.cancelAnimationFrame(frame);
    }
  }, [stepsRevealed]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const targets = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionId);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 },
    );

    for (const el of targets) observer.observe(el);

    const handleScrollTop = () => {
      if (window.scrollY < 120) setActiveSection(null);
    };
    window.addEventListener('scroll', handleScrollTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollTop);
    };
  }, []);

  const handleAnchorScroll = (e: MouseEvent<HTMLAnchorElement>, targetId: SectionId) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    cancelSmoothScroll();
    setActiveSection(targetId);

    const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 57;
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const targetY = Math.min(
      maxScroll,
      Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - 16),
    );

    window.history.replaceState(null, '', `#${targetId}`);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !window.requestAnimationFrame) {
      window.scrollTo(0, targetY);
      return;
    }

    const startY = window.scrollY;
    const delta = targetY - startY;
    if (Math.abs(delta) < 2) return;

    const duration = Math.min(480, Math.max(260, Math.round(Math.abs(delta) * 0.28)));
    let startTime: number | null = null;

    const onUserInterrupt = () => {
      cancelSmoothScroll();
    };

    const cleanupInterrupts = () => {
      window.removeEventListener('wheel', onUserInterrupt);
      window.removeEventListener('touchstart', onUserInterrupt);
      window.removeEventListener('keydown', onUserInterrupt);
    };
    cleanupInterruptRef.current = cleanupInterrupts;

    window.addEventListener('wheel', onUserInterrupt, { passive: true, once: true });
    window.addEventListener('touchstart', onUserInterrupt, { passive: true, once: true });
    window.addEventListener('keydown', onUserInterrupt, { once: true });

    const step = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, Math.round(startY + delta * eased));

      if (progress < 1) {
        scrollFrameRef.current = window.requestAnimationFrame(step);
      } else {
        cancelSmoothScroll();
      }
    };

    scrollFrameRef.current = window.requestAnimationFrame(step);
  };

  return (
    <>
      <a className="skip" href="#main">
        Lewati ke konten utama
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label="splitId beranda">
            <SplitIdLogo />
            <span className="wordmark">splitId</span>
          </Link>

          <nav className="site-nav" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={isActive ? 'nav-link is-active' : 'nav-link'}
                  onClick={(e) => handleAnchorScroll(e, item.id)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <Link to="/buat" className="btn btn--quiet nav-cta">
            Buat patungan
          </Link>
        </div>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-heading">
          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 id="hero-heading" className="hero-title">
                Patungan beres, pertemanan awet.
              </h1>
              <p className="hero-lede">
                Foto struk dari HP, pilih itemmu, langsung tahu siapa bayar ke siapa.
              </p>
              <div className="hero-actions">
                <Link to="/buat" className="btn btn--primary">
                  Buat patungan
                </Link>
                <a
                  href="#cara-kerja"
                  className="hero-text-link"
                  onClick={(e) => handleAnchorScroll(e, 'cara-kerja')}
                >
                  Cara kerjanya
                </a>
              </div>
            </div>

            <div className="hero-visual">
              <HeroReceiptDemo />
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="steps" aria-labelledby="steps-heading">
          <div className="container">
            <div className="section-head">
              <h2 id="steps-heading" className="section-title">
                Dari foto struk ke lunas dalam tiga langkah.
              </h2>
              <p className="section-lede">
                Tanpa catat ulang manual dan tanpa tagih satu per satu di chat.
              </p>
            </div>

            <ol ref={stepsListRef} className="steps-ledger">
              {STEPS.map((step, idx) => (
                <li
                  key={step.title}
                  data-reveal="step"
                  className={stepsRevealed ? 'step-row is-in' : 'step-row'}
                  style={{ '--i': idx } as CSSProperties}
                >
                  <div className="step-copy">
                    <h3 className="step-title">{step.title}</h3>
                    <p className="step-body">{step.body}</p>
                  </div>
                  <div className="step-preview">
                    <span>{step.previewLabel}</span>
                    <span className="step-preview__val num">{step.previewValue}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <SituationSwitcher />

        <FaqSection />

        <section className="closing-stub" aria-labelledby="closing-heading">
          <div className="container closing-inner">
            <div className="closing-copy">
              <h2 id="closing-heading" className="closing-title">
                Siap beresin patungan berikutnya?
              </h2>
              <p className="closing-lede">
                Langsung jalan di browser HP, cukup kirim satu link ke grup WhatsApp.
              </p>
            </div>
            <Link to="/buat" className="btn btn--primary">
              Buat patungan
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <Link to="/" className="brand-link" aria-label="splitId beranda">
              <SplitIdLogo />
              <span className="wordmark">splitId</span>
            </Link>
            <p className="footer-tagline">Patungan beres, pertemanan awet.</p>
          </div>
          <ul className="footer-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleAnchorScroll(e, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/buat">Buat patungan</Link>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
