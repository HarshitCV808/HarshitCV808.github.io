import { createRoot } from 'react-dom/client';
import '../shared/base.css';
import Home from './Home';
import { registerOffline } from '../shared/offline';

createRoot(document.getElementById('root')).render(<Home />);
registerOffline();
