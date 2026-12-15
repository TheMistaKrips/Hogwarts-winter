import { useEffect, useRef, useState } from 'react';
import { Divider } from './Decor.jsx';

// Плавное появление блока при прокрутке
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, style, ...rest }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ ...style, transitionDelay: delay ? `${delay}ms` : undefined }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function SectionTitle({ kicker, children, align = 'center', light = false }) {
  return (
    <Reveal className={`section-title section-title--${align} ${light ? 'section-title--light' : ''}`}>
      {kicker && <p className="section-title__kicker">{kicker}</p>}
      <h2>{children}</h2>
      <Divider />
    </Reveal>
  );
}
