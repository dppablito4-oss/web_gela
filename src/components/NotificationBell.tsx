import { useEffect, useId, useRef, useState } from 'react';
import { StoreIcon } from './StoreIcon';

const NOTICES_READ_KEY = 'copias-gela-notices-read-v1';

interface NoticeItem {
  id: string;
  title: string;
  detail: string;
  actionType: 'section' | 'new' | 'catalog';
  target?: string;
}

const STORE_NOTICES: NoticeItem[] = [
  {
    id: 'unheval-2026',
    title: 'Exámenes UNHEVAL 2026 disponibles',
    detail: 'Compilados impresos del 2020 al 2026 para las cinco áreas de postulación.',
    actionType: 'section',
    target: 'servicios',
  },
  {
    id: 'nuevos-utiles',
    title: 'Nuevos ingresos en tienda',
    detail: 'Cuaderno espiral A4, Libreta cosida A5 y Mochila escolar ya disponibles.',
    actionType: 'new',
  },
  {
    id: 'envio-huanuco',
    title: 'Envío gratis en Huánuco desde S/ 50',
    detail: 'Arma tu lista o recoge en mostrador sin costo frente a la UNHEVAL.',
    actionType: 'catalog',
  },
];

interface NotificationBellProps {
  favoriteCount: number;
  onNavigateSection: (sectionId: string) => void;
  onFilterNew: () => void;
  onFilterFavorites: () => void;
}

function readReadNoticeIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(NOTICES_READ_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function NotificationBell({
  favoriteCount,
  onNavigateSection,
  onFilterNew,
  onFilterFavorites,
}: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(readReadNoticeIds);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverId = useId();

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTICES_READ_KEY, JSON.stringify(readIds));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [readIds]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const unreadCount = STORE_NOTICES.filter((notice) => !readIds.includes(notice.id)).length;

  const markAllRead = () => {
    setReadIds(STORE_NOTICES.map((n) => n.id));
  };

  const handleNoticeClick = (notice: NoticeItem) => {
    setReadIds((prev) => (prev.includes(notice.id) ? prev : [...prev, notice.id]));
    setIsOpen(false);

    if (notice.actionType === 'section' && notice.target) {
      onNavigateSection(notice.target);
    } else if (notice.actionType === 'new') {
      onFilterNew();
    } else {
      onNavigateSection('catalogo');
    }
  };

  return (
    <div ref={containerRef} className="bell-wrapper">
      <button
        type="button"
        className="bell-trigger"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        aria-label={
          unreadCount > 0
            ? `Notificaciones (${unreadCount} sin leer)`
            : 'Notificaciones (todo leído)'
        }
        title="Novedades de Copias Gela"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <StoreIcon name="bell" size={18} />
        {unreadCount > 0 && (
          <span className="bell-badge" aria-hidden="true">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          id={popoverId}
          className="bell-popover"
          role="dialog"
          aria-label="Avisos de Copias Gela"
        >
          <div className="bell-popover-head">
            <div>
              <strong>Novedades</strong>
              <small>Mostrador Copias Gela</small>
            </div>
            <button
              type="button"
              className="bell-mark-read"
              onClick={markAllRead}
              disabled={unreadCount === 0}
            >
              Marcar todo leído
            </button>
          </div>

          <ul className="bell-notices-list">
            {STORE_NOTICES.map((notice) => {
              const isRead = readIds.includes(notice.id);
              return (
                <li key={notice.id}>
                  <button
                    type="button"
                    className={`bell-notice-item${isRead ? ' is-read' : ''}`}
                    onClick={() => handleNoticeClick(notice)}
                  >
                    <span className="bell-notice-dot" aria-hidden="true" />
                    <span className="bell-notice-body">
                      <strong>{notice.title}</strong>
                      <span>{notice.detail}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="bell-popover-foot">
            <button
              type="button"
              className="bell-favorites-link"
              onClick={() => {
                setIsOpen(false);
                onFilterFavorites();
              }}
            >
              <StoreIcon name="heart" size={15} filled={favoriteCount > 0} />
              <span>
                {favoriteCount > 0
                  ? `Ver ${favoriteCount} ${favoriteCount === 1 ? 'producto guardado' : 'productos guardados'}`
                  : 'Ver guardados en este navegador'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
