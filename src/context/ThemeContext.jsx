// ✅ Requirement 8: Context API — ThemeContext
import React, { createContext, useContext, useState, useCallback } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);
  const [accentColor, setAccentColor] = useState('#FF3F6C'); // Myntra pink

  const toggleTheme = useCallback(() => setIsDark((d) => !d), []);

  const theme = {
    isDark,
    accentColor,
    bg: isDark ? '#1a1a1a' : '#f5f5f5',
    surface: isDark ? '#2d2d2d' : '#ffffff',
    text: isDark ? '#f5f5f5' : '#333333',
    textSecondary: isDark ? '#aaaaaa' : '#777777',
    border: isDark ? '#444444' : '#e0e0e0',
    toggleTheme,
    setAccentColor,
  };

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

// Custom hook to consume theme context
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
