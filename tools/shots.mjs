// Prints de página inteira para revisão visual.
// Uso: node tools/shots.mjs <largura> <altura> [/pagina ...]   (padrão: todas as páginas)
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE || 'http://localhost:5173'
const [W = 1366, H = 768, ...rest] = process.argv.slice(2)
const PAGES = rest.length ? rest : ['/', '/sobre/', '/servicos/', '/servicos/formula-vertice/', '/cases/helena-bay/', '/cases/leman-view/', '/cases/madri/', '/cases/edificio-central/', '/cases/recanto-do-tatuamunha/', '/cases/vale-das-montanhas/', '/servicos/formula-vte/']
const OUT = fileURLToPath(new URL('./audit-out/shots/', import.meta.url))
mkdirSync(OUT, { recursive: true })
const PORT = 9340
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(tmpdir(), 'balz-shots-' + Date.now())}`, 'about:blank'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let wsUrl
for (let i = 0; i < 50 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl } catch { await sleep(200) } }
const ws = new WebSocket(wsUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map()
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } })
const send = (method, params = {}, sessionId) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })) })

for (const path of PAGES) {
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' })
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true })
  await send('Emulation.setDeviceMetricsOverride', { width: Number(W), height: Number(H), deviceScaleFactor: 1, mobile: false }, sessionId)
  await send('Page.navigate', { url: BASE + path }, sessionId)
  await sleep(3000)
  // rola tudo (dispara as animações de entrada) e volta ao topo
  await send('Runtime.evaluate', { awaitPromise: true, expression: `(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y <= h; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 140)) } scrollTo(0, 0); await new Promise(r => setTimeout(r, 1200)) })()` }, sessionId)
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70, captureBeyondViewport: true }, sessionId)
  const file = join(OUT, `${W}${path.replace(/\//g, '_')}.jpg`)
  writeFileSync(file, Buffer.from(s.result.data, 'base64'))
  console.log(file)
  await send('Target.closeTarget', { targetId })
}
ws.close(); chrome.kill(); process.exit(0)
