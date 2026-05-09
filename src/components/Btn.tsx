import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'base' | 'primary';
  children?: ReactNode;
}

export function Btn({ children, variant, ...rest }: BtnProps) {
  const base = { padding: '8px 12px', border: '1px solid var(--line-2)', borderRadius: 7, fontSize: 12, color: 'var(--ink-dim)' };
  const primary = { padding: '8px 12px', border: '1px solid var(--gold)', borderRadius: 7, fontSize: 12, color: 'var(--gold)', background: 'rgba(217,170,90,0.06)' };
  return (
    <button className="mono" style={variant === 'primary' ? primary : base} {...rest}>
      {children}
    </button>
  );
}
