import { STOREFRONT } from '../data/storefront';

export function StoreBrand() {
  return (
    <a className="brand" href="#inicio">
      <img className="brand-mark" src={`${import.meta.env.BASE_URL}copias-gela.svg`} alt="" width={42} height={42} />
      <span>{STOREFRONT.name}</span>
    </a>
  );
}
