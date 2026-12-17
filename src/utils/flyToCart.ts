export interface FlyToCartOptions {
  imageSrc?: string;
  sourceElement?: HTMLElement | null;
}

const FLY_DURATION_MS = 620;

export function triggerFlyToCart({ imageSrc, sourceElement }: FlyToCartOptions = {}): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;

  const cartTrigger = document.querySelector<HTMLElement>('.header-cart-trigger');
  if (!cartTrigger) return false;

  const cartRect = cartTrigger.getBoundingClientRect();
  if (cartRect.width === 0 && cartRect.height === 0) return false;

  let originRect: DOMRect | null = null;
  if (sourceElement?.isConnected) {
    const rect = sourceElement.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) originRect = rect;
  }

  if (!originRect) {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.closest('main')) {
      const rect = active.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) originRect = rect;
    }
  }

  const startX = originRect ? originRect.left + originRect.width / 2 : window.innerWidth * 0.5;
  const startY = originRect ? originRect.top + originRect.height / 2 : window.innerHeight * 0.6;
  const midX = window.innerWidth * 0.5;
  const midY = Math.max(96, Math.min(window.innerHeight * 0.44, startY - 24));
  const endX = cartRect.left + cartRect.width / 2;
  const endY = cartRect.top + cartRect.height / 2;

  const flyNode = document.createElement('div');
  flyNode.className = 'cart-fly-item';
  flyNode.setAttribute('aria-hidden', 'true');

  if (imageSrc) {
    const img = document.createElement('img');
    img.src = imageSrc;
    img.alt = '';
    img.className = 'cart-fly-img';
    flyNode.appendChild(img);
  } else {
    const badge = document.createElement('span');
    badge.className = 'cart-fly-dot';
    badge.textContent = '+1';
    flyNode.appendChild(badge);
  }

  document.body.appendChild(flyNode);

  if (typeof flyNode.animate !== 'function') {
    flyNode.remove();
    return false;
  }

  let removed = false;
  const cleanup = () => {
    if (removed) return;
    removed = true;
    flyNode.remove();
  };

  const animation = flyNode.animate(
    [
      {
        transform: `translate3d(${startX}px, ${startY}px, 0) translate(-50%, -50%) scale(0.65)`,
        opacity: 0.95,
      },
      {
        transform: `translate3d(${midX}px, ${midY}px, 0) translate(-50%, -50%) scale(1.08)`,
        opacity: 1,
        offset: 0.42,
      },
      {
        transform: `translate3d(${endX}px, ${endY}px, 0) translate(-50%, -50%) scale(0.22)`,
        opacity: 0.15,
      },
    ],
    {
      duration: FLY_DURATION_MS,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    },
  );

  animation.onfinish = cleanup;
  animation.oncancel = cleanup;
  window.setTimeout(cleanup, FLY_DURATION_MS + 140);
  return true;
}
