import {
  useCallback, useEffect, useId, useRef, useState,
} from 'react';
import BrandLogo from '../Brand/BrandLogo';
import styles from './Header.module.css';

/**
 * Site header with primary navigation.
 * Below 1024px the links sit behind a disclosure button; from 1024px they are
 * always shown (CSS decides, so there is no resize script).
 *
 * @param {{ brand: string, links: Array<{ label: string, href: string }> }} props
 */
export default function Header({ brand, links }) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const menuId = useId();

  const closeMenu = useCallback(() => setIsOpen(false), []);

  // Escape closes the open menu and returns focus to its button.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <header id="top" className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <BrandLogo name={brand} />
        <nav className={styles.nav} aria-label="Primary">
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={isOpen}
            aria-controls={menuId}
            onClick={() => setIsOpen((open) => !open)}
          >
            Menu
          </button>
          <ul id={menuId} className={styles.list} data-open={isOpen}>
            {links.map((link) => (
              <li key={link.href}>
                <a className={styles.link} href={link.href} onClick={closeMenu}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
