// Geral no celular: animações presas, elementos sobrepostos e textos estourando.
// Uso: node tools/mobile-check.mjs [baseUrl] [largura]
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const BASE = process.argv[2] || 'http://localhost:5173'
const W = Number(process.argv[3] || 390)
const PAGES = ['/', '/sobre/', '/servicos/', '/servicos/formula-vertice/', '/cases/helena-bay/', '/cases/leman-view/', '/cases/madri/', '/cases/edificio-central/', '/cases/recanto-do-tatuamunha/', '/cases/vale-das-montanhas/', '/servicos/formula-vte/']
const PORT = 9339
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(tmpdir(), 'balz-mobile-' + Date.now())}`, 'about:blank'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let wsUrl
for (let i = 0; i < 50 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl } catch { await sleep(200) } }
const ws = new WebSocket(wsUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map()
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } })
const send = (method, params = {}, sessionId) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })) })

const CHECK = `(() => {
  const label = (el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/)[0] : '') + (el.textContent.trim() ? ' "' + el.textContent.trim().replace(/\\s+/g, ' ').slice(0, 28) + '"' : '')
  const visible = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0 }
  const out = { presos: [], sobrepostos: [], estouro: [] }
  // 1) animação presa: elementos animados (reveal/GSAP) ainda deslocados ou transparentes
  for (const el of document.querySelectorAll('[data-reveal], [style*="transform"], [style*="opacity"]')) {
    if (!visible(el) || el.closest('.cases__track, .lead')) continue
    const s = getComputedStyle(el)
    const m = s.transform !== 'none' ? new DOMMatrix(s.transform) : null
    const off = m ? Math.max(Math.abs(m.m41), Math.abs(m.m42)) : 0
    if ((off > 2 && el.matches('[data-reveal], [style*="translate"]')) || Number(s.opacity) < 0.95) {
      if (el.closest('[aria-hidden="true"]') || el.matches('[aria-hidden="true"]')) continue
      out.presos.push(label(el) + ' (desloc ' + Math.round(off) + 'px, opac ' + s.opacity + ')')
    }
  }
  // 2) sobreposição entre irmãos em fluxo normal
  for (const parent of document.querySelectorAll('main *, footer *')) {
    const kids = [...parent.children].filter((k) => { if (!visible(k)) return false; const p = getComputedStyle(k).position; return p === 'static' || p === 'relative' })
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1].getBoundingClientRect(), b = kids[i].getBoundingClientRect()
      const ov = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      const ovx = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      if (ov > 3 && ovx > 3 && b.top >= a.top) out.sobrepostos.push(label(kids[i - 1]) + '  ×  ' + label(kids[i]) + ' (' + Math.round(ov) + 'px)')
    }
  }
  // 3) texto mais largo que a tela
  for (const el of document.querySelectorAll('h1, h2, h3, p, a, button, li, span')) {
    if (!visible(el) || el.closest('.cases__track')) continue
    const r = el.getBoundingClientRect()
    if (r.right > innerWidth + 1 && el.children.length === 0) out.estouro.push(label(el) + ' (até ' + Math.round(r.right) + 'px)')
  }
  for (const k of Object.keys(out)) out[k] = [...new Set(out[k])].slice(0, 15)
  return out
})()`

for (const path of PAGES) {
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' })
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true })
  await send('Runtime.enable', {}, sessionId)
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: 844, deviceScaleFactor: 1, mobile: true }, sessionId)
  await send('Emulation.setTouchEmulationEnabled', { enabled: true }, sessionId)
  await send('Page.navigate', { url: BASE + path }, sessionId)
  await sleep(3000)
  await send('Runtime.evaluate', { awaitPromise: true, expression: `(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y <= h; y += 300) { scrollTo(0, y); await new Promise(r => setTimeout(r, 150)) } await new Promise(r => setTimeout(r, 1500)) })()` }, sessionId)
  const r = (await send('Runtime.evaluate', { expression: CHECK, returnByValue: true }, sessionId)).result.result.value
  console.log(`\n=== ${path} (${W}px)`)
  for (const [k, v] of Object.entries(r)) if (v.length) console.log(`  ${k}:\n    - ` + v.join('\n    - '))
  if (!Object.values(r).some((v) => v.length)) console.log('  ok')
  await send('Target.closeTarget', { targetId })
}
ws.close(); chrome.kill(); process.exit(0)
