import BrandLogo from '../Brand/BrandLogo';
import styles from './Footer.module.css';

/**
 * @param {{ brand: string, footer: {
 *   tagline: string, copyright: string, privacyHeading: string, privacyBody: string,
 *   links: Array<{ label: string, href: string }>,
 * } }} props
 */
export default function Footer({ brand, footer }) {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <BrandLogo name={brand} />
          <p className={styles.tagline}>{footer.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className={styles.links}>
            {footer.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <section id="privacy" className={styles.privacy} aria-labelledby="privacy-heading">
          <h2 id="privacy-heading" className={styles.privacyHeading}>{footer.privacyHeading}</h2>
          <p>{footer.privacyBody}</p>
        </section>
        <p className={styles.copyright}>{footer.copyright}</p>
      </div>
    </footer>
  );
}
