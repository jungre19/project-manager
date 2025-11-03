'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface ThemeSettings {
  theme: 'light' | 'dark' | 'auto';
  accentColor: string;
  borderRadius: 'none' | 'small' | 'medium' | 'large';
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  density: 'compact' | 'comfortable' | 'spacious';
  sidebarCollapsed: boolean;
  showPageHeaders: boolean;
  showBreadcrumb: boolean;
  animationsEnabled: boolean;
  reducedMotion: boolean;
  customCSS: string;
}

interface LanguageSettings {
  defaultLanguage: string;
  fallbackLanguage: string;
  enableAutoDetection: boolean;
  showLanguageSelector: boolean;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  timezone: string;
  numberFormat: string;
  currency: string;
  currencySymbol: string;
}

interface ThemeContextType {
  theme: 'light' | 'dark' | 'auto';
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  borderRadius: string;
  setBorderRadius: (radius: string) => void;
  fontSize: string;
  setFontSize: (size: string) => void;
  density: string;
  setDensity: (density: string) => void;
  animationsEnabled: boolean;
  setAnimationsEnabled: (enabled: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;

  language: string;
  setLanguage: (language: string) => void;
  timeFormat: '12h' | '24h';
  setTimeFormat: (format: '12h' | '24h') => void;

  saveSettings: () => Promise<void>;
  resetToDefaults: () => void;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const defaultThemeSettings: ThemeSettings = {
  theme: 'light',
  accentColor: '#3B82F6',
  borderRadius: 'medium',
  fontSize: 'medium',
  density: 'comfortable',
  sidebarCollapsed: false,
  showPageHeaders: true,
  showBreadcrumb: true,
  animationsEnabled: true,
  reducedMotion: false,
  customCSS: '',
};

const defaultLanguageSettings: LanguageSettings = {
  defaultLanguage: 'zh-CN',
  fallbackLanguage: 'en-US',
  enableAutoDetection: true,
  showLanguageSelector: true,
  dateFormat: 'YYYY-MM-DD',
  timeFormat: '24h',
  timezone: 'Asia/Shanghai',
  numberFormat: 'zh-CN',
  currency: 'CNY',
  currencySymbol: '¥',
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<'light' | 'dark' | 'auto'>('light');
  const [accentColor, setAccentColorState] = useState('#3B82F6');
  const [borderRadius, setBorderRadiusState] = useState('medium');
  const [fontSize, setFontSizeState] = useState('medium');
  const [density, setDensityState] = useState('comfortable');
  const [animationsEnabled, setAnimationsEnabledState] = useState(true);
  const [reducedMotion, setReducedMotionState] = useState(false);

  const [language, setLanguageState] = useState('zh-CN');
  const [timeFormat, setTimeFormatState] = useState<'12h' | '24h'>('24h');

  const [isLoading, setIsLoading] = useState(true);

  // 从localStorage加载设置
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedThemeSettings = localStorage.getItem('themeSettings');
        const savedLanguageSettings = localStorage.getItem('languageSettings');

        if (savedThemeSettings) {
          const themeSettings = JSON.parse(savedThemeSettings);
          setThemeState(themeSettings.theme || 'light');
          setAccentColorState(themeSettings.accentColor || '#3B82F6');
          setBorderRadiusState(themeSettings.borderRadius || 'medium');
          setFontSizeState(themeSettings.fontSize || 'medium');
          setDensityState(themeSettings.density || 'comfortable');
          setAnimationsEnabledState(themeSettings.animationsEnabled !== false);
          setReducedMotionState(themeSettings.reducedMotion || false);
        }

        if (savedLanguageSettings) {
          const languageSettings = JSON.parse(savedLanguageSettings);
          setLanguageState(languageSettings.defaultLanguage || 'zh-CN');
          setTimeFormatState(languageSettings.timeFormat || '24h');
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // 应用主题到DOM
  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;

      // 移除所有主题类
      root.classList.remove('light', 'dark');

      // 应用新主题
      if (theme === 'auto') {
        const prefersDark = window.matchMedia(
          '(prefers-color-scheme: dark)'
        ).matches;
        root.classList.add(prefersDark ? 'dark' : 'light');
      } else {
        root.classList.add(theme);
      }

      // 应用accent color
      root.style.setProperty('--accent-color', accentColor);

      // 应用border radius
      const radiusMap = {
        none: '0',
        small: '0.25rem',
        medium: '0.5rem',
        large: '1rem',
      };
      root.style.setProperty(
        '--radius',
        radiusMap[borderRadius as keyof typeof radiusMap]
      );

      // 应用font size
      const fontSizeMap = {
        small: '14px',
        medium: '16px',
        large: '18px',
        'extra-large': '20px',
      };
      root.style.setProperty(
        '--font-size',
        fontSizeMap[fontSize as keyof typeof fontSizeMap]
      );

      // 应用density
      const densityMap = {
        compact: '0.75rem',
        comfortable: '1rem',
        spacious: '1.5rem',
      };
      root.style.setProperty(
        '--spacing',
        densityMap[density as keyof typeof densityMap]
      );

      // 应用动画设置
      if (reducedMotion) {
        root.style.setProperty('--transition-duration', '0s');
        root.classList.add('reduce-motion');
      } else {
        root.style.setProperty(
          '--transition-duration',
          animationsEnabled ? '200ms' : '0s'
        );
        root.classList.remove('reduce-motion');
      }
    };

    applyTheme();
  }, [
    theme,
    accentColor,
    borderRadius,
    fontSize,
    density,
    animationsEnabled,
    reducedMotion,
  ]);

  // 监听系统主题变化
  useEffect(() => {
    if (theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => {
        const root = document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(mediaQuery.matches ? 'dark' : 'light');
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  const setTheme = (newTheme: 'light' | 'dark' | 'auto') => {
    setThemeState(newTheme);
  };

  const setAccentColor = (color: string) => {
    setAccentColorState(color);
  };

  const setBorderRadius = (radius: string) => {
    setBorderRadiusState(radius);
  };

  const setFontSize = (size: string) => {
    setFontSizeState(size);
  };

  const setDensity = (newDensity: string) => {
    setDensityState(newDensity);
  };

  const setAnimationsEnabled = (enabled: boolean) => {
    setAnimationsEnabledState(enabled);
  };

  const setReducedMotion = (enabled: boolean) => {
    setReducedMotionState(enabled);
  };

  const setLanguage = (newLanguage: string) => {
    setLanguageState(newLanguage);
  };

  const setTimeFormat = (format: '12h' | '24h') => {
    setTimeFormatState(format);
  };

  const saveSettings = async () => {
    try {
      const themeSettings = {
        theme,
        accentColor,
        borderRadius,
        fontSize,
        density,
        animationsEnabled,
        reducedMotion,
      };

      const languageSettings = {
        defaultLanguage: language,
        timeFormat,
      };

      localStorage.setItem('themeSettings', JSON.stringify(themeSettings));
      localStorage.setItem(
        'languageSettings',
        JSON.stringify(languageSettings)
      );

      // 可选：同步到服务器
      // await fetch('/api/settings/appearance/config', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(themeSettings)
      // })
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const resetToDefaults = () => {
    setThemeState(defaultThemeSettings.theme);
    setAccentColorState(defaultThemeSettings.accentColor);
    setBorderRadiusState(defaultThemeSettings.borderRadius);
    setFontSizeState(defaultThemeSettings.fontSize);
    setDensityState(defaultThemeSettings.density);
    setAnimationsEnabledState(defaultThemeSettings.animationsEnabled);
    setReducedMotionState(defaultThemeSettings.reducedMotion);

    setLanguageState(defaultLanguageSettings.defaultLanguage);
    setTimeFormatState(defaultLanguageSettings.timeFormat);

    // 清除localStorage
    localStorage.removeItem('themeSettings');
    localStorage.removeItem('languageSettings');
  };

  const value: ThemeContextType = {
    theme,
    setTheme,
    accentColor,
    setAccentColor,
    borderRadius,
    setBorderRadius,
    fontSize,
    setFontSize,
    density,
    setDensity,
    animationsEnabled,
    setAnimationsEnabled,
    reducedMotion,
    setReducedMotion,

    language,
    setLanguage,
    timeFormat,
    setTimeFormat,

    saveSettings,
    resetToDefaults,
    isLoading,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
