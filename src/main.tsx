import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import ThemeProvider from './context/ThemeProvider';
import { store } from './store';
import Root from './Root';

dayjs.locale('fr');

createRoot(document.getElementById('root')!).render(
    <Provider store={store}>
        <BrowserRouter>
            <ThemeProvider>
                <Root />
            </ThemeProvider>
        </BrowserRouter>
    </Provider>
);
