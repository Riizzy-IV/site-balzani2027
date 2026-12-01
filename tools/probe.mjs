// Executa uma expressão numa página e imprime o resultado (diagnóstico rápido).
// Uso: node tools/probe.mjs <url> "<expressão JS>"
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [url, expr] = process.argv.slice(2)
const PORT = 9338
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(tmpdir(), 'balz-probe-' + Date.now())}`, 'about:blank'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ws
for (let i = 0; i < 50 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()).webSocketDebuggerUrl } catch { await sleep(200) } }
const sock = new WebSocket(ws)
await new Promise((r) => sock.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map()
const logs = []
sock.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  else if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text))
  else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
})
const send = (method, params = {}, sessionId) => new Promise((r) => { const id = ++seq; pending.set(id, r); sock.send(JSON.stringify({ id, method, params, sessionId })) })
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' })
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true })
await send('Runtime.enable', {}, sessionId)
await send('Emulation.setDeviceMetricsOverride', { width: Number(process.env.W || 1440), height: Number(process.env.H || 900), deviceScaleFactor: 1, mobile: Number(process.env.W || 1440) <= 768 }, sessionId)
await send('Page.navigate', { url }, sessionId)
await sleep(4000)
const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, sessionId)
console.log(JSON.stringify(r.result?.result?.value ?? r.result, null, 1))
// opcional: SHOT=caminho.png salva um print da tela depois da expressão
if (process.env.SHOT) {
  const { writeFileSync } = await import('node:fs')
  await sleep(900)
  const s = await send('Page.captureScreenshot', { format: 'png' }, sessionId)
  writeFileSync(process.env.SHOT, Buffer.from(s.result.data, 'base64'))
}
console.log('logs:', JSON.stringify(logs, null, 1))
sock.close(); chrome.kill(); process.exit(0)
