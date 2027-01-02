import logo from '../assets/fireflame.svg'

export default function Header({ home = '' }) {
  return (
    <header className="header">
      <a className="brand" href={home || '#top'} aria-label="Fireflame, home"><img src={logo} alt="" width="24" height="38" />Fireflame</a>
      <nav aria-label="Main">
        <a href={`${home}#games`}>Games</a>
        <a href={`${home}#about`}>About</a>
        <a href={`${home}#signup`}>Sign up</a>
      </nav>
    </header>
  )
}
