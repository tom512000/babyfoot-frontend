import { StyleProvider } from '@ant-design/cssinjs';
import { App as AntdApp, ConfigProvider } from 'antd';
import frFR from 'antd/locale/fr_FR';
import { antdTheme } from './design/antdTheme';
import App from './App';

export default function Root() {
    return (
        <StyleProvider layer>
            <ConfigProvider locale={frFR} theme={antdTheme}>
                <AntdApp message={{ top: 72, maxCount: 3 }}>
                    <App />
                </AntdApp>
            </ConfigProvider>
        </StyleProvider>
    );
}
