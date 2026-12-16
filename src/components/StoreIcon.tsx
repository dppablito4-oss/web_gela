const iconNodes = {
  search: ['M20 20l-4.2-4.2m1.2-4.3a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z'],
  moon: ['M20.4 15.3A8.5 8.5 0 0 1 8.7 3.6 8.6 8.6 0 1 0 20.4 15.3Z'],
  sun: [
    'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19m11-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  ],
  arrow: ['M4 12h15m-6-6 6 6-6 6'],
  close: ['m6 6 12 12M6 18 18 6'],
  pin: [
    'M19 10c0 4.7-7 10-7 10S5 14.7 5 10a7 7 0 0 1 14 0Z',
    'M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  ],
  cart: [
    'M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 7H6.2',
    'M9.5 20a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z',
    'M17.5 20a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z',
  ],
  plus: ['M12 5v14M5 12h14'],
  minus: ['M5 12h14'],
  check: ['M5 12.5 9.5 17 19 7.5'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M7 7l1 13h8l1-13'],
  whatsapp: [
    'M20 11.5a8.5 8.5 0 0 1-12.6 7.4L4 20l1.1-3.3A8.5 8.5 0 1 1 20 11.5Z',
    'M9.3 8.8c-.2 0-.5.2-.7.5-.2.3-.7.9-.7 2.1s.8 2.4.9 2.6c.1.2 1.6 2.5 3.9 3.4 1.9.8 2.3.6 2.7.6.4-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.3-.2-.7-.4l-1.3-.6c-.2-.1-.4 0-.5.2l-.5.7c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.2-.7-.7-1.2-1.5-1.3-1.8-.1-.2 0-.4.1-.5l.5-.6c.1-.2.2-.3.3-.5 0-.2 0-.4-.1-.5l-.6-1.4c-.2-.4-.4-.4-.6-.4Z',
  ],
  copy: [
    'M9 9h10v11H9z',
    'M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
  ],
  book: [
    'M4 19.5A2.5 2.5 0 0 1 6.5 17H20',
    'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z',
  ],
  creditCard: ['M3 6h18v12H3z', 'M3 10h18', 'M7 15h4'],
  cuadernos: ['M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6V3ZM3 7h5m-5 5h5m-5 5h5m3-9h5m-5 4h3'],
  escritura: ['m4 16-1 5 5-1L21 7l-4-4L4 16Zm0 0 4 4M14.5 5.5l4 4'],
  arte: ['M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 1.6-3.1 1.5 1.5 0 0 1 1.2-2.4H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Zm-5 8h.1m3-4h.1m4.3.2h.1m3 3.3h.1'],
  papeleria: ['M8 3h8l4 4v12H8V3Zm8 0v5h4M4 7v15h12m-5-10h6m-6 3h6'],
  escolares: ['M9 5V4a3 3 0 0 1 6 0v1M5 19V11a7 7 0 0 1 14 0v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Zm3-1v-4h8v4H8Z'],
  oficina: ['M3 5h7l2 3h9v12H3V5Zm0 6h18'],
} as const;

export type StoreIconName = keyof typeof iconNodes;

export function StoreIcon({ name, size = 18 }: { name: StoreIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconNodes[name].map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
