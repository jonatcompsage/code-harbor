'use strict';
// Run the shipped page with a real WebGL2 context. Chrome's DevTools pipe
// needs no browser driver, npm package or debugging port.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { once } = require('node:events');
const { setTimeout: wait } = require('node:timers/promises');

function protocol(chrome) {
  const pending = new Map(), errors = [];
  let id = 0, data = '';
  chrome.stdio[4].setEncoding('utf8').on('data', chunk => {
    const parts = (data + chunk).split('\0');
    data = parts.pop();
    for (const part of parts) {
      const message = JSON.parse(part);
      if (message.method === 'Runtime.exceptionThrown') {
        const info = message.params.exceptionDetails;
        errors.push(info.exception?.description || info.text);
      }
      pending.get(message.id)?.(message);
    }
  });
  chrome.once('exit', () => {
    for (const done of pending.values()) done({ error: { message: 'Chrome exited early' } });
  });
  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const ticket = ++id;
      const timeout = setTimeout(() => {
        pending.delete(ticket);
        reject(Error('Timed out calling ' + method));
      }, 60000);
      pending.set(ticket, message => {
        clearTimeout(timeout);
        pending.delete(ticket);
        if (message.error) reject(Error(message.error.message));
        else resolve(message.result);
      });
      chrome.stdio[3].write(JSON.stringify({ id: ticket, method, params, sessionId }) + '\0');
    });
  }
  return { send, errors };
}

async function check() {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'code-harbor-browser-'));
  const project = path.join(top, 'example');
  const file = path.join(project, 'main.js');
  const binary = path.join(top, 'harbor' + (process.platform === 'win32' ? '.exe' : ''));
  const browser = process.env.CHROME_BIN || (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
  const children = [];
  function launch(command, args, stdio) {
    const child = spawn(command, args, { stdio });
    children.push(child);
    return child;
  }
  try {
    fs.mkdirSync(project);
    fs.writeFileSync(file, 'export const value = 1;');
    execFileSync('go', ['build', '-o', binary, './server'], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, GOCACHE: path.join(__dirname, '../.local/go/cache'), GOFLAGS: '-buildvcs=false', GOTELEMETRY: 'off' }
    });
    const server = launch(binary, [project, '--no-open'], ['ignore','pipe','inherit']);
    let log = '';
    server.stdout.on('data', chunk => { log += chunk; });
    for (let i = 0; i < 300 && !/^Open http.*\n/m.test(log) && server.exitCode == null; i++) await wait(50);
    const url = /^Open (http\S+)/m.exec(log)?.[1];
    assert(url, 'Go server did not start');
    const chrome = launch(browser, [
      '--headless', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
      '--remote-debugging-pipe', '--user-data-dir=' + path.join(top, 'profile'),
      '--window-size=900,700', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'
    ], ['ignore', 'ignore', 'pipe', 'pipe', 'pipe']);
    let diagnostics = '';
    chrome.stderr.on('data', chunk => { diagnostics = (diagnostics + chunk).slice(-1200); });
    await once(chrome, 'spawn');
    const { send, errors } = protocol(chrome);
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = (method, params) => send(method, params, sessionId);
    await page('Runtime.enable');
    await page('Page.navigate', { url });
    async function evaluate(expression) {
      const result = await page('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    }
    async function until(expression) {
      const deadline = Date.now() + 60000;
      while (Date.now() < deadline) {
        assert.deepEqual(errors, []);
        if (await evaluate(expression)) return;
        await wait(100);
      }
      throw Error('Timed out waiting for ' + expression + '\n' + diagnostics);
    }
    await until("document.readyState==='complete' && typeof active==='function' && !document.body.inert && active()?.files.has('main.js')");
    assert(await evaluate('!!view.gl'), 'Chrome WebGL2 unavailable');
    assert.equal(await evaluate('document.documentElement.dataset.city'), await evaluate('!!view.real') ? 'realistic' : 'new-york', 'the wrong city opens first');
    assert.equal(await evaluate("document.getElementById('style').value"), await evaluate('document.documentElement.dataset.city'));
    for (const key of ['new-york','gotham','steampunk','cyberpunk','realistic']) {
      const colors = await evaluate(`(() => {
        setCity('${key}');
        render(performance.now());
        const sample=document.createElement('canvas');
        sample.width=120;sample.height=90;
        const ctx=sample.getContext('2d');
        ctx.drawImage(canvas,0,0,120,90);
        return new Set(new Uint32Array(ctx.getImageData(0,0,120,90).data.buffer)).size;
      })()`);
      assert(colors > 200, key + ' did not render, colors ' + colors);
      assert.equal(await evaluate('view.gl.getError()'), 0, key);
      assert.equal(await evaluate('document.documentElement.dataset.city'), key);
    }
    await evaluate("openFile('main.js'); document.getElementById('inside').click()");
    assert(await evaluate("cutaway && !document.getElementById('panel').hidden"));
    fs.writeFileSync(file, 'export const value = 2027;');
    await until("active().files.get('main.js').text.includes('2027') && !drawing");
    await evaluate("document.getElementById('prev').click()");
    assert.equal(await evaluate("active().files.get('main.js').text"), 'export const value = 1;');
    await evaluate("document.getElementById('latest').click()");
    assert(await evaluate('isLatest()'));
    assert.deepEqual(errors, []);
    console.log('PASS Chrome WebGL2 rendering in all cities, cutaway, live edit and timeline');
  } finally {
    await Promise.all(children.map(async child => {
      if (!child.pid || child.exitCode !== null || child.signalCode) return;
      const exited = once(child, 'exit');
      child.kill();
      const timeout = setTimeout(() => child.kill('SIGKILL'), 5000);
      await exited;
      clearTimeout(timeout);
    }));
    fs.rmSync(top, { recursive:true, force:true, maxRetries:5 });
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
