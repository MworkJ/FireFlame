import logo from '../assets/fireflame.svg'

export default function Header() {
  return (
    <header className="header">
      <a className="brand" href="#top" aria-label="Fireflame, home"><img src={logo} alt="" width="24" height="38" />Fireflame</a>
      <nav aria-label="Main">
        <a href="#games">Games</a>
        <a href="#about">About</a>
        <a href="#signup">Sign up</a>
      </nav>
    </header>
  )
}
