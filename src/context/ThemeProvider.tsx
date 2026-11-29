import { useEffect, useState, type ReactNode } from 'react';
import { theme as antdTheme } from 'antd';
import { ThemeContext } from './theme';

const STORAGE_KEY = 'babyfoot-darkmode';

export default function ThemeProvider({ children }: { children: ReactNode }) {
    const [darkMode, setDarkMode] = useState<boolean>(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : false;
    });

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(darkMode));
    }, [darkMode]);

    return (
        <ThemeContext.Provider
            value={{
                darkMode,
                toggleTheme: () => setDarkMode((previous) => !previous),
                antdAlgorithm: darkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}
