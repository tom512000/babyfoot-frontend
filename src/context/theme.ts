import { createContext } from 'react';
import { theme as antdTheme } from 'antd';

export interface ThemeContextType {
    darkMode: boolean;
    toggleTheme: () => void;
    antdAlgorithm: typeof antdTheme.defaultAlgorithm | typeof antdTheme.darkAlgorithm;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);
