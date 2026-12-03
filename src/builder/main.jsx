import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import '../styles/site.css';
import './builder.css';

createRoot(document.getElementById('app')).render(<App />);
