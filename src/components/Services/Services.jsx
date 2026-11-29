import ServiceCard from './ServiceCard';
import styles from './Services.module.css';
import shared from '../../styles/shared.module.css';

/**
 * @param {{
 *   label: string, heading: string, intro: string,
 *   services: Array<{ id: string, title: string, description: string, icon: string }>,
 * }} props
 */
export default function Services({
  label, heading, intro, services,
}) {
  return (
    <section id="services" className={shared.section} aria-labelledby="services-heading">
      <div className="container">
        <p className={shared.eyebrow}>{label}</p>
        <h2 id="services-heading" className={shared.heading}>{heading}</h2>
        <p className={shared.lead}>{intro}</p>
        <ul className={styles.grid}>
          {services.map((service) => (
            <li key={service.id} className={styles.item}>
              <ServiceCard
                title={service.title}
                description={service.description}
                icon={service.icon}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
