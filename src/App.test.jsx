import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import content from './content/pageContent.json';

describe('App structure', () => {
  it('has the required landmarks, ids and a single h1', () => {
    const { container } = render(<App />);
    expect(container.querySelector('header#top')).not.toBeNull();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    ['services', 'approach', 'register'].forEach((id) => {
      expect(container.querySelector(`main section#${id}`)).not.toBeNull();
    });
    expect(container.querySelector('footer section#privacy')).not.toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
  });

  it('only links to anchors that exist on the page', () => {
    const { container } = render(<App />);
    const anchors = [...container.querySelectorAll('a[href]')];
    expect(anchors.length).toBeGreaterThan(8);
    anchors.forEach((anchor) => {
      const href = anchor.getAttribute('href');
      expect(href).toMatch(/^#.+/);
      expect(container.querySelector(href)).not.toBeNull();
    });
  });

  it('marks the informative hero image for the 4G helper and keeps icons decorative', () => {
    const { container } = render(<App />);
    const hero = container.querySelector('img[data-hero]');
    expect(hero).toHaveAttribute('alt', content.hero.imageAlt);
    expect(hero).toHaveAttribute('width', '1200');
    expect(hero).toHaveAttribute('height', '960');
    content.services.forEach((service) => {
      expect(container.querySelector(`img[src="${service.icon}"]`)).toHaveAttribute('alt', '');
    });
  });

  it('renders every piece of supplied copy', () => {
    render(<App />);
    const texts = [
      content.hero.eyebrow, content.hero.heading, content.hero.body,
      content.servicesHeading, content.servicesIntro, content.approachHeading,
      ...content.services.flatMap((s) => [s.title, s.description]),
      ...content.approach.flatMap((s) => [s.title, s.body]),
      content.footer.tagline, content.footer.copyright, content.footer.privacyBody,
    ];
    texts.forEach((text) => {
      expect(screen.getAllByText(text, { exact: true }).length).toBeGreaterThan(0);
    });
  });
});
