import { useEffect, useRef, type PointerEvent } from 'react'
import moon6 from '../assets/lapet/card-moon6.webp'
import stripe9 from '../assets/lapet/card-stripe9.webp'
import pech from '../assets/lapet/card-pech.webp'
import check10 from '../assets/lapet/card-check10.webp'
import eye7 from '../assets/lapet/card-eye7.webp'
import gust from '../assets/lapet/card-gust.webp'
import check2 from '../assets/lapet/card-check2.webp'
import manjha from '../assets/lapet/card-manjha.webp'
import eye4 from '../assets/lapet/card-eye4.webp'

const faces = [moon6, stripe9, pech, check10, eye7, gust, check2, manjha, eye4]
const cards = [...faces, ...faces] // 18 cards, one every 20 degrees, make a full circle
const STEP = 360 / cards.length

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Where card i stands when the wall is turned by `turn` degrees. The visitor is inside the circle.
function place(i: number, turn: number) {
  const d = ((((i * STEP + turn) % 360) + 540) % 360) - 180
  return {
    transform: `translateZ(90em) rotateY(${(-d).toFixed(2)}deg) translateZ(-90em)`,
    visibility: Math.abs(d) < 66 ? 'visible' : 'hidden',
  } as const
}

export default function CardWall() {
  const wall = useRef<HTMLDivElement>(null)
  const turn = useRef(0)
  const speed = useRef(0)
  const frame = useRef(0)
  const drag = useRef<{ x: number; turn: number } | null>(null)

  const paint = () =>
    wall.current?.querySelectorAll('img').forEach((el, i) => Object.assign(el.style, place(i, turn.current)))

  const glide = (to: number, ms: number) => {
    cancelAnimationFrame(frame.current)
    if (calm()) { turn.current = to; paint(); return }
    const from = turn.current
    let start = 0
    const step = (now: number) => {
      start ||= now
      const k = Math.min(1, (now - start) / ms)
      turn.current = from + (to - from) * (1 - (1 - k) ** 4)
      paint()
      if (k < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  useEffect(() => {
    if (!calm()) { turn.current = -80; paint(); glide(0, 2200) }
    return () => cancelAnimationFrame(frame.current)
  }, [])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(frame.current)
    drag.current = { x: e.clientX, turn: turn.current }
    speed.current = 0
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const radius = parseFloat(getComputedStyle(e.currentTarget).fontSize) * 90
    const next = drag.current.turn + ((e.clientX - drag.current.x) / radius) * (180 / Math.PI)
    speed.current = next - turn.current
    turn.current = next
    paint()
  }
  const up = () => {
    if (!drag.current) return
    drag.current = null
    glide(Math.round((turn.current + speed.current * 8) / STEP) * STEP, 900)
  }

  return (
    <div className="wall" ref={wall} role="img" aria-label="Lapet! cards standing in a curved wall, each with a kite, a number or a special move"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {cards.map((src, i) => <img key={i} src={src} alt="" draggable={false} style={place(i, 0)} />)}
    </div>
  )
}
