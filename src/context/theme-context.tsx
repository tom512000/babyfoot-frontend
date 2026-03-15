import React, { createContext, useState, useEffect } from 'react';
import { theme as antdTheme } from 'antd';

export interface ThemeContextType {
    darkMode: boolean;
    toggleTheme: () => void;
    antdAlgorithm: typeof antdTheme.defaultAlgorithm | typeof antdTheme.darkAlgorithm;
};

export const ThemeContext = createContext<ThemeContextType | null>(null);
export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('babyfoot-darkmode');
        return saved ? JSON.parse(saved) : false;
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('babyfoot-darkmode', JSON.stringify(darkMode));
    }, [darkMode]);

    const toggleTheme = () => setDarkMode((prev: boolean) => !prev);

    return (
        <ThemeContext.Provider
            value={{
                darkMode,
                toggleTheme,
                antdAlgorithm: darkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
            }
            }
        >
            {children}
        </ThemeContext.Provider>
    );
}
