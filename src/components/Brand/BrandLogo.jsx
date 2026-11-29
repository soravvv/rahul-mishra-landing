import styles from './BrandLogo.module.css';

/**
 * The supplied brand logo (280 × 64 SVG) linked to the top of the page.
 * @param {{ name: string, className?: string }} props
 */
export default function BrandLogo({ name, className = '' }) {
  return (
    <a className={`${styles.link} ${className}`.trim()} href="#top">
      <img
        className={styles.image}
        src="/assets/brand_logo.svg"
        width="280"
        height="64"
        alt={name}
      />
    </a>
  );
}
