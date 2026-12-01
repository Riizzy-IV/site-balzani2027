import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { img } from '../data/home.js'
import { simg } from '../data/sobre.js'
import { prefersReducedMotion } from '../lib/smoothScroll.js'

/** Topo das páginas de listagem (Cases, Clientes): breadcrumb + título grande + texto curto. */
export default function LpHero({ crumb, title, script, text }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo('.lp-hero__title > span', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12 })
        .fromTo('.lp-hero__bar', { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 0.8 }, '-=0.6')
        .fromTo('.lp-hero__text', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.5')
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section className="lp-hero" id="top" ref={ref}>
      <div className="lp-hero__bg" aria-hidden>
        <img src={img('bg-wave-hero.png')} alt="" />
      </div>
      <div className="lp-hero__content container">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href="/">HOME</a>
          <img src={simg('breadcrumb-sep.svg')} alt="" width="8.5" height="7.36396" />
          <span aria-current="page">{crumb}</span>
        </nav>
        <h1 className="lp-hero__title">
          <span>{title}</span>
          {script && <span className="lp-hero__script">{script}</span>}
        </h1>
        <div className="lp-hero__side">
          <span className="gradient-bar lp-hero__bar" aria-hidden />
          <p className="lp-hero__text">{text}</p>
        </div>
      </div>
    </section>
  )
}
