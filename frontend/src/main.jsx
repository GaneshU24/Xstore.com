/* Xstore Project - Developed by I'M CODEX | Founder: Ganesh */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom'; // 1. Router ko import kiya

import App from './App';
import store from './app/store.js'; // Extension ke sath safe import
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <Provider store={store}>
            <BrowserRouter> {/* 2. Pure App ko Browser Router ke andar wrap kiya */}
                <App />
            </BrowserRouter>
        </Provider>
    </React.StrictMode>
);