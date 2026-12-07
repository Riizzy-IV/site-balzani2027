// Auditoria responsiva do site via Chrome DevTools Protocol (sem dependências).
// Uso: node tools/audit.mjs [baseUrl]   (padrão: http://localhost:5173)
// Gera tools/audit-out/report.json e prints em 1440 e 390px.
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const BASE = process.argv[2] || 'http://localhost:5173'
// fileURLToPath decodifica %5B/%20 (a pasta do projeto tem colchetes e espaços no nome)
const OUT = fileURLToPath(new URL('./audit-out/', import.meta.url))
mkdirSync(OUT, { recursive: true })
const PAGES = ['/', '/sobre/', '/servicos/', '/servicos/formula-vertice/', '/cases/helena-bay/', '/cases/leman-view/', '/cases/madri/', '/cases/edificio-central/', '/cases/recanto-do-tatuamunha/', '/cases/vale-das-montanhas/', '/servicos/formula-vte/']
const WIDTHS = [1920, 1440, 1366, 1024, 768, 390, 360]
const PORT = 9333
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const profile = join(tmpdir(), 'balzani-audit-profile')

const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let wsUrl
for (let i = 0; i < 50 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl } catch { await sleep(200) } }
const ws = new WebSocket(wsUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map()
const listeners = new Set()
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result) }
  else if (m.method) listeners.forEach((fn) => fn(m))
})
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, sessionId })) })

const CHECK = `(() => {
  const vw = innerWidth, doc = document.documentElement
  const out = { scrollWidth: doc.scrollWidth, vw, overflowing: [], brokenImgs: [] }
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) return true } return false }
  const label = (el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '')
  for (const el of document.body.querySelectorAll('*')) {
    const s = getComputedStyle(el)
    if (s.display === 'none' || s.visibility === 'hidden' || s.position === 'fixed') continue
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    if ((r.right > vw + 1 || r.left < -1) && !clipped(el)) out.overflowing.push(label(el) + ' [' + Math.round(r.left) + '→' + Math.round(r.right) + ']')
  }
  for (const img of document.images) if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) out.brokenImgs.push(img.getAttribute('src'))
  out.overflowing = [...new Set(out.overflowing)].slice(0, 12)
  return out
})()`

const results = []
for (const path of PAGES) {
  for (const width of WIDTHS) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    const errors = [], failed = []
    const on = (m) => {
      if (m.sessionId !== sessionId) return
      if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').split('\n')[0])
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160))
      if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failed.push(m.params.response.status + ' ' + m.params.response.url.replace(BASE, ''))
      if (m.method === 'Network.loadingFailed' && !m.params.canceled) failed.push('FALHOU ' + m.params.errorText + ' (' + m.params.type + ')')
    }
    listeners.add(on)
    await send('Runtime.enable', {}, sessionId); await send('Network.enable', {}, sessionId); await send('Page.enable', {}, sessionId)
    const mobile = width <= 768
    await send('Emulation.setDeviceMetricsOverride', { width, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile }, sessionId)
    if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true }, sessionId)
    await send('Page.navigate', { url: BASE + path }, sessionId)
    await sleep(2500)
    await send('Runtime.evaluate', { awaitPromise: true, expression: `(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y <= h; y += Math.round(innerHeight * 0.8)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)) } scrollTo(0, 0); await new Promise(r => setTimeout(r, 400)) })()` }, sessionId)
    await sleep(600)
    const r = (await send('Runtime.evaluate', { expression: CHECK, returnByValue: true }, sessionId)).result.value
    const row = { path, width, hScroll: r.scrollWidth > r.vw + 1 ? r.scrollWidth - r.vw : 0, overflowing: r.overflowing, brokenImgs: r.brokenImgs, errors: [...new Set(errors)], failed: [...new Set(failed)] }
    if (width === 390 || width === 1440) {
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 60, captureBeyondViewport: true }, sessionId).catch(() => null)
      if (shot) writeFileSync(join(OUT, `shot_${path.replace(/\//g, '_')}_${width}.jpg`), Buffer.from(shot.data, 'base64'))
    }
    results.push(row)
    const bad = row.hScroll || row.errors.length || row.failed.length || row.brokenImgs.length
    console.log(`${bad ? '⚠' : 'ok'} ${path.padEnd(32)} ${String(width).padStart(4)} hscroll=${row.hScroll} img=${row.brokenImgs.length} js=${row.errors.length} rede=${row.failed.length} vaza=${row.overflowing.length}`)
    listeners.delete(on)
    await send('Target.closeTarget', { targetId })
  }
}
writeFileSync(join(OUT, 'report.json'), JSON.stringify(results, null, 2))
ws.close(); chrome.kill(); process.exit(0)
