import { createRoot } from 'react-dom/client';
import '../shared/base.css';
import Day from '../shared/Day';
import Notes from '../shared/Notes';
import { registerOffline } from '../shared/offline';

function Register() {
  return (
    <Day here="/register/">
      <div className="prose">
        <h1>Guest register</h1>
        <p>Every guest who gets lost in Room 404 can slip a note under the door for the next one. These are their notes, newest first.</p>
        <Notes room={404} />
      </div>
    </Day>
  );
}

createRoot(document.getElementById('root')).render(<Register />);
registerOffline();
