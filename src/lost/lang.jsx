// Lost in three languages: what went wrong and the way home, in English, Hindi and Spanish.
// The game itself stays in English; these are the words a lost visitor needs to get out.
export const LANGS = {
  en: {
    name: 'English',
    why: (a) => <><span className="card__address">{a}</span> isn’t a page on this site (error 404). You fell asleep looking for it, and woke up in a dark hotel.</>,
    missing: 'doesn’t exist (404).',
    home: 'Wake up at home',
    back: 'Go back',
    exit: 'Exit',
    exitLabel: 'Exit sign: wake up at the home page',
    note: '',
  },
  hi: {
    name: 'हिंदी',
    why: (a) => <><span className="card__address">{a}</span> नाम का कोई पेज इस साइट पर नहीं है (त्रुटि 404)। आप इसे ढूँढते-ढूँढते सो गए और एक अँधेरे होटल में जाग गए।</>,
    missing: 'मौजूद नहीं है (404)।',
    home: 'होम पेज पर लौटें',
    back: 'पीछे जाएँ',
    exit: 'निकास',
    exitLabel: 'निकास: होम पेज पर लौटें',
    note: 'खेल अंग्रेज़ी में है। बाहर निकलने का रास्ता हमेशा ऊपर बाईं ओर हरे “निकास” पर है।',
  },
  es: {
    name: 'Español',
    why: (a) => <><span className="card__address">{a}</span> no es una página de este sitio (error 404). Te quedaste dormido buscándola y despertaste en un hotel a oscuras.</>,
    missing: 'no existe (404).',
    home: 'Volver al inicio',
    back: 'Volver atrás',
    exit: 'Salida',
    exitLabel: 'Salida: volver a la página de inicio',
    note: 'El juego está en inglés. La salida está siempre en el cartel verde de arriba a la izquierda.',
  },
};

export function pickLang() {
  try {
    const saved = localStorage.getItem('room404-lang');
    if (LANGS[saved]) return saved;
  } catch { /* fine */ }
  const nav = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2).toLowerCase());
  return nav.find((l) => LANGS[l]) || 'en';
}
