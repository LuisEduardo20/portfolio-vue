// Líquidos simulados quadro a quadro: jatos, gotas, ondas e balanço nos recipientes.
// Escala: uma xícara de 9 cm tem 0,9 unidade. A gravidade fica um pouco abaixo da real para o olho acompanhar.
import * as T from 'three'
import { limita } from '/src/scenes/util.js'

const G = 70, PASSO = 1 / 240
const rnd = (a = 1) => (Math.random() * 2 - 1) * a

// onda na superfície: equação da onda em uma grade, com a parede do recipiente refletindo
export const onda = (R, amort = 2.6) => {
  const n = 56, h = new Float32Array(n * n), v = new Float32Array(n * n), dentro = new Uint8Array(n * n), px = new Uint16Array(n * n * 4), lista = []
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) if (Math.hypot(i - n / 2 + 0.5, j - n / 2 + 0.5) < n / 2 - 1.5) (dentro[j * n + i] = 1), lista.push(j * n + i)
  const tex = new T.DataTexture(px, n, n, T.RGBAFormat, T.HalfFloatType)
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  const dx = (2 * R) / n, c2 = (1.15 / dx) ** 2
  let energia = 0
  return {
    tex, R,
    maximo: () => Math.max(...px.filter((_, i) => i % 4 < 2).map((v) => Math.abs(T.DataUtils.fromHalfFloat(v)) * 1000)) / 1000,
    centro: new T.Vector3(),
    bate(x, z, f, raio = 0.055) {
      const a = (x / R / 2 + 0.5) * n, b = (z / R / 2 + 0.5) * n, r = raio / dx, k = Math.ceil(r * 2)
      for (let j = Math.floor(b) - k; j <= b + k; j++) for (let i = Math.floor(a) - k; i <= a + k; i++) {
        const q = j * n + i
        if (i > 0 && j > 0 && i < n && j < n && dentro[q]) v[q] -= f * Math.exp(-((i - a) ** 2 + (j - b) ** 2) / (r * r))
      }
      energia = 1
    },
    anda(dt) {
      if (energia < 1e-3) return
      for (const q of lista) {
        const o = h[q]
        let s = 0
        for (const w of [q - 1, q + 1, q - n, q + n]) s += dentro[w] ? h[w] - o : 0
        v[q] = (v[q] + c2 * s * dt) * (1 - amort * dt)
      }
      for (const q of lista) h[q] = limita(h[q] + v[q] * dt, -0.07, 0.07)
    },
    envia() {
      if (energia < 1e-3) return
      let m = 0
      for (const q of lista) {
        const f = (w) => (dentro[w] ? h[w] : h[q])
        px[q * 4] = T.DataUtils.toHalfFloat((f(q + 1) - f(q - 1)) / (2 * dx))
        px[q * 4 + 1] = T.DataUtils.toHalfFloat((f(q + n) - f(q - n)) / (2 * dx))
        m = Math.max(m, Math.abs(h[q]), Math.abs(v[q]) * 0.02)
      }
      energia = m < 1e-4 ? 0 : 1
      tex.needsUpdate = true
    },
    zera() {
      h.fill(0)
      v.fill(0)
      energia = 1
    },
  }
}
// a normal da superfície segue as ondas e o balanço do líquido
export const comOnda = (m, o, balanco) => {
  const antes = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    antes?.call(m, s, r)
    Object.assign(s.uniforms, { tOnda: { value: o.tex }, cOnda: { value: o.centro }, rOnda: { value: o.R }, bal: { value: balanco } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOnda;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvOnda=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOnda;uniform sampler2D tOnda;uniform vec3 cOnda;uniform float rOnda;uniform vec2 bal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec2 d=texture2D(tOnda,(vOnda.xz-cOnda.xz)/rOnda*.5+.5).xy+bal;vec3 nW=normalize(vec3(-d.x,1.,-d.y));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
 // a janela e o sol espelhados na superfície, quebrados pelas ondas
 vec3 e=normalize(vOnda-cameraPosition),q=reflect(e,nW);if(q.z<-.01){vec2 j=(vOnda+q*((-3.4-vOnda.z)/q.z)).xy;
 float w=smoothstep(-2.6,-2.45,j.x)*smoothstep(1.26,1.1,j.x)*smoothstep(.3,.45,j.y)*smoothstep(5.9,5.7,j.y)*smoothstep(.04,.09,abs(j.x+.67)),f=min(.3,.03+.97*pow(1.-max(0.,-dot(e,nW)),5.));
 totalEmissiveRadiance+=w*f*(mix(vec3(1.5,.55,.18),vec3(.5,.3,.4),smoothstep(2.,5.5,j.y))*.27+vec3(16.,7.,2.2)*.5*exp(-length(j-vec2(-.15,2.3))*2.6));}}`)
  }
  return m
}

// o líquido demora a acompanhar o recipiente: pêndulo amortecido movido pela aceleração
export const balanco = (R) => {
  const w2 = (G * 1.84) / R, incl = new T.Vector2(), vel = new T.Vector2(), ant = new T.Vector3(), vAnt = new T.Vector3(), v = new T.Vector3()
  return {
    incl,
    anda(p, dt) {
      v.subVectors(p, ant).divideScalar(dt)
      const ax = limita((v.x - vAnt.x) / dt / G, -0.5, 0.5), az = limita((v.z - vAnt.z) / dt / G, -0.5, 0.5), n = Math.max(1, Math.ceil(dt / PASSO)), h = dt / n
      for (let i = 0; i < n; i++) {
        vel.x += (-w2 * (incl.x + ax * 1.5) - 3.4 * vel.x) * h
        vel.y += (-w2 * (incl.y + az * 1.5) - 3.4 * vel.y) * h
        incl.x = limita(incl.x + vel.x * h, -0.3, 0.3)
        incl.y = limita(incl.y + vel.y * h, -0.3, 0.3)
      }
      ant.copy(p)
      vAnt.copy(v)
    },
    zera(p) {
      incl.set(0, 0)
      vel.set(0, 0)
      vAnt.set(0, 0, 0)
      ant.copy(p)
    },
  }
}

export const liquidos = (c) => {
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), D = new T.Vector3(), Y = new T.Vector3(0, 1, 0)
  // ---------- gotas soltas ----------
  const gotas = (material, n) => {
    const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 3), material, n), a = Array.from({ length: n }, () => ({ viva: 0 }))
    m.frustumCulled = false
    m.castShadow = false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    c.add(m)
    let prox = 0
    return {
      m,
      nasce(p, v, r) {
        const g = a[(prox = (prox + 1) % n)]
        Object.assign(g, { viva: 1, x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, r, pouso: 0 })
      },
      zera() {
        a.forEach((g) => (g.viva = 0))
      },
      anda(dt, copos) {
        for (const g of a) {
          if (!g.viva) continue
          if (g.pouso) {
            g.pouso += dt
            if (g.pouso > 5) g.viva = 0
            continue
          }
          // gravidade e arrasto do ar, maior nas gotas pequenas
          const ar = 1 - (dt * 0.012) / g.r
          g.vy -= G * dt
          g.vx *= ar
          g.vz *= ar
          g.x += g.vx * dt
          g.y += g.vy * dt
          g.z += g.vz * dt
          for (const k of copos) {
            const dx = g.x - k.x, dz = g.z - k.z, d = Math.hypot(dx, dz)
            if (g.y > k.borda || g.y < k.fundo || d > k.raio * 1.25) continue
            if (d < k.raio && g.y <= k.y) {
              if (g.vy < 0) {
                k.onda?.bate(dx, dz, Math.min(3.2, (g.r / 0.03) ** 2 * -g.vy * 0.16), Math.max(0.045, g.r * 1.6))
                g.viva = 0
                if (k.pinga && g.r > 0.018) k.pinga()
              }
              break
            }
            // parede: perde quase toda a energia e escorre
            if (d >= k.raio && d < k.raio * 1.12 && g.y > k.y) {
              const s = (g.vx * dx + g.vz * dz) / d
              if (s > 0) {
                g.vx -= (1.25 * s * dx) / d
                g.vz -= (1.25 * s * dz) / d
                g.x = k.x + (dx / d) * k.raio * 0.98
                g.z = k.z + (dz / d) * k.raio * 0.98
              }
            }
          }
          if (g.viva && g.y < g.r * 0.4) {
            g.y = 0.004
            g.pouso = dt
          }
        }
      },
      envia() {
        a.forEach((g, i) => {
          if (!g.viva) M.makeScale(0, 0, 0)
          else if (g.pouso) {
            const e = g.r * (1.5 - Math.exp(-g.pouso * 40) * 0.5) * Math.min(1, (5 - g.pouso) * 0.7)
            M.compose(P.set(g.x, g.y, g.z), Q.identity(), S.set(e, e * 0.35, e))
          } else {
            // estica no sentido do movimento, sem mudar o volume
            const v = Math.hypot(g.vx, g.vy, g.vz), k = 1 + Math.min(1.1, v * 0.055)
            Q.setFromUnitVectors(Y, D.set(g.vx, g.vy, g.vz).divideScalar(v || 1))
            M.compose(P.set(g.x, g.y, g.z), Q, S.set(g.r / Math.sqrt(k), g.r * k, g.r / Math.sqrt(k)))
          }
          m.setMatrixAt(i, M)
        })
        m.instanceMatrix.needsUpdate = true
      },
    }
  }
  // ---------- jato: cada anel é uma porção de líquido em queda livre ----------
  const jato = (material, r0, v0, solta, respingo) => {
    const N = 84, L = 12, g = new T.BufferGeometry(), pos = new Float32Array(N * L * 3), nor = new Float32Array(N * L * 3), idx = []
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < L; j++) {
      const a = i * L + j, b = i * L + ((j + 1) % L)
      idx.push(a, a + L, b, b, a + L, b + L)
    }
    g.setIndex(idx).setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('normal', new T.BufferAttribute(nor, 3))
    const m = new T.Mesh(g, material), nos = []
    m.frustumCulled = false
    c.add(m)
    let fase = 0
    const e1 = new T.Vector3(), e2 = new T.Vector3(), tg = new T.Vector3()
    return {
      m,
      zera: () => (nos.length = 0),
      // boca: de onde sai · dir: sentido da saída · alvo: recipiente que recebe
      anda(dt, forca, boca, dir, vBoca, alvo) {
        fase += dt
        if (forca > 0.02) {
          const v = v0 * (0.55 + 0.45 * forca)
          nos.unshift({ x: boca.x, y: boca.y, z: boca.z, vx: dir.x * v + vBoca.x + rnd(0.018), vy: dir.y * v + vBoca.y, vz: dir.z * v + vBoca.z + rnd(0.018), v, r: r0 * Math.sqrt(forca), i: 0, f: 0.5 + 0.5 * Math.sin(fase * 97) * Math.sin(fase * 61 + 2) })
        } else if (nos.length) nos[0].fim = true
        for (const n of nos) {
          n.i += dt
          n.vy -= G * dt
          n.x += n.vx * dt
          n.y += n.vy * dt
          n.z += n.vz * dt
        }
        while (nos.length > N - 1 || (nos.length && (nos.at(-1).y < alvo.y || nos.at(-1).y < 0))) {
          const n = nos.pop(), dx = n.x - alvo.x, dz = n.z - alvo.z, v = -n.vy
          if (n.y > alvo.y + 0.1 && n.y > 0.05) continue
          if (Math.hypot(dx, dz) < alvo.raio) {
            alvo.onda?.bate(dx + rnd(0.03), dz + rnd(0.03), v * 0.16 * (0.6 + 0.8 * Math.random()), 0.075)
            // coroa: parte da energia da queda volta em gotas pequenas
            if (Math.random() < respingo * limita((v - 5) / 9)) {
              const a = Math.random() * 6.283, s = v * (0.05 + 0.12 * Math.random())
              solta.nasce(P.set(n.x + Math.cos(a) * 0.05, alvo.y + 0.02, n.z + Math.sin(a) * 0.05), D.set(Math.cos(a) * s, v * (0.22 + 0.36 * Math.random()), Math.sin(a) * s), 0.007 + 0.013 * Math.random() ** 2)
            }
          }
        }
      },
      envia() {
        const n = nos.length
        m.visible = n > 1
        g.setDrawRange(0, Math.max(0, n - 1) * L * 6)
        for (let i = 0; i < n; i++) {
          const a = nos[i], b = nos[Math.min(n - 1, i + 1)], z = nos[Math.max(0, i - 1)], v = Math.hypot(a.vx, a.vy, a.vz)
          tg.set(b.x - z.x, b.y - z.y, b.z - z.z).normalize()
          e1.set(0, 0, 1).cross(tg).normalize()
          e2.crossVectors(tg, e1)
          // quanto mais rápido, mais fino; a tensão superficial faz a ondulação crescer na queda
          const cresce = Math.min(0.42, a.i * a.i * 13), ponta = Math.min(1, (n - 1 - i) / 3 + (a.y < 0.02 ? 1 : 0.55)) * (nos[0].fim ? Math.min(1, i / 4) : 1)
          const r = a.r * Math.sqrt(a.v / Math.max(a.v, v)) * (1 - cresce + 2 * cresce * a.f) * ponta
          for (let j = 0; j < L; j++) {
            const t = (j / L) * 6.28318, cs = Math.cos(t), s = Math.sin(t), k = (i * L + j) * 3
            for (const [q, w] of [[0, 'x'], [1, 'y'], [2, 'z']]) {
              nor[k + q] = e1[w] * cs + e2[w] * s
              pos[k + q] = a[w] + nor[k + q] * r
            }
          }
        }
        g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
      },
    }
  }
  return { gotas, jato, PASSO }
}
