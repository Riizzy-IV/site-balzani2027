import { useRef } from 'react'
import '../styles/home.css'
import '../styles/sobre.css'
import '../styles/lp.css'
import useReveal from '../hooks/useReveal.js'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import LpHero from '../components/LpHero.jsx'
import { CASES } from '../data/home.js'

export default function CasesLp() {
  const ref = useRef(null)
  useReveal(ref)
  // o Léman (1º da Home) vai para o fim
  const lista = [...CASES.filter((c) => c.href).slice(1), CASES.find((c) => c.href)]

  return (
    <div className="page page--lp" ref={ref}>
      <Header />
      <main>
        <LpHero
          crumb="CASES"
          title="Nossos"
          script="cases"
          text="Lançamentos que saíram do papel com estratégia, marketing e comercial atuando juntos. Clique em um case para ver o projeto completo."
        />
        {/* uma linha por case, lados alternados; a capa aparece inteira, no formato original (sem corte) */}
        <section className="lp-cases container" aria-label="Cases">
          {lista.map((c, i) => (
            <a key={c.name} className="lp-case" href={c.href}>
              <span className="lp-case__media" data-reveal>
                {/* Léman: a arte quadrada da Home fica pequena e com sobra aqui; usa a foto dos books (16:9) */}
                <img src={c.href === '/cases/leman-view/' ? '/img/cases/leman-view/books.jpg' : c.image} alt="" loading="lazy" />
              </span>
              <span className="lp-case__info" data-reveal>
                <span className="lp-case__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="lp-case__name">{c.name}</span>
                <span className="lp-case__text">{c.text}</span>
                <span className="lp-case__cta">
                  Ver case <span aria-hidden>→</span>
                </span>
              </span>
            </a>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  )
}
