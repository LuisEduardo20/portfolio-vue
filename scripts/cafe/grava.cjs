// Grava quadros da cena: node grava.cjs <pc|cel> <pasta> <início> <fim> [quadros por segundo] [tamanho]
const { chromium } = require('playwright'), fs = require('fs')
;(async () => {
  const [q, pasta, a, z, fps = 30, tam = ''] = process.argv.slice(2), lista = a.includes(',') ? a.split(',').map(Number) : null
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage()
  p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://127.0.0.1:5190/scripts/cafe/index.html?${q}${tam && '&t=' + tam}`)
  await p.waitForFunction(() => window.pronto, null, { timeout: 180000 })
  fs.mkdirSync(pasta, { recursive: true })
  const grava = async (n, t) => {
    const u = await p.evaluate((t) => quadro(t), t)
    fs.writeFileSync(`${pasta}/${String(n).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'))
  }
  if (lista) for (const t of lista) { const i = Date.now(); await p.evaluate((t) => { for (let i = 45; i > 0; i--) quadro(Math.max(0, t - i / 30), true) }, t); await grava(Math.round(t * fps), t); console.log(t, Date.now() - i, JSON.stringify(await p.evaluate(() => vidros))) }
  else {
    const n0 = Math.round(a * fps), n1 = Math.round(z * fps)
    // aquece a física antes do primeiro quadro
    await p.evaluate(([n, f]) => { for (let i = Math.max(0, n - 3 * f); i < n; i++) quadro(i / f, true) }, [n0, +fps])
    for (let n = n0; n < n1; n++) if (!fs.existsSync(`${pasta}/${String(n).padStart(4, '0')}.jpg`)) await grava(n, n / fps); else await p.evaluate((t) => quadro(t, true), n / fps)
  }
  await b.close()
})()
