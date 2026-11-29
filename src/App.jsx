import React from 'react';
import content from './data/pageContent.json';
import styles from './App.module.css';

// Build the refactored components and form; this is the working source preview.
export default function App() {
  return (
    <main className={styles.sourcePreview}>
      <img src="/assets/brand_logo.svg" alt="Rahul Mishra Advisory" width="280" height="64" />
      <h1>Rahul Mishra landing-page starter</h1>
      <p>Review the legacy code and supplied design references before implementing the React page.</p>
      <details>
        <summary>Provided service copy</summary>
        <ul>{content.services.map((service) => <li key={service.id}><strong>{service.title}</strong>: {service.description}</li>)}</ul>
      </details>
    </main>
  );
}
