import { games } from './games'
import Header from './components/Header'
import Hero from './components/Hero'
import LapetSpotlight from './components/LapetSpotlight'
import GameRows from './components/GameRows'
import About from './components/About'
import Signup from './components/Signup'
import Footer from './components/Footer'

export default function App() {
  return (
    <div className="page" id="top">
      <Header />
      <main>
        <Hero game={games[0]} />
        {/* One game gets the whole space. From the second game on, rows take over. */}
        {games.length === 1 ? <LapetSpotlight /> : <GameRows />}
        <About />
        <Signup />
      </main>
      <Footer />
    </div>
  )
}
