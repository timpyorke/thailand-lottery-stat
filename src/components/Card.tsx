import type { ReactNode, CSSProperties } from 'react';

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
  label?: string;
}

export function Card({ children, style, label }: CardProps) {
  return (
    <section
      data-screen-label={label}
      style={{
        background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 14,
        padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 18,
        position: 'relative', overflow: 'hidden',
        ...style,
      }}
    >
      {children}
    </section>
  );
}
