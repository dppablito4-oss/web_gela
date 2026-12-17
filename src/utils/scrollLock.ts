interface LockHandle {
  scroller: HTMLElement | null;
}

const activeLocks: LockHandle[] = [];
let originalRootOverflow = '';
let originalBodyOverflow = '';

function getTopScroller(): HTMLElement | null {
  return activeLocks.length > 0 ? activeLocks[activeLocks.length - 1].scroller : null;
}

function findScrollableWithin(target: Node | null, boundary: HTMLElement | null): HTMLElement | null {
  if (!boundary || !target || !boundary.contains(target)) return null;

  let current: HTMLElement | null = target instanceof HTMLElement ? target : target.parentElement;
  while (current) {
    if (current.scrollHeight > current.clientHeight + 1) {
      const overflowY = window.getComputedStyle(current).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll' || current === boundary) {
        return current;
      }
    }
    if (current === boundary) break;
    current = current.parentElement;
  }

  return null;
}

function handleWheel(event: WheelEvent) {
  if (activeLocks.length === 0) return;
  const scroller = getTopScroller();
  const target = event.target instanceof Node ? event.target : null;
  const activeScroller = findScrollableWithin(target, scroller);

  if (!activeScroller) {
    event.preventDefault();
    return;
  }

  const maxScrollTop = activeScroller.scrollHeight - activeScroller.clientHeight;
  const atTop = activeScroller.scrollTop <= 0 && event.deltaY < 0;
  const atBottom = activeScroller.scrollTop >= maxScrollTop - 1 && event.deltaY > 0;
  if (atTop || atBottom) {
    event.preventDefault();
  }
}

function handleTouchMove(event: TouchEvent) {
  if (activeLocks.length === 0 || event.touches.length > 1) return;
  const scroller = getTopScroller();
  const target = event.target instanceof Node ? event.target : null;
  const activeScroller = findScrollableWithin(target, scroller);

  if (!activeScroller) {
    event.preventDefault();
  }
}

/**
 * Bloquea el scroll del documento mientras un overlay o drawer está abierto
 * sin alterar `position: sticky` de la cabecera.
 */
export function lockPageScroll(scroller: HTMLElement | null): () => void {
  const handle: LockHandle = { scroller };
  if (activeLocks.length === 0) {
    originalRootOverflow = document.documentElement.style.overflow;
    originalBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
  }
  activeLocks.push(handle);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const index = activeLocks.lastIndexOf(handle);
    if (index !== -1) activeLocks.splice(index, 1);

    if (activeLocks.length === 0) {
      document.removeEventListener('wheel', handleWheel);
      document.removeEventListener('touchmove', handleTouchMove);
      document.documentElement.style.overflow = originalRootOverflow;
      document.body.style.overflow = originalBodyOverflow;
    }
  };
}
