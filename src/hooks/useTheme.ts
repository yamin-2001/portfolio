import { useCallback, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

/** Read the theme the pre-paint script in index.html already applied. */
function currentTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  root.dataset.theme = theme;
}

/**
 * Light/dark theme, persisted to localStorage.
 *
 * The theme itself is applied by the inline script in `index.html`, which runs
 * before paint — so there is no flash of the wrong theme. The stylesheet
 * decides what the theme looks like, which is why the page is server-rendered
 * with markup that is identical in both themes: the `.dark` class on <html>
 * is the only thing that changes.
 *
 * This hook owns the toggle only. It reads the current theme from the DOM
 * rather than from React state, because the server has no way to know the
 * reader's stored preference — keeping the state out of the render is what
 * keeps the server markup and the hydrated markup in step.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage blocked — the theme still applies for this session. */
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggle };
}
