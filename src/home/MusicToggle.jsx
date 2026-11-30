import { useState } from 'react';
import { isOn, setOn, playMusic, quietHum } from '../lost/sound';

// Home page music: off until pressed (browsers and the hackathon rules both ask for that).
export default function MusicToggle() {
  const [on, setState] = useState(isOn());
  const toggle = () => {
    playMusic('/music/home.m4a');
    setOn(!on);
    quietHum();
    setState(!on);
  };
  return (
    <button type="button" className="btn music" aria-pressed={on} onClick={toggle}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />
        {!on && <path d="M3 3l18 18" />}
      </svg>
      {on ? 'Music on' : 'Music off'}
    </button>
  );
}
