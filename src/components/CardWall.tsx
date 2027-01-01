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

// How quickly the wall catches up with where it should be. Higher is tighter.
const FOLLOW = { hand: 30, scroll: 16, settle: 6, arrive: 2.6 }

export default function CardWall() {
  const wall = useRef<HTMLDivElement>(null)
  const turn = useRef(0) // where the wall is now, in degrees
  const goal = useRef(0) // where it is heading
  const follow = useRef(FOLLOW.settle)
  const frame = useRef(0)
  const drag = useRef<{ x: number; goal: number; trail: { x: number; t: number }[] } | null>(null)

  const paint = () =>
    wall.current?.querySelectorAll('img').forEach((el, i) => Object.assign(el.style, place(i, turn.current)))

  // One loop moves the wall, whatever pushed it. It stops by itself once the wall has arrived.
  const run = (how: number) => {
    follow.current = how
    if (calm()) { turn.current = goal.current; paint(); return }
    if (frame.current) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000)
      last = now
      turn.current += (goal.current - turn.current) * (1 - Math.exp(-dt * follow.current))
      const there = Math.abs(goal.current - turn.current) < 0.02
      if (there) turn.current = goal.current
      paint()
      frame.current = there ? 0 : requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  // Turns a distance in pixels into degrees, so a card stays under the finger.
  const degrees = (px: number) => (px / (parseFloat(getComputedStyle(wall.current!).fontSize) * 90)) * (180 / Math.PI)
  const nearest = (d: number) => Math.round(d / STEP) * STEP

  useEffect(() => {
    const el = wall.current!
    if (!calm()) { turn.current = -80; goal.current = 0; paint(); run(FOLLOW.arrive) }

    // Two fingers sideways on a trackpad, a sideways wheel, or Shift with an ordinary wheel.
    // Up and down still scrolls the page.
    let rest = 0
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // pinch to zoom
      const x = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
      if (!x || (!e.shiftKey && Math.abs(x) <= Math.abs(e.deltaY))) return
      e.preventDefault() // also stops the browser from going back a page
      goal.current -= degrees(e.deltaMode === 1 ? x * 16 : x)
      run(FOLLOW.scroll)
      clearTimeout(rest)
      rest = window.setTimeout(() => { goal.current = nearest(goal.current); run(FOLLOW.settle) }, 160)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', wheel)
      clearTimeout(rest)
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return
    goal.current = turn.current // catch it where it is
    drag.current = { x: e.clientX, goal: turn.current, trail: [{ x: e.clientX, t: e.timeStamp }] }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    d.trail = [...d.trail.filter((p) => e.timeStamp - p.t < 90), { x: e.clientX, t: e.timeStamp }]
    goal.current = d.goal + degrees(e.clientX - d.x)
    run(FOLLOW.hand)
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    // A flick carries on in the same direction, then stops with a card in the middle.
    const recent = d.trail.filter((p) => e.timeStamp - p.t < 90)
    const first = recent[0], end = recent[recent.length - 1]
    const speed = first && end.t > first.t ? (end.x - first.x) / (end.t - first.t) : 0
    goal.current = nearest(goal.current + degrees(speed * 260))
    run(FOLLOW.settle)
  }

  return (
    <div className="wall" ref={wall} role="img" aria-label="Lapet! cards standing in a curved wall, each with a kite, a number or a special move"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {cards.map((src, i) => <img key={i} src={src} alt="" draggable={false} style={place(i, 0)} />)}
    </div>
  )
}
