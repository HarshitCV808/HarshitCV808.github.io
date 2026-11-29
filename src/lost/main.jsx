import { createRoot } from 'react-dom/client';
import '../shared/base.css';
import Nightmare from './Nightmare';
import { registerOffline } from '../shared/offline';

createRoot(document.getElementById('root')).render(<Nightmare />);
registerOffline();
