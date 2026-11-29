import './day.css';

const NAV = [
  { href: '/', label: 'Room 404' },
  { href: '/register/', label: 'Guest register' },
  { href: '/about/', label: 'How it was made' },
];

// Daytime frame shared by the real pages: the morning after the nightmare.
export default function Day({ here, children }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="day__head">
        <a className="day__mark" href="/" aria-current={here === '/' ? 'page' : undefined}>Room 404</a>
        <nav aria-label="Pages">
          {NAV.slice(1).map((n) => (
            <a key={n.href} href={n.href} aria-current={here === n.href ? 'page' : undefined}>{n.label}</a>
          ))}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="day__foot">
        <p>
          Photos by <a href="https://unsplash.com/@pearpvl">PEAR</a>, <a href="https://unsplash.com/@runnyrem">runnyrem</a>, <a href="https://unsplash.com/@yanahd">Allen Y</a>, moollyem, Adrien Olichon and{' '}
          <a href="https://unsplash.com/@mclee">MChe Lee</a> on Unsplash. Effects from <a href="https://reactbits.dev">React Bits</a> and{' '}
          <a href="https://kokonutui.com">KokonutUI</a>. <a href="/about/#credits">All credits</a>.
        </p>
      </footer>
    </>
  );
}
