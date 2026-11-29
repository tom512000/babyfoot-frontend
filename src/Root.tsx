import { useContext } from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import frFR from 'antd/locale/fr_FR';
import { ThemeContext } from './context/theme';
import App from './App';

export default function Root() {
    const themeContext = useContext(ThemeContext);
    if (!themeContext) {
        throw new Error('Root must be used within ThemeProvider');
    }

    return (
        <ConfigProvider locale={frFR} theme={{ algorithm: themeContext.antdAlgorithm }}>
            <AntdApp>
                <App />
            </AntdApp>
        </ConfigProvider>
    );
}
