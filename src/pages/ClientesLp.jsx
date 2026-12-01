import { useRef } from 'react'
import '../styles/home.css'
import '../styles/sobre.css'
import '../styles/lp.css'
import useReveal from '../hooks/useReveal.js'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import LpHero from '../components/LpHero.jsx'
import Partners from '../sections/Partners.jsx'
import Numbers from '../sections/Numbers.jsx'

export default function ClientesLp() {
  const ref = useRef(null)
  useReveal(ref)

  return (
    <div className="page page--lp" ref={ref}>
      <Header />
      <main>
        <LpHero
          crumb="CLIENTES"
          title="Nossos"
          script="parceiros"
          text="Incorporadoras e construtoras de todo o Brasil que confiam na Balzani para lançar e vender seus empreendimentos."
        />
        <div className="band band--a">
          <Partners showTopLine={false} showVideo={false} />
          <Numbers />
        </div>
      </main>
      <Footer />
    </div>
  )
}
