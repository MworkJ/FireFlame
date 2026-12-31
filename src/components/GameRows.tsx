import { games, kinds, labelOf, pageOf, type Game } from '../games'

function Tile({ game, wide }: { game: Game; wide?: boolean }) {
  return (
    <a className={wide ? 'tile wide' : 'tile'} href={pageOf(game)}>
      <img src={(wide && game.coverWide) || game.coverTall} alt="" loading="lazy" />
      <strong>{game.name}</strong>
      <span>{labelOf(game)}</span>
    </a>
  )
}

// One row for each kind of game that has something in it. Empty kinds never show.
export default function GameRows() {
  return kinds.map((kind) => {
    const row = games.filter((g) => g.kind === kind)
    if (!row.length) return null
    const few = row.length <= 3
    return (
      <section className="row" key={kind} aria-label={kind}>
        <h2>{kind}</h2>
        <div className={few ? 'few' : 'shelf'} tabIndex={few ? undefined : 0}>
          {row.map((g, i) => <Tile key={g.slug} game={g} wide={few && i === 0} />)}
        </div>
      </section>
    )
  })
}
