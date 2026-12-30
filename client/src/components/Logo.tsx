import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'dark' | 'light';
}

export function Logo({ variant = 'dark' }: LogoProps) {
  const src = variant === 'light' ? '/brand/logo-light.svg' : '/brand/logo.svg';

  return (
    <Link to="/" className="brand-link" aria-label="splitId beranda">
      <img
        src={src}
        alt=""
        width={118}
        height={40}
        className="brand-logo"
      />
    </Link>
  );
}
