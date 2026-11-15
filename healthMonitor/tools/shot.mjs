/**
 * Captura de pantalla por Chrome DevTools Protocol (sin dependencias).
 *
 *   node tools/shot.mjs --url "http://127.0.0.1:8123/" --out shots/home.png \
 *        --w 1440 --h 900 --eval "document.querySelector('#alertButton').click()"
 *
 * Opciones:
 *   --url    URL a cargar (requerido)
 *   --out    archivo PNG de salida (requerido)
 *   --w/--h  viewport CSS (default 1440x900)
 *   --eval   expresión JS a ejecutar tras la carga; se imprime su resultado
 *   --wait   ms de espera después de cargar antes del eval (default 700)
 *   --after  ms de espera después del eval antes de capturar (default 500)
 *   --full   1 para capturar la página completa
 */
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i].replace(/^--/, '');
  args[key] = process.argv[i + 1];
}

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const width = Number(args.w || 1440);
const height = Number(args.h || 900);
const profile = mkdtempSync(join(tmpdir(), 'dsh-shot-'));
const port = 9200 + Math.floor(Math.random() * 500);

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-breakpad',
    '--disable-crash-reporter',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    'about:blank',
  ],
  { stdio: 'ignore', detached: false },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForBrowser() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return (await res.json()).webSocketDebuggerUrl;
    } catch {
      /* todavía no levantó */
    }
    await sleep(120);
  }
  throw new Error('Chrome no expuso el puerto de depuración');
}

function onceOpen(ws) {
  return new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
}

async function main() {
  const browserWs = await waitForBrowser();
  const ws = new WebSocket(browserWs);
  await onceOpen(ws);

  let nextId = 0;
  const pending = new Map();
  const problems = [];

  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      problems.push(`EXCEPTION: ${d.exception?.description ?? d.text}`);
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      problems.push(`CONSOLE: ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    }
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      problems.push(`LOG: ${msg.params.entry.text} ${msg.params.entry.url ?? ''}`);
    }
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = (nextId += 1);
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  // nueva pestaña con la URL
  const target = await send('Target.createTarget', { url: 'about:blank' });
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const sessionId = attached.sessionId;

  const sessionSend = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = (nextId += 1);
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });

  await sessionSend('Page.enable');
  await sessionSend('Runtime.enable');
  await sessionSend('Log.enable');
  await sessionSend('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  });
  await sessionSend('Page.navigate', { url: args.url });
  await sleep(Number(args.wait || 700));

  if (args.eval) {
    const res = await sessionSend('Runtime.evaluate', {
      expression: args.eval,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      console.error('EVAL ERROR:', JSON.stringify(res.exceptionDetails.exception?.description ?? res.exceptionDetails));
    } else if (res.result?.value !== undefined) {
      console.log('EVAL:', typeof res.result.value === 'string' ? res.result.value : JSON.stringify(res.result.value));
    }
    await sleep(Number(args.after || 500));
  }

  const shot = await sessionSend('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: args.full === '1',
  });
  writeFileSync(args.out, Buffer.from(shot.data, 'base64'));
  console.log('OK', args.out);

  // errores de consola / página
  if (problems.length) {
    console.log('PROBLEMAS:\n' + [...new Set(problems)].join('\n'));
  }
  const logs = await sessionSend('Runtime.evaluate', {
    expression: 'document.documentElement.dataset.error || ""',
    returnByValue: true,
  });
  if (logs.result?.value) console.log('PAGE ERROR:', logs.result.value);

  ws.close();
  chrome.kill();
  await sleep(300);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    /* noop */
  }
}

main().catch(async (err) => {
  console.error('FAIL', err.message);
  chrome.kill();
  process.exit(1);
});
