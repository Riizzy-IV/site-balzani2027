// Busca o conteúdo do WordPress headless (cms.balzani.com.br) uma vez, no início da build/dev,
// e entrega como o módulo `virtual:cms`. Se o CMS falhar ou estiver fora do ar, o módulo vem
// vazio ({}) e o site usa o conteúdo que já está no código: nunca quebra a build.
const WP = process.env.CMS_URL || 'https://cms.balzani.com.br'
// o firewall da hospedagem (ModSecurity) recusa clientes sem cara de navegador (406)
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'
const TIPOS = ['cases', 'parceiros', 'numeros', 'liderancas', 'estados']
const ID = 'virtual:cms'

async function buscar(tipo) {
  const url = `${WP}/wp-json/wp/v2/${tipo}?per_page=100${tipo === 'estados' ? '' : '&orderby=menu_order&order=asc'}&acf_format=standard&_fields=title,menu_order,acf,featured_media`
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`${tipo}: HTTP ${r.status}`)
  return (await r.json()).map((p) => ({ titulo: p.title?.rendered?.replace(/&#8211;/g, '–').replace(/&amp;/g, '&') ?? '', ...p.acf }))
}

export default function cms() {
  let dados = null
  return {
    name: 'balzani-cms',
    async buildStart() {
      if (process.env.CMS_OFF) return // CMS_OFF=1 desliga (usa só o conteúdo do código)
      try {
        const listas = await Promise.all(TIPOS.map(buscar))
        dados = Object.fromEntries(TIPOS.map((t, i) => [t, listas[i]]))
        this.info?.(`CMS: ${TIPOS.map((t) => `${dados[t].length} ${t}`).join(', ')}`)
        console.log('[cms]', TIPOS.map((t) => `${dados[t].length} ${t}`).join(', '))
      } catch (e) {
        dados = null
        console.warn('[cms] indisponível, usando o conteúdo do código:', e.message)
      }
    },
    resolveId(id) {
      if (id === ID) return '\0' + ID
    },
    load(id) {
      if (id === '\0' + ID) return `export default ${JSON.stringify(dados || {})}`
    },
  }
}
