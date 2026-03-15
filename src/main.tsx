import { useContext } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { ConfigProvider } from 'antd';
import { ThemeContext, ThemeProvider } from './context/theme-context';
import { store } from './store';
import App from './App';

const Root = () => {
	const themeContext = useContext(ThemeContext);
	if (!themeContext) {
		throw new Error('Root must be used within ThemeProvider');
	}
	const { antdAlgorithm } = themeContext;

	return (
		<ConfigProvider theme={{ algorithm: antdAlgorithm }}>
			<App />
		</ConfigProvider>
	);
};

createRoot(document.getElementById('root')!).render(
	<Provider store={store}>
		<BrowserRouter>
			<ThemeProvider>
				<Root />
			</ThemeProvider>
		</BrowserRouter>
	</Provider>
);
