import { actionOf, pageOf, type Game } from '../games'
import CardWall from './CardWall'

export default function Hero({ game }: { game: Game }) {
  const action = actionOf(game)
  return (
    <section className="hero" id="games" aria-label="Featured game">
      <CardWall />
      <div className="hero-text">
        <div className="hero-name">
          <h1>{game.name}</h1>
          <p>The kite-cutting card game. 2 to 5 players, ages 8 and up.</p>
        </div>
        <div className="hero-action">
          {action.note && <p>{action.note}</p>}
          <div>
            <a className="button" href={action.href}>{action.text}</a>
            <a className="button outline" href={pageOf(game)}>See the game</a>
          </div>
        </div>
      </div>
    </section>
  )
}
