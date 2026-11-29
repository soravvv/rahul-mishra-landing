import styles from './Services.module.css';

/**
 * One service card. The icon is decorative (empty alt) because the heading
 * right after it says the same thing.
 * @param {{ title: string, description: string, icon: string }} props
 */
export default function ServiceCard({ title, description, icon }) {
  return (
    <article className={styles.card}>
      <img className={styles.icon} src={icon} alt="" width="64" height="64" loading="lazy" />
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
    </article>
  );
}
