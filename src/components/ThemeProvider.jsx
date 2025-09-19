import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const themes = {
  cosmic: {
    name: 'Cosmic',
    primary: '#89b4fa',
    secondary: '#cba6f7',
    accent: '#f38ba8',
    background: 'linear-gradient(135deg, #11111b 0%, #1e1e2e 100%)',
    cardBackground: 'rgba(30, 30, 46, 0.9)',
    text: '#cdd6f4',
    textSecondary: '#6c7086',
    border: 'rgba(137, 180, 250, 0.2)',
    waveformGradient: ['#0f0f23', '#1e1e2e', '#2d1b69', '#11111b'],
    visualizerColors: {
      particle: 'hsl({hue}, 70%, 60%)',
      bars: 'hsla({hue}, 80%, 60%, 0.9)',
      wave: 'hsla({hue}, 90%, 70%, 1)'
    }
  },
  neon: {
    name: 'Neon City',
    primary: '#ff0080',
    secondary: '#00ffff',
    accent: '#ffff00',
    background: 'linear-gradient(135deg, #000000 0%, #1a0033 100%)',
    cardBackground: 'rgba(26, 0, 51, 0.9)',
    text: '#ffffff',
    textSecondary: '#cc99ff',
    border: 'rgba(255, 0, 128, 0.3)',
    waveformGradient: ['#000000', '#1a0033', '#330066', '#000000'],
    visualizerColors: {
      particle: 'hsl({hue}, 100%, 60%)',
      bars: 'hsla({hue}, 100%, 70%, 0.9)',
      wave: 'hsla({hue}, 100%, 80%, 1)'
    }
  },
  ocean: {
    name: 'Ocean Depths',
    primary: '#00aadd',
    secondary: '#0088bb',
    accent: '#66ccff',
    background: 'linear-gradient(135deg, #001122 0%, #003366 100%)',
    cardBackground: 'rgba(0, 51, 102, 0.9)',
    text: '#aaccee',
    textSecondary: '#446688',
    border: 'rgba(0, 170, 221, 0.2)',
    waveformGradient: ['#001122', '#003366', '#0066aa', '#001122'],
    visualizerColors: {
      particle: 'hsl({hue}, 80%, 60%)',
      bars: 'hsla({hue}, 85%, 65%, 0.9)',
      wave: 'hsla({hue}, 90%, 75%, 1)'
    }
  },
  forest: {
    name: 'Forest Glow',
    primary: '#00dd88',
    secondary: '#88dd00',
    accent: '#dddd00',
    background: 'linear-gradient(135deg, #001100 0%, #003300 100%)',
    cardBackground: 'rgba(0, 51, 0, 0.9)',
    text: '#aaeedd',
    textSecondary: '#668844',
    border: 'rgba(0, 221, 136, 0.2)',
    waveformGradient: ['#001100', '#003300', '#006600', '#001100'],
    visualizerColors: {
      particle: 'hsl({hue}, 75%, 55%)',
      bars: 'hsla({hue}, 80%, 60%, 0.9)',
      wave: 'hsla({hue}, 85%, 70%, 1)'
    }
  },
  sunset: {
    name: 'Sunset Vibes',
    primary: '#ff6b35',
    secondary: '#f7931e',
    accent: '#ffd23f',
    background: 'linear-gradient(135deg, #2c1810 0%, #5c2317 100%)',
    cardBackground: 'rgba(92, 35, 23, 0.9)',
    text: '#ffe4b5',
    textSecondary: '#d2b48c',
    border: 'rgba(255, 107, 53, 0.2)',
    waveformGradient: ['#2c1810', '#5c2317', '#8b4513', '#2c1810'],
    visualizerColors: {
      particle: 'hsl({hue}, 85%, 65%)',
      bars: 'hsla({hue}, 90%, 70%, 0.9)',
      wave: 'hsla({hue}, 95%, 75%, 1)'
    }
  }
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('cosmic');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('voiceToText-theme');
    if (savedTheme && themes[savedTheme]) {
      setCurrentTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    // Apply theme to CSS variables
    const theme = themes[currentTheme];
    const root = document.documentElement;
    
    root.style.setProperty('--theme-primary', theme.primary);
    root.style.setProperty('--theme-secondary', theme.secondary);
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-text', theme.text);
    root.style.setProperty('--theme-text-secondary', theme.textSecondary);
    root.style.setProperty('--theme-border', theme.border);
    root.style.setProperty('--theme-card-bg', theme.cardBackground);
    root.style.setProperty('--theme-background', theme.background);
    
    // Save to localStorage
    localStorage.setItem('voiceToText-theme', currentTheme);
  }, [currentTheme]);

  const switchTheme = (themeName) => {
    if (themeName === currentTheme) return;
    
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentTheme(themeName);
      setTimeout(() => setIsAnimating(false), 300);
    }, 150);
  };

  const getTheme = () => themes[currentTheme];

  const value = {
    currentTheme,
    themes,
    switchTheme,
    getTheme,
    isAnimating
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
