import { describe, expect, it } from 'vitest';
import { COOKIE_BROWSER_GUIDES, LEGAL_DOCUMENTS, type LegalDocId } from '../../data/legalDocuments';

describe('legalDocuments', () => {
  it('incluye términos, privacidad y cookies con título, subtítulo y secciones no vacías', () => {
    const docIds: LegalDocId[] = ['terminos', 'privacidad', 'cookies'];

    for (const id of docIds) {
      const doc = LEGAL_DOCUMENTS[id];
      expect(doc.id).toBe(id);
      expect(doc.title.trim().length).toBeGreaterThan(0);
      expect(doc.subtitle.trim().length).toBeGreaterThan(0);
      expect(doc.sections.length).toBeGreaterThan(0);

      for (const section of doc.sections) {
        expect(section.heading.trim().length).toBeGreaterThan(0);
        const contentCount = (section.paragraphs?.length ?? 0) + (section.bullets?.length ?? 0);
        expect(contentCount).toBeGreaterThan(0);
      }
    }
  });

  it('documenta las claves principales de almacenamiento local en la tabla de cookies', () => {
    const rows = LEGAL_DOCUMENTS.cookies.cookieTable ?? [];
    const joinedNames = rows.map((row) => row.name).join(' ');

    expect(rows.length).toBeGreaterThanOrEqual(6);
    expect(joinedNames).toContain('copias-gela-theme');
    expect(joinedNames).toContain('copias-gela-cart');
    expect(joinedNames).toContain('copias-gela-favorites');
    expect(joinedNames).toContain('copias-gela-cookies-consent-v1');
    expect(joinedNames).toContain('copias-gela-tyc-accepted-v1');
    expect(COOKIE_BROWSER_GUIDES.bullets?.length).toBeGreaterThan(0);
  });
});
