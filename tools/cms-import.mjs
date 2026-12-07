// Envia o conteúdo atual do site (src/data) para o WordPress headless (cms.balzani.com.br).
// Pode rodar de novo: atualiza o que já existe (casa pelo título) em vez de duplicar.
// Uso: WP_USER=... WP_APP="xxxx xxxx ..." node tools/cms-import.mjs
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// os dados do site importam 'virtual:cms' (só existe no Vite): aqui ele vem vazio = conteúdo do código
registerHooks({
  resolve: (spec, ctx, next) => (spec === 'virtual:cms' ? { url: 'data:text/javascript,export default {}', shortCircuit: true } : next(spec, ctx)),
})
import { basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const WP = process.env.WP_URL || 'https://cms.balzani.com.br'
const { WP_USER, WP_APP } = process.env
if (!WP_USER || !WP_APP) throw new Error('defina WP_USER e WP_APP')

const root = new URL('../', import.meta.url)
const pub = (p) => fileURLToPath(new URL('public' + p, root))
const AUTH = 'Basic ' + Buffer.from(`${WP_USER}:${WP_APP}`).toString('base64')
// o firewall da hospedagem (ModSecurity) recusa clientes sem cara de navegador (406)
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'

async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const r = await fetch(WP + '/wp-json/wp/v2/' + path, {
    method,
    headers: { Authorization: AUTH, 'User-Agent': UA, Accept: 'application/json', ...headers },
    body,
  })
  const txt = await r.text()
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${txt.slice(0, 200)}`)
  return JSON.parse(txt)
}
const json = (o) => ({ body: JSON.stringify(o), headers: { 'Content-Type': 'application/json' } })

// ---------- mídia (reaproveita se já subiu um arquivo com o mesmo nome) ----------
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' }
const mediaCache = new Map()
async function media(publicPath) {
  if (!publicPath) return null
  if (mediaCache.has(publicPath)) return mediaCache.get(publicPath)
  // cases diferentes têm arquivos com o mesmo nome (hero.jpg): prefixa a pasta do case
  const pasta = publicPath.match(/\/img\/cases\/([^/]+)\//)?.[1]
  const name = (pasta ? pasta + '-' : '') + basename(publicPath)
  const slug = name.replace(extname(name), '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const found = await api(`media?search=${encodeURIComponent(slug)}&per_page=20`)
  let m = found.find((x) => x.source_url.split('/').pop().toLowerCase().startsWith(slug))
  if (!m) {
    try {
      m = await api('media', {
        method: 'POST',
        body: readFileSync(pub(publicPath)),
        headers: { 'Content-Type': MIME[extname(name).toLowerCase()] || 'application/octet-stream', 'Content-Disposition': `attachment; filename="${name}"` },
      })
      console.log('  ↑', name)
    } catch (e) {
      console.warn('  ✗ mídia', name, '-', e.message.slice(0, 120))
      m = null
    }
  }
  const out = m && { id: m.id, url: m.source_url }
  mediaCache.set(publicPath, out)
  return out
}

// ---------- posts (casa pelo título) ----------
async function upsert(tipo, itens) {
  const existentes = await api(`${tipo}?per_page=100&status=any&context=edit`)
  for (const [i, it] of itens.entries()) {
    const atual = existentes.find((p) => (p.title.raw ?? p.title.rendered) === it.title)
    const dados = { title: it.title, status: 'publish', menu_order: i + 1, acf: it.acf }
    if (it.featured) dados.featured_media = it.featured
    const r = atual
      ? await api(`${tipo}/${atual.id}`, { method: 'POST', ...json(dados) })
      : await api(tipo, { method: 'POST', ...json(dados) })
    console.log(`  ${atual ? '↻' : '+'} ${tipo}: ${r.title.raw ?? it.title}`)
  }
}

// ---------- dados do site ----------
const home = await import(new URL('src/data/home.js', root))
const { CLIENTES_POR_ESTADO } = await import(new URL('src/data/clientesPorEstado.js', root))
const casosArq = { 'leman-view': 'lemanView', 'helena-bay': 'helenaBay', madri: 'madri', 'edificio-central': 'edificioCentral', 'recanto-do-tatuamunha': 'recantoTatuamunha', 'vale-das-montanhas': 'valeDasMontanhas' }
const detalhes = {}
for (const [slug, arq] of Object.entries(casosArq)) {
  const mod = await import(new URL(`src/data/cases/${arq}.js`, root))
  detalhes[slug] = Object.values(mod).find((v) => v && typeof v === 'object' && v.slug)
}
// a lista de parceiros mora no componente (JSX): extrai só o array LOGOS
const partnersSrc = readFileSync(new URL('src/sections/Partners.jsx', root), 'utf8')
const LOGOS = Function('return ' + partnersSrc.match(/const LOGOS_CODIGO = (\[[\s\S]*?\n\])/)[1])()
const ESTADOS_NOME = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' }
const texto = (parts) => (Array.isArray(parts) ? parts.map((p) => (typeof p === 'string' ? p : p?.b ?? p?.text ?? '')).join('') : String(parts ?? ''))

console.log('Números')
await upsert('numeros', home.NUMBERS.map((n) => ({ title: n.label, acf: { valor: n.value, sufixo: n.suffix || '', rotulo: n.label } })))

console.log('Clientes por estado')
await upsert('estados', Object.entries(CLIENTES_POR_ESTADO).map(([uf, n]) => ({ title: ESTADOS_NOME[uf] || uf, acf: { sigla: uf, clientes: n } })))

console.log('Lideranças')
const lid = []
for (const l of home.LEADERS) {
  const f = await media(l.photo)
  lid.push({ title: l.first, featured: f?.id, acf: { sobrenome: l.last, cargo: l.role, foto: f?.id ?? null, bio: l.bio } })
}
await upsert('liderancas', lid)

console.log('Parceiros')
const par = []
for (const p of LOGOS) {
  const m = await media(home.img(p.src))
  par.push({ title: p.alt, featured: m && !p.src.endsWith('.svg') ? m.id : undefined, acf: { logo: m?.id ?? null, sobre: p.sobre || '' } })
}
await upsert('parceiros', par)

console.log('Cases')
const cs = []
for (const c of home.CASES.filter((c) => c.href)) {
  const slug = c.href.split('/').filter(Boolean).pop()
  const d = detalhes[slug] || {}
  const capa = await media(c.image)
  const paragrafos = (d.conceito?.text || []).map(texto)
  const feito = (d.feito?.columns || []).flatMap((col) => col.items || [])
  cs.push({
    title: c.name,
    featured: capa?.id,
    acf: {
      slug_site: slug,
      resumo: c.text,
      capa: capa?.id ?? null,
      youtube: d.video?.youtube || '',
      conceito_titulo: (d.conceito?.title || []).map(texto).join(' '),
      conceito_texto: paragrafos.join('\n\n'),
      feito: feito.join('\n'),
      instagram: d.redes?.usuario || '',
    },
  })
}
await upsert('cases', cs)
console.log('pronto')
