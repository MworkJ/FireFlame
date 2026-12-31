// The big Lapet! space, shown while Lapet! is the only game.
const moves = [
  ['Climb', 'Add a card to your line. Each kite must fly higher than the last.'],
  ['Cut', 'Beat a rival’s last kite with a higher one of the same suit, and their whole line falls.'],
  ['Reel in', 'Bank your line before it gets cut. The longer it is, the more points you win.'],
]

export default function LapetSpotlight() {
  return (
    <section className="spotlight" aria-label="How Lapet! plays">
      <div className="sky">
        <svg className="kite k1" aria-hidden="true" viewBox="-80 -80 160 700"><path d="M-14,66 Q-46,190 -8,320 T-20,620" fill="none" stroke="#17153B" strokeWidth="1.6" /><g transform="rotate(14)"><path d="M0,56 L15,82 L-15,82 Z" fill="#17153B" /><path d="M0,-66 L66,0 L0,66 L-66,0 Z" fill="#D11A55" /><path d="M22,-44 L44,-22 L22,0 L0,-22 Z M-22,-44 L0,-22 L-22,0 L-44,-22 Z M22,0 L44,22 L22,44 L0,22 Z M-22,0 L0,22 L-22,44 L-44,22 Z" fill="#FFFFFF" /><path d="M0,-22 L22,0 L0,22 L-22,0 Z" fill="#17153B" /><path d="M0,-66 L0,66 M-66,0 Q0,-62 66,0" fill="none" stroke="#17153B" strokeWidth="2.5" /></g></svg>
        <svg className="kite k2" aria-hidden="true" viewBox="-80 -80 160 700"><path d="M12,66 Q44,220 4,400 T20,620" fill="none" stroke="#17153B" strokeWidth="2.2" /><g transform="rotate(-12)"><path d="M0,56 L15,82 L-15,82 Z" fill="#17153B" /><path d="M0,-66 L66,0 L0,66 L-66,0 Z" fill="#FFFFFF" /><path d="M-40,-26 L-20,-46 L-20,46 L-40,26 Z M40,-26 L20,-46 L20,46 L40,26 Z" fill="#17153B" /><path d="M-8,-58 L0,-66 L8,-58 L8,58 L0,66 L-8,58 Z" fill="#D11A55" /><path d="M0,-66 L0,66 M-66,0 Q0,-62 66,0" fill="none" stroke="#17153B" strokeWidth="2.5" /></g></svg>
        <svg className="kite k3" aria-hidden="true" viewBox="-80 -80 160 700"><path d="M-6,68 Q-50,240 0,420 T-10,620" fill="none" stroke="#17153B" strokeWidth="2.4" /><g transform="rotate(8)"><path d="M0,56 L15,82 L-15,82 Z" fill="#17153B" /><path d="M0,-66 L66,0 L0,66 L-66,0 Z" fill="#17153B" /><path d="M-33,2 a33,33 0 1 0 66,0 a33,33 0 1 0 -66,0 Z" fill="#FFFFFF" /><path d="M0,0" fill="#FFFFFF" /><path d="M0,-66 L0,66 M-66,0 Q0,-62 66,0" fill="none" stroke="#FFC23C" strokeWidth="2.5" /></g></svg>
        <svg className="kite k4" aria-hidden="true" viewBox="-80 -80 160 300"><path d="M46,56 Q92,70 70,104 T104,150 T84,196" fill="none" stroke="#17153B" strokeWidth="2.4" /><g transform="rotate(-48)"><path d="M0,56 L15,82 L-15,82 Z" fill="#2E2A9E" /><path d="M0,-66 L66,0 L0,66 L-66,0 Z" fill="#2E2A9E" /><path d="M-44,4 a17,17 0 1 0 34,0 a17,17 0 1 0 -34,0 Z M10,4 a17,17 0 1 0 34,0 a17,17 0 1 0 -34,0 Z" fill="#FFFFFF" /><path d="M-34,4 a7,7 0 1 0 14,0 a7,7 0 1 0 -14,0 Z M20,4 a7,7 0 1 0 14,0 a7,7 0 1 0 -14,0 Z" fill="#D11A55" /><path d="M0,-66 L0,66 M-66,0 Q0,-62 66,0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" /></g></svg>
        <svg aria-hidden="true" viewBox="0 0 1000 200" preserveAspectRatio="none" className="roofs"><path d="M0,200 V96 H70 V52 H168 V104 H262 V70 H352 V128 H470 V60 H548 V112 H664 V76 H748 V122 H858 V64 H944 V98 H1000 V200 Z" fill="#17153B" /></svg>
        <p>Fly high.<br />Get greedy.<br />Get cut.</p>
      </div>
      <div className="moves">
        {moves.map(([name, text]) => <div key={name}><h2>{name}</h2><p>{text}</p></div>)}
      </div>
    </section>
  )
}
