import { useState } from 'react';
import { isOn, setOn } from './sound';

// Visible mute control. Sound starts off; turning it on is the gesture browsers require.
export default function SoundToggle() {
  const [on, setState] = useState(isOn());
  const toggle = () => { setOn(!on); setState(!on); };
  return (
    <button type="button" className="btn tool" aria-pressed={on} onClick={toggle}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
        {on ? <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
      {on ? 'Sound on' : 'Sound off'}
    </button>
  );
}
