import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from './Header';
import content from '../../content/pageContent.json';

describe('Header', () => {
  it('toggles the collapsed menu with aria-expanded and closes it with Escape', async () => {
    const user = userEvent.setup();
    render(<Header brand={content.brand} links={content.navigation} />);
    const toggle = screen.getByRole('button', { name: 'Menu' });
    const list = document.getElementById(toggle.getAttribute('aria-controls'));

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(list).toHaveAttribute('data-open', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(list).toHaveAttribute('data-open', 'true');

    await user.tab();
    expect(screen.getByRole('link', { name: 'Services' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes the menu when a link is chosen', async () => {
    const user = userEvent.setup();
    render(<Header brand={content.brand} links={content.navigation} />);
    const toggle = screen.getByRole('button', { name: 'Menu' });
    await user.click(toggle);
    await user.click(screen.getByRole('link', { name: 'How it works' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
