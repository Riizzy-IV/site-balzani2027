// Junta o conteúdo do WordPress (virtual:cms, carregado na build) com o que está no código.
// Regra: lista vinda do CMS manda (ordem, inclusões e remoções); campos vazios no CMS
// caem no valor do código. Sem CMS, tudo fica como no código.
import cms from 'virtual:cms'

const temLista = (l) => Array.isArray(l) && l.length > 0
const ou = (v, padrao) => (v === undefined || v === null || v === '' ? padrao : v)
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
// "https://youtu.be/ID", "youtube.com/watch?v=ID" ou só "ID"
export const youtubeId = (v) => {
  const s = String(v ?? '').trim()
  return s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1] || s
}

export function mergeNumbers(codigo) {
  if (!temLista(cms.numeros)) return codigo
  return cms.numeros.map((n) => {
    const valor = Number(n.valor) || 0
    const casas = String(n.valor ?? '').split('.')[1]?.length || 0
    return { value: valor, decimals: casas, suffix: n.sufixo || '', label: ou(n.rotulo, n.titulo), thousands: valor >= 1000 }
  })
}

export function mergeLeaders(codigo) {
  if (!temLista(cms.liderancas)) return codigo
  return cms.liderancas.map((l) => {
    const local = codigo.find((c) => norm(c.first) === norm(l.titulo)) || {}
    return { ...local, first: l.titulo, last: ou(l.sobrenome, local.last), role: ou(l.cargo, local.role), photo: ou(l.foto, local.photo), bio: ou(l.bio, local.bio) }
  })
}

export function mergeCases(codigo) {
  if (!temLista(cms.cases)) return codigo
  const doCms = cms.cases.map((c) => {
    const href = c.slug_site ? `/cases/${c.slug_site}/` : null
    const local = codigo.find((l) => l.href && l.href === href) || {}
    // capa do CMS que é o mesmo arquivo do código (o WordPress renomeia: -scaled, prefixo da pasta) usa a do código
    const base = (u) => String(u ?? '').split('/').pop().replace(/-scaled(?=\.)/, '').replace(/\.\w+$/, '')
    const mesma = c.capa && local.image && (base(c.capa) === base(local.image) || base(c.capa).endsWith('-' + base(local.image)))
    const image = mesma ? local.image : ou(c.capa, local.image)
    // o recorte da arte do Helena só vale para a imagem do código
    return { ...local, name: c.titulo, text: ou(c.resumo, local.text), image, href: href || local.href, crop: image === local.image ? local.crop : undefined }
  })
  // cases que só existem no código (ainda não cadastrados no WordPress) entram no fim da lista
  const noCms = new Set(doCms.map((c) => c.href))
  return [...doCms, ...codigo.filter((c) => c.href && !noCms.has(c.href))]
}

export function mergeEstados(codigo) {
  if (!temLista(cms.estados)) return codigo
  return Object.fromEntries(cms.estados.filter((e) => e.sigla).map((e) => [String(e.sigla).toUpperCase(), Number(e.clientes) || 0]))
}

/** logos: as que já estão no código mantêm medidas e versão clara; as novas usam o tamanho natural */
export function mergePartners(codigo) {
  if (!temLista(cms.parceiros)) return codigo
  return cms.parceiros.map((p) => {
    const local = codigo.find((l) => norm(l.alt) === norm(p.titulo))
    if (local) return { ...local, sobre: ou(p.sobre, local.sobre) }
    return { url: p.logo, w: 240, h: 80, alt: p.titulo, sobre: p.sobre || '' }
  })
}

// parágrafos do código podem ter trechos em negrito ([texto, { b: 'negrito' }]); o CMS guarda texto puro.
// Parágrafo igual ao do código mantém a versão do código (com negrito); só os alterados viram texto puro.
const plano = (p) => (typeof p === 'string' ? p : p.map((x) => (typeof x === 'string' ? x : x.b)).join(''))
function textoConceito(cmsTexto, codigo = []) {
  if (!cmsTexto) return codigo
  return cmsTexto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => codigo.find((c) => norm(plano(c)) === norm(p)) ?? p)
}

/** página do case: textos, vídeo e lista de entregas editáveis no CMS; o layout continua no código */
export function mergeCaseData(data) {
  const c = temLista(cms.cases) && cms.cases.find((x) => x.slug_site === data.slug)
  if (!c) return data
  const out = { ...data }
  if (c.youtube) out.video = { ...data.video, youtube: youtubeId(c.youtube) }
  if (c.conceito_titulo || c.conceito_texto) {
    out.conceito = {
      ...data.conceito,
      // título do CMS é uma linha só; o código quebra em linhas: só troca se o texto mudou
      title: c.conceito_titulo && norm(c.conceito_titulo) !== norm((data.conceito?.title || []).join(' ')) ? [c.conceito_titulo] : data.conceito?.title,
      text: textoConceito(c.conceito_texto, data.conceito?.text),
    }
  }
  if (c.feito && data.feito?.columns?.length) {
    const itens = c.feito.split('\n').map((s) => s.trim()).filter(Boolean)
    const atual = data.feito.columns.flatMap((col) => col.items || [])
    if (itens.join('|') !== atual.join('|')) {
      const metade = Math.ceil(itens.length / data.feito.columns.length)
      out.feito = { ...data.feito, columns: data.feito.columns.map((col, i) => ({ ...col, items: itens.slice(i * metade, (i + 1) * metade) })) }
    }
  }
  if (c.instagram && data.redes) out.redes = { ...data.redes, usuario: c.instagram.replace(/^@/, '') }
  return out
}
