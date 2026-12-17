import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { StyleFinder } from '../../features/style-finder/components/StyleFinder';
import { useStyleFinderStore } from '../../features/style-finder/store/styleFinderStore';
import { useLanguageStore } from '../../stores/languageStore';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: Record<string, unknown> & { children?: ReactNode }) =>
      createElement('div', props, children),
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
}));

const SETTINGS_STORAGE_KEY = 'vyro_settings';
const LANGUAGE_STORAGE_KEY = 'vyro_language';

describe('StyleFinder component', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);

    useStyleFinderStore.getState().reset();

    localStorage.setItem(
      LANGUAGE_STORAGE_KEY,
      JSON.stringify({ state: { language: 'en' }, version: 0 })
    );
    useLanguageStore.setState({ language: 'en' });

    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        aiStylist: {
          enabled: true,
          enabledStyles: ['Street', 'Minimal', 'Classic', 'Sport', 'Luxury', 'Casual'],
        },
      })
    );
  });

  afterEach(() => {
    root.unmount();
    container.remove();
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
  });

  it('advances to the next step when a single-choice option is clicked', async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(StyleFinder));
    });

    expect(container.textContent).toContain('What is your preferred style?');

    const streetwearButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Streetwear'
    );
    expect(streetwearButton).toBeDefined();

    await act(async () => {
      streetwearButton!.click();
    });

    expect(container.textContent).toContain('What are you looking for?');
  });

  it('keeps the selected answer when navigating backward', async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(StyleFinder));
    });

    const streetwearButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Streetwear'
    );

    await act(async () => {
      streetwearButton!.click();
    });

    const backButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent?.includes('Back')
    );
    expect(backButton).toBeDefined();

    await act(async () => {
      backButton!.click();
    });

    expect(container.textContent).toContain('What is your preferred style?');

    const selectedButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.getAttribute('aria-pressed') === 'true'
    );
    expect(selectedButton?.textContent).toBe('Streetwear');
  });

  it.each([
    ['Everyday', 'everyday'],
    ['Find My Match', undefined],
  ] as const)(
    'shows results directly from intended use when clicking %s',
    async (label, occasion) => {
      await act(async () => {
        useStyleFinderStore.getState().goToStep(3);
        root = createRoot(container);
        root.render(createElement(MemoryRouter, null, createElement(StyleFinder)));
      });

      expect(container.textContent).toContain('Step 4 of 4');
      expect(container.textContent).toContain('Intended use');

      const option = Array.from(container.querySelectorAll('button')).find(
        (button) => button.textContent === label
      );
      expect(option).toBeDefined();
      await act(async () => option!.click());

      expect(useStyleFinderStore.getState().answers.occasion).toBe(occasion);
      expect(container.textContent).toContain('We Found Your Vibe');
      expect(container.textContent).not.toContain('Budget range');
      expect(container.textContent).toContain('Step 4 of 4');
    }
  );

  it('allows multiple selections on the colors step without advancing', async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(StyleFinder));
    });

    const streetwearButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Streetwear'
    );
    await act(async () => {
      streetwearButton!.click();
    });

    const bothButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Both'
    );
    await act(async () => {
      bothButton!.click();
    });

    expect(container.textContent).toContain('Preferred colors');

    const blackButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Black'
    );
    const whiteButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'White'
    );
    expect(blackButton).toBeDefined();
    expect(whiteButton).toBeDefined();

    await act(async () => {
      blackButton!.click();
    });

    await act(async () => {
      whiteButton!.click();
    });

    expect(container.textContent).toContain('Preferred colors');

    const selectedButtons = Array.from(container.querySelectorAll('button')).filter(
      (button) => button.getAttribute('aria-pressed') === 'true'
    );
    const selectedLabels = selectedButtons.map((button) => button.textContent);
    expect(selectedLabels).toContain('Black');
    expect(selectedLabels).toContain('White');
  });
});
