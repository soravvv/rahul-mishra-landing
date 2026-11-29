import styles from './Hero.module.css';
import shared from '../../styles/shared.module.css';

/**
 * Hero with the page's only h1 and the measured hero image (data-hero).
 * @param {{ hero: {
 *   eyebrow: string, heading: string, body: string, image: string, imageAlt: string,
 *   primary: { label: string, href: string }, secondary: { label: string, href: string },
 * } }} props
 */
export default function Hero({ hero }) {
  return (
    <section className={`container ${styles.hero}`} aria-labelledby="hero-heading">
      <div className={styles.copy}>
        <p className={shared.eyebrow}>{hero.eyebrow}</p>
        <h1 id="hero-heading" className={styles.heading}>{hero.heading}</h1>
        <p className={styles.body}>{hero.body}</p>
        <div className={styles.actions}>
          <a className={shared.buttonPrimary} href={hero.primary.href}>{hero.primary.label}</a>
          <a className={shared.buttonSecondary} href={hero.secondary.href}>
            {hero.secondary.label}
          </a>
        </div>
      </div>
      <img
        className={styles.image}
        src={hero.image}
        alt={hero.imageAlt}
        width="1200"
        height="960"
        fetchPriority="high"
        decoding="async"
        data-hero=""
      />
    </section>
  );
}
