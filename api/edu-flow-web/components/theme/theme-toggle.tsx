'use client';

import { useTheme } from 'next-themes';

export default function ThemeToggle() {
  const {
    theme,
    setTheme,
  } = useTheme();

  return (
    <button
      className="
      rounded-xl
      border
      px-4
      py-2
      "
      onClick={() =>
        setTheme(
          theme === 'dark'
            ? 'light'
            : 'dark',
        )
      }
    >
      {theme === 'dark'
        ? '☀️ Light'
        : '🌙 Dark'}
    </button>
  );
}