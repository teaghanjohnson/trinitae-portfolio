export default function NavBar() {
  return (
    <nav className="topnav">
      <a href="/" className="brand">
        <img
          className="small-logo"
          src="/photos/smallT-logo.png"
          alt="Trinitae logo"
        />
      </a>
      <div className="navlinks">
        <a href="/">ABOUT ME</a>
        <a href="/works">WORKS</a>
        <a href="/">CONTACT</a>
      </div>
    </nav>
  );
}
