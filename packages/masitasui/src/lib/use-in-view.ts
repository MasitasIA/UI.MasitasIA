import { useEffect, useState, type RefObject } from 'react';

/**
 * Indica si un elemento está dentro del viewport. Sirve para pausar animaciones
 * y canvas que no se ven. Sin IntersectionObserver (SSR/tests) devuelve `true`.
 */
export function useInView(
  ref: RefObject<Element | null>,
  options: { rootMargin?: string; once?: boolean } = {},
): boolean {
  const { rootMargin = '0px', once = false } = options;
  const [inView, setInView] = useState(
    () => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, rootMargin, once]);

  return inView;
}
