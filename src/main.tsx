import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

(window as unknown as {__PM_BOOTED__?: boolean}).__PM_BOOTED__ = true;

createRoot(document.getElementById('root')!).render(<App />);
