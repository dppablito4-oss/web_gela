const paths = {
  logo: 'M12 6.5C9 4.6 5.6 4.1 2.5 5.2v13.1c3.1-1.1 6.5-.6 9.5 1.2 3-1.8 6.4-2.3 9.5-1.2V5.2C18.4 4.1 15 4.6 12 6.5Zm0 0v13',
  search: 'M20 20l-4.2-4.2m1.2-4.3a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z',
  moon: 'M20.4 15.3A8.5 8.5 0 0 1 8.7 3.6 8.6 8.6 0 1 0 20.4 15.3Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19m11-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  close: 'm6 6 12 12M6 18 18 6',
  pin: 'M19 10c0 4.7-7 10-7 10S5 14.7 5 10a7 7 0 0 1 14 0Zm-4.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  cuadernos: 'M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6V3ZM3 7h5m-5 5h5m-5 5h5m3-9h5m-5 4h3',
  escritura: 'm4 16-1 5 5-1L21 7l-4-4L4 16Zm0 0 4 4M14.5 5.5l4 4',
  arte: 'M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 1.6-3.1 1.5 1.5 0 0 1 1.2-2.4H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Zm-5 8h.1m3-4h.1m4.3.2h.1m3 3.3h.1',
  papeleria: 'M8 3h8l4 4v12H8V3Zm8 0v5h4M4 7v15h12m-5-10h6m-6 3h6',
  escolares: 'M9 5V4a3 3 0 0 1 6 0v1M5 19V11a7 7 0 0 1 14 0v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Zm3-1v-4h8v4H8Z',
  oficina: 'M3 5h7l2 3h9v12H3V5Zm0 6h18',
};

export function StoreIcon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
