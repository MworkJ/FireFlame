import logo from '../assets/fireflame.svg'
import { games } from '../games'

export default function About() {
  return (
    <section className="about" id="about">
      <div>
        <p className="big">Fireflame is a game studio. We make our own games and sell them here, and each one gets a world of its own.</p>
        {games.length === 1 && <p className="small">Lapet! is our first game. More are on the way.</p>}
      </div>
      <img src={logo} alt="The Fireflame logo" />
    </section>
  )
}
