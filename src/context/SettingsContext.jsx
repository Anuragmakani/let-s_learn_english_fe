import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const SettingsContext = createContext(null);

const useStored = (key, fallback) => {
  const [value, setValue] = useState(() => localStorage.getItem(key) || fallback);
  useEffect(() => localStorage.setItem(key, value), [key, value]);
  return [value, setValue];
};

// Theme (light by default) and translation language.
export function SettingsProvider({ children }) {
  const [theme, setTheme] = useStored('dict_theme', 'light');
  const [language, setLanguage] = useStored('dict_language', 'gu');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      language,
      setLanguage,
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      // Returns the text in the chosen language, or '' when translations are off.
      translate: (translation) => {
        const entry = translation?.[language];
        return Array.isArray(entry) ? entry.join(', ') : entry || '';
      },
    }),
    [theme, language, setTheme, setLanguage]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSettings = () => useContext(SettingsContext);
