import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';
import { AuthProvider, PlayerProvider } from './context';

createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider><PlayerProvider><App /></PlayerProvider></AuthProvider></BrowserRouter>
);
