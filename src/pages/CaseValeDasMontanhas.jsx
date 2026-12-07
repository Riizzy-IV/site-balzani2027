import CasePage from '../components/case/CasePage.jsx'
import { VALE } from '../data/cases/valeDasMontanhas.js'

export default function CaseValeDasMontanhas() {
  return (
    <CasePage
      data={VALE}
      hero={
        // key visual: arte única do Figma com logo, título e metragens
        <section className="cs-hero" id="top">
          <h1 className="sr-only">Case Vale das Montanhas Residencial — onde a sofisticação encontra a serenidade das montanhas</h1>
          <img src={VALE.hero.src} alt={VALE.hero.alt} />
        </section>
      }
    />
  )
}
