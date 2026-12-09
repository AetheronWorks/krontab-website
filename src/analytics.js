/* Privacy-conscious event hook. No third-party script is loaded here.
   Events go to window.dataLayer, and to Plausible if the founder adds it.
   Never pass names, emails or phone numbers. */
export function track(name, props = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...props });
  if (typeof window.plausible === 'function') window.plausible(name, { props });
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
