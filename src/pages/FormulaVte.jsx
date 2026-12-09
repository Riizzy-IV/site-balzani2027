import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '../styles/home.css'
import '../styles/sobre.css'
import '../styles/vte.css'
import useReveal from '../hooks/useReveal.js'
import { prefersReducedMotion } from '../lib/smoothScroll.js'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import { Kicker } from '../components/ui.jsx'
import { simg } from '../data/sobre.js'

gsap.registerPlugin(ScrollTrigger)

// LP da Fórmula VTE (Figma: [BAL] Novo Site › "Fórmula VTE", node 1140:342). Medidas em px do frame de 1920.
const t = (file) => `/img/vte/${file}`

const PILARES = [
  { n: '01', t: 'marketing', d: 'Desenvolvimento de criativos e estratégias de performance utilizando metodologia própria e as melhores tecnologias presentes no mercado.' },
  { n: '02', t: 'comercial', d: 'Definição e estruturação comercial, desde a definição de metas, indicadores, treinamentos e acompanhamento da equipe e leads.' },
]

const MUDA = [
  ['Diagnóstico do', 'funil de vendas'],
  ['Reposicionamento', 'da oferta'],
  ['Estratégia para retomada de demanda'],
  ['Reativação da', 'força de vendas'],
  ['Estratégia de comissão, bonificação e incentivo'],
  ['Reativação de leads', 'e bases antigas'],
  ['Estrutura de atendimento e pré-vendas'],
  ['Inteligência de dados para identificar gargalos'],
]

const PERF = ['Estratégia de mídia', 'Criativos orientados à conversão', 'Análise de dados trabalhando juntos para transformar investimento em demanda para o empreendimento.']

const NUMEROS = [
  ['+5 anos', 'atuando com performance no mercado imobiliário'],
  ['quase 200', 'incorporadoras atendidas'],
  ['+ R$ 30 milhões', 'gerenciados em mídia para nossos clientes'],
  ['Meta Ads + Google Ads', 'aplicados a lançamentos imobiliários'],
]

const AIDA = [
  { l: 'letra-a.svg', w: 250.29, ic: 'ic-atencao.svg', fase: 'Atenção', t: 'Pare o scroll.', d: 'Os primeiros segundos precisam romper o padrão e fazer o público perceber que aquele conteúdo é para ele.' },
  { l: 'letra-i.svg', w: 50.35, ic: 'ic-interesse.svg', fase: 'Interesse', t: 'Faça ele continuar assistindo.', d: 'Apresente rapidamente uma oportunidade, problema ou desejo relevante.' },
  { l: 'letra-d.svg', w: 228.37, ic: 'ic-desejo.svg', fase: 'Desejo', t: 'Mostre por que aquele produto importa.', d: 'Transforme características do empreendimento em benefícios para aquele público.' },
  { l: 'letra-a.svg', w: 250.29, ic: 'ic-acao.svg', fase: 'Ação', t: 'Conduza para o próximo passo.', d: 'Cadastro, WhatsApp, visita, simulação ou contato comercial.' },
]

const FERRAMENTAS = ['Higgsfield', 'Magnific', 'Seedance', 'Kling', 'Runway', 'Veo']

// logos de IA soltos ao lado do texto (posição no frame; y relativo ao topo do bloco, 5841 no Figma)
const LOGOS_IA = [
  { src: 'seedance.webp', x: 980, y: 0, box: 124, img: 108.3, bg: '#fff', r: 25, alt: 'Seedance' },
  { src: 'ia-1.webp', x: 1205, y: 49, box: 200, r: 32, alt: 'Ferramenta de IA' },
  { src: 'chatgpt.webp', x: 1506, y: 119, box: 124, img: 89.9, bg: '#fff', r: 19.84, alt: 'ChatGPT' },
  { src: 'ia-2.webp', x: 1457, y: 336, box: 200, r: 32, alt: 'Ferramenta de IA' },
  { src: 'gemini.webp', x: 1380, y: 626, box: 124, img: 83.1, bg: '#fff', r: 19.84, alt: 'Gemini' },
  { src: 'claude.webp', x: 1075, y: 676, box: 200, bg: '#fff', r: 32, alt: 'Claude' },
  { src: 'kling.webp', x: 861, y: 646, box: 125, img: 65, bg: '#000', r: 20, alt: 'Kling' },
]

const FASES = [
  { tag: 'Pré-venda', itens: ['Lead', 'Atendimento', 'Qualificação', 'Follow-up', 'Agendamento'] },
  { tag: 'Venda', itens: ['Visita', 'Apresentação', 'Negociação', 'Proposta', 'Venda'] },
]

const ATUACAO = ['Velocidade de atendimento', 'Contato', 'Qualificação', 'Follow-up', 'Agendamento', 'Confirmação', 'Recuperação de leads', 'Gestão do CRM', 'Análise do funil']

export default function FormulaVte() {
  const ref = useRef(null)
  useReveal(ref)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.vte-display > span', { yPercent: 30, opacity: 0, duration: 1, stagger: 0.12 })
        .from('.vte-contorno', { opacity: 0, scale: 1.04, duration: 1.4 }, 0.2)
        .from('.vte-hero__lead, .vte-hero__bar, .vte-descer', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.9')

      gsap.to('.vte-mesh', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.vte-hero', start: 'top top', end: '+=1400', scrub: true } })
      gsap.from('.vte-brilho', { scaleY: 0.5, opacity: 0, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: '.vte-brilho', start: 'top 85%', once: true } })

      // "Balzani" em cursiva entra da esquerda
      gsap.from('.vte-muda__script', { x: -50, opacity: 0, duration: 1.1, scrollTrigger: { trigger: '.vte-muda', start: 'top 80%', once: true } })

      // letras AIDA sobem uma a uma
      gsap.from('.vte-aida__letra', { yPercent: 40, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.vte-aida', start: 'top 80%', once: true } })

      // logos de IA flutuam devagar
      gsap.utils.toArray('.vte-ia__logo').forEach((el, i) => {
        gsap.to(el, { y: i % 2 ? 14 : -14, duration: 2.6 + (i % 3) * 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      })
      // números: cada linha sobe de uma máscara, os dígitos contam até o valor e a legenda entra em seguida
      const nums = gsap.timeline({ scrollTrigger: { trigger: '.vte-numeros', start: 'top 80%', once: true } })
      nums.from('.vte-perf__dir .kicker', { x: -30, opacity: 0, duration: 0.6, ease: 'power3.out' })
      gsap.utils.toArray('.vte-numeros > div').forEach((row, i) => {
        const at = 0.25 + i * 0.28
        nums.from(row.querySelector('.vte-numeros__in'), { yPercent: 110, duration: 0.9, ease: 'power4.out' }, at)
        row.querySelectorAll('.vte-conta').forEach((el) => {
          const fim = Number(el.dataset.to)
          const o = { v: 0 }
          nums.to(o, { v: fim, duration: 1.4, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)) }, at)
        })
        nums.from(row.querySelector('dd'), { y: 14, opacity: 0, filter: 'blur(6px)', duration: 0.7, ease: 'power2.out' }, at + 0.35)
      })

      gsap.from('.vte-monitor', { y: 80, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.vte-monitor', start: 'top 85%', once: true } })
      gsap.to('.vte-atuacao__foto img', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.vte-atuacao', start: 'top bottom', end: 'bottom top', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <div className="page page--vte" ref={ref}>
      <Header />
      <main>
        {/* ---------- topo ---------- */}
        <section className="vte-hero" id="top">
          <div className="vte-deco" aria-hidden>
            <img className="vte-elipse" src={t('elipse.svg')} alt="" />
            <img className="vte-mesh" src={t('mesh.svg')} alt="" />
            <img className="vte-contorno" src={t('vte-contorno.svg')} alt="" />
          </div>
          <img className="vte-brilho" src={t('brilho.svg')} alt="" aria-hidden />

          <nav className="breadcrumb vte-breadcrumb" aria-label="Você está em">
            <a href="/">HOME</a>
            <img src={simg('breadcrumb-sep.svg')} alt="" width="8.5" height="7.36396" />
            <a href="/servicos/">SERVIÇOS</a>
            <img src={simg('breadcrumb-sep.svg')} alt="" width="8.5" height="7.36396" />
            <span aria-current="page">FÓRMULA VTE</span>
          </nav>

          <h1 className="vte-display">
            <span>fór</span>
            <span className="vte-display__l2">
              mula
              <span className="vte-display__vte" style={{ backgroundImage: `url(${t('vte-textura.webp')})` }}>
                vte
              </span>
            </span>
          </h1>

          <p className="vte-hero__lead">
            Uma metodologia validada
            <br />
            para vender todo o seu estoque remanescente
          </p>
          <span className="vte-hero__bar" aria-hidden />
          <a className="vte-descer" href="#metodologia" aria-label="Ver a metodologia">
            <img src={t('descer.svg')} alt="" width="111" height="60" />
          </a>
        </section>

        {/* ---------- metodologia + o que muda ---------- */}
        <section className="vte-metodo" id="metodologia">
          <img className="vte-logo" src={t('logo-vte.svg')} alt="Fórmula VTE — Venda Total do Estoque" width="286" height="168" data-reveal />
          <p className="vte-metodo__frase" data-reveal>
            Estratégia alinhada a <b>marketing e comercial</b> com foco total em <b>zerar seu estoque</b>
          </p>
          <div className="vte-pilares">
            {PILARES.map((p) => (
              <article key={p.n} className="vte-pilar" data-reveal>
                <span className="vte-pilar__n">{p.n}</span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </article>
            ))}
          </div>

          <hr className="vte-linha" />

          <h2 className="vte-muda" data-reveal>
            <span className="vte-muda__a">O que muda quando a </span>
            <span className="vte-muda__script">Balzani</span>
            <span className="vte-muda__bar" aria-hidden />
            <span className="vte-muda__b">entra em um empreendimento com estoque?</span>
          </h2>

          <ul className="vte-chips">
            {MUDA.map((linhas) => (
              <li key={linhas[0]} data-reveal>
                <span>
                  {linhas[0]}
                  {linhas[1] && (
                    <>
                      {' '}
                      <br />
                      {linhas[1]}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <blockquote className="vte-quote" data-reveal>
            <img src={t('aspas.svg')} alt="" width="97" height="73" />
            <p>Colocar mais dinheiro em mídia sem entender por que o produto parou de vender pode apenas aumentar o custo do problema.</p>
          </blockquote>
        </section>

        {/* ---------- performance + AIDA + tecnologia ---------- */}
        <section className="vte-perf">
          <div className="vte-perf__cols">
            <div className="vte-perf__esq" data-reveal>
              <h2 className="vte-titulo-wide">
                Performance
                <br />
                digital
              </h2>
              <p className="vte-perf__pill">
                Não basta aparecer para o público certo.
                <br />É preciso chamar a atenção dele.
              </p>
              <ul className="vte-perf__checks">
                {PERF.map((p) => (
                  <li key={p}>
                    <img src={t('check.svg')} alt="" width="31" height="32" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="vte-perf__dir">
              <Kicker>Nossos números falam por nós</Kicker>
              <dl className="vte-numeros">
                {NUMEROS.map(([n, d]) => (
                  <div key={n}>
                    {/* o número sobe de dentro de uma máscara e os dígitos contam a partir de zero */}
                    <dt>
                      <span className="vte-numeros__in">
                        {n.split(/(\d+)/).map((p, i) =>
                          /^\d+$/.test(p) ? (
                            <span key={i} className="vte-conta" data-to={p}>
                              {p}
                            </span>
                          ) : (
                            p
                          ),
                        )}
                      </span>
                    </dt>
                    <dd>{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="vte-faixa" data-reveal>
            <p>Milhões investidos nos deram algo mais valioso do que mídia: dados, aprendizado e experiência.</p>
          </div>

          <h2 className="vte-dif" data-reveal>
            O grande diferencial: <span>criativo</span>
          </h2>
          <p className="vte-dif__sub" data-reveal>
            Desenvolvemos criativos específicos para o público, momento e objetivo de cada campanha, utilizando nossa metodologia
          </p>

          <ol className="vte-aida">
            {AIDA.map((a) => (
              <li key={a.fase}>
                <img className="vte-aida__letra" src={t(a.l)} alt={a.fase[0]} style={{ '--w': a.w }} />
                <p className="vte-aida__fase">
                  <span className="vte-aida__ic">
                    <img src={t(a.ic)} alt="" />
                  </span>
                  {a.fase}
                </p>
                <span className="vte-aida__fio" aria-hidden />
                <h3>{a.t}</h3>
                <p className="vte-aida__d">{a.d}</p>
              </li>
            ))}
          </ol>

          <div className="vte-ia">
            <div className="vte-ia__texto" data-reveal>
              <p className="vte-tag">Mais um diferencial:</p>
              <h2 className="vte-ia__titulo">Criatividade potencializada por tecnologia.</h2>
              <p className="vte-ia__p">
                Utilizamos ferramentas de Inteligência Artificial e as <b>principais tecnologias de edição para acelerar testes</b>, ampliar
                possibilidades criativas e elevar a qualidade das campanhas.
              </p>
              <ul className="vte-ia__tags">
                {FERRAMENTAS.map((f) => (
                  <li key={f}>{f}</li>
                ))}
                <li className="is-mais">muito mais</li>
              </ul>
            </div>
            <div className="vte-ia__logos" aria-hidden>
              {LOGOS_IA.map((l) => (
                <span
                  key={l.src}
                  className="vte-ia__logo"
                  style={{ '--x': l.x, '--y': l.y, '--box': l.box, '--img': l.img || l.box, '--r': l.r, background: l.bg || 'transparent' }}
                >
                  <img src={t(l.src)} alt="" loading="lazy" />
                </span>
              ))}
            </div>
          </div>

          <div className="vte-monitor">
            <img className="vte-monitor__sombra" src={t('monitor-sombra.svg')} alt="" aria-hidden />
            <div className="vte-monitor__tela">
              <img src={t('dashboard.webp')} alt="Painel de resultados de campanha da Balzani" loading="lazy" />
            </div>
            <img className="vte-monitor__frame" src={t('monitor.webp')} alt="" aria-hidden loading="lazy" />
          </div>
        </section>

        {/* ---------- comercial ---------- */}
        <section className="vte-com">
          <p className="vte-com__pill" data-reveal>
            O maior gargalo do mercado imobiliário
          </p>
          <h2 className="vte-com__titulo" data-reveal>
            A importância do comercial
          </h2>
          <p className="vte-com__texto" data-reveal>
            Não adianta gerar demanda se a operação não estiver preparada para vender{' '}
            <br />
            Marketing coloca o cliente no funil. Comercial leva esse cliente até a venda.
          </p>

          <hr className="vte-linha vte-linha--clara" />

          <div className="vte-fases__head" data-reveal>
            <Kicker>As duas fases da venda</Kicker>
            <h2>A venda começa muito antes da negociação.</h2>
          </div>
          {FASES.map((f) => (
            <div key={f.tag} className="vte-fase" data-reveal>
              <span className="vte-fase__tag">{f.tag}</span>
              <ol>
                {f.itens.map((it, i) => (
                  <li key={it}>
                    <img src={t(i === 0 ? 'seta-1.svg' : 'seta.svg')} alt="" className={i === 0 ? 'is-1' : ''} />
                    {it}
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <p className="vte-fases__nota" data-reveal>
            Na nossa visão, são funções diferentes e precisam de profissionais diferentes.
          </p>

          <div className="vte-papeis">
            <div className="vte-papel vte-papel--sdr" data-reveal>
              <span className="vte-papel__selo">Atuação da Balzani</span>
              <h3>Pré-venda = SDR</h3>
              <p>Responsável por trabalhar o lead até gerar uma oportunidade comercial real.</p>
              <p className="vte-papel__ia">
                Utilizamos a inteligência artificial como ferramenta de apoio ao SDR, assim garantindo maior taxa de assertividade do profissional.
              </p>
            </div>
            <div className="vte-papel vte-papel--corretor" data-reveal>
              <h3>Venda = Corretor</h3>
              <p>Responsável por receber o cliente, apresentar o produto, negociar e fechar.</p>
            </div>
          </div>
        </section>

        {/* ---------- lead → visita ---------- */}
        <section className="vte-lead">
          <div className="vte-lead__bg" aria-hidden>
            <img src={t('lead-bg.webp')} alt="" />
            <img className="vte-lead__ondas" src={t('lead-ondas.webp')} alt="" />
          </div>
          <div className="vte-lead__head" data-reveal>
            <p className="vte-lead__pill">Gerar lead não é o maior desafio.</p>
            <h2>Transformar lead em visita é.</h2>
          </div>
          <hr className="vte-linha vte-linha--lead" />
          <div className="vte-operamos" data-reveal>
            <h2>
              Nós não apenas estruturamos.
              <br />
              <span>Nós operamos.</span>
            </h2>
            <p>Para projetos selecionados, a Balzani assume diretamente a operação de pré-vendas do empreendimento.</p>
          </div>
          <div className="vte-atuacao" data-reveal>
            <div className="vte-atuacao__foto">
              <img src={t('equipe.webp')} alt="Equipe de pré-vendas da Balzani em operação" loading="lazy" />
            </div>
            <div className="vte-atuacao__card">
              <h3>Nossa atuação vai do lead até a visita</h3>
              <ul>
                {ATUACAO.map((a) => (
                  <li key={a}>
                    <img src={t('tri.svg')} alt="" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <hr className="vte-linha vte-linha--clara" />

          <div className="vte-card" data-reveal>
            <span className="vte-card__bar" aria-hidden />
            <h2>
              A <em>Fórmula VTE</em> foi criada para incorporadores{' '}
              <br />e construtores que querem zerar seu estoque.
            </h2>
            <p>Um método validado para acelerar e transformar suas vendas.</p>
            <a className="vte-card__cta" href="#contato">
              <img src="/img/vertice/ic-consultor.svg" alt="" width="32" height="32" />
              Fale com um dos nossos consultores
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
