// Seção de experiências: toca-discos 3D em que cada empresa é uma faixa do disco.
import * as T from 'three'
import { criaAbertura } from './abertura.js'
import { registra, trecho } from './autoplay.js'
import { limita as clamp, menosMovimento as calm, mistura as mix, suave as ease, teste } from './util.js'

// passos: seções que rolam ao lado do palco (abertura, uma por empresa, fim) · meses: tempo em cada empresa
export function montaVinil({ stage, canvas, hint, moldura, passos: steps, meses, aoMudar, aoSegurar }) {
  const V = (x, y, z) => new T.Vector3(x, y, z),
    { PI, min, max, sin, cos, acos, atan2, hypot, abs } = Math
  const fecha = new AbortController(),
    { signal } = fecha
  const go = (i) => steps[i].scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' })
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  gl.setPixelRatio(min(devicePixelRatio, 2))
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.1, 60)
  scene.add(new T.HemisphereLight('#dfeaff', '#1b2c44', 1.5))
  const sun = new T.DirectionalLight('#fff4e2', 2.6)
  sun.position.set(-3.5, 7, 3.5)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 })
  scene.add(sun)
  const mat = (color, roughness = 0.6, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness })
  const mesh = (g, m, p, parent) => {
    const o = new T.Mesh(g, m)
    o.position.copy(p)
    o.castShadow = o.receiveShadow = true
    parent.add(o)
    return o
  }

  // ---------- Toca-discos ----------
  const deck = new T.Group()
  scene.add(deck)
  const slab = (w, d, h, r) => {
    const s = new T.Shape(),
      x = w / 2,
      y = d / 2
    s.moveTo(-x + r, -y)
    s.lineTo(x - r, -y)
    s.absarc(x - r, -y + r, r, -PI / 2, 0)
    s.lineTo(x, y - r)
    s.absarc(x - r, y - r, r, 0, PI / 2)
    s.lineTo(-x + r, y)
    s.absarc(-x + r, y - r, r, PI / 2, PI)
    s.lineTo(-x, -y + r)
    s.absarc(-x + r, -y + r, r, PI, PI * 1.5)
    const g = new T.ExtrudeGeometry(s, {
      depth: h - 0.1,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 4,
      curveSegments: 16,
    })
    g.rotateX(-PI / 2)
    g.translate(0, -h / 2 + 0.05, 0)
    return g
  }
  const navy = mat('#13233a', 0.5),
    mist = mat('#E6EAED', 0.45),
    steel = mat('#cdd6df', 0.28, 0.75),
    mint = mat('#2AC38B', 0.55),
    blue = mat('#4C8DF2', 0.45)
  mesh(slab(4.5, 3.6, 0.46, 0.28), mint, V(0, 0, 0), deck)
  mesh(slab(4.5, 3.6, 0.12, 0.28), mat('#1F9E70', 0.7), V(0, -0.27, 0), deck)
  for (const x of [-1.8, 1.8])
    for (const z of [-1.35, 1.35]) mesh(new T.CylinderGeometry(0.2, 0.16, 0.2, 24), navy, V(x, -0.42, z), deck)
  const C = V(-0.45, 0.36, 0)
  mesh(slab(4.3, 3.3, 3, 0.12), navy, V(0, -2.02, 0), deck)
  mesh(slab(4.7, 3.7, 0.16, 0.14), mist, V(0, -0.6, 0), deck)
  for (const x of [-1.05, 1.05]) {
    mesh(slab(1.95, 0.06, 2.3, 0.02), mat('#1d3350', 0.6), V(x, -2.05, 1.66), deck)
    mesh(new T.CylinderGeometry(0.05, 0.05, 0.5, 16), steel, V(x * 0.22, -1.9, 1.78), deck)
  }
  mesh(slab(4, 3, 0.3, 0.1), mat('#0b1523', 0.8), V(0, -3.65, 0), deck)
  mesh(new T.CylinderGeometry(1.6, 1.6, 0.09, 96), steel, V(C.x, 0.275, C.z), deck)
  mesh(new T.CylinderGeometry(1.54, 1.54, 0.02, 96), navy, V(C.x, 0.325, C.z), deck)
  mesh(new T.CylinderGeometry(0.028, 0.028, 0.2, 16), steel, V(C.x, 0.42, C.z), deck)
  mesh(new T.CylinderGeometry(0.2, 0.22, 0.12, 32), mist, V(1.78, 0.28, 1.3), deck)
  mesh(new T.BoxGeometry(0.03, 0.02, 0.14), navy, V(1.78, 0.345, 1.23), deck)
  const led = mesh(
    new T.SphereGeometry(0.04, 16, 12),
    new T.MeshStandardMaterial({ color: '#4C8DF2', emissive: '#4C8DF2' }),
    V(1.35, 0.24, 1.45),
    deck
  )

  // Braço: o ângulo sai da distância da agulha ao centro do disco
  const P = V(1.62, 0.62, -1.05),
    L = 2.2,
    D = hypot(P.x - C.x, P.z - C.z),
    toC = atan2(C.x - P.x, C.z - P.z)
  mesh(new T.CylinderGeometry(0.27, 0.3, 0.12, 40), mist, V(P.x, 0.28, P.z), deck)
  mesh(new T.CylinderGeometry(0.1, 0.1, 0.32, 24), steel, V(P.x, 0.46, P.z), deck)
  const arm = new T.Group()
  arm.position.copy(P)
  deck.add(arm)
  mesh(new T.SphereGeometry(0.13, 24, 16), steel, V(0, 0, 0), arm)
  const tube = new T.CatmullRomCurve3([
    V(0, 0, 0),
    V(0.0, 0.01, 0.7),
    V(0.07, 0.01, 1.35),
    V(0.04, -0.03, 1.85),
    V(0, -0.1, L - 0.05),
  ])
  mesh(new T.TubeGeometry(tube, 48, 0.034, 14), mist, V(0, 0, 0), arm)
  mesh(new T.CylinderGeometry(0.034, 0.034, 0.45, 14).rotateX(PI / 2), mist, V(0, 0, -0.2), arm)
  mesh(new T.CylinderGeometry(0.13, 0.13, 0.24, 28).rotateX(PI / 2), navy, V(0, 0, -0.42), arm)
  const head = mesh(new T.BoxGeometry(0.15, 0.09, 0.3), blue, V(0, -0.12, L - 0.04), arm)
  head.rotation.x = 0.12
  mesh(new T.ConeGeometry(0.02, 0.09, 10).rotateX(PI), steel, V(0, -0.19, L), arm)
  const armTo = (r) => toC + acos(clamp((D * D + L * L - r * r) / (2 * D * L), -1, 1))

  // ---------- Vinil ----------
  // Largura de cada faixa proporcional aos meses em cada empresa
  const R0 = 1.42,
    R1 = 0.64,
    GAP = 0.03,
    U = (R0 - R1 - GAP * (meses.length - 1)) / meses.reduce((a, b) => a + b, 0)
  let r = R0
  const bands = meses.map((m) => {
    const b = [r, r - m * U]
    r = b[1] - GAP
    return b
  })
  const uni = {
    on: { value: -1 },
    mixOn: { value: 0 },
    needle: { value: 9 },
    B: { value: bands.map((b) => new T.Vector2(...b)) },
    L1: { value: V(-0.5, 0.75, 0.45).normalize() },
    L2: { value: V(0.75, 0.5, -0.5).normalize() },
  }
  const N = meses.length
  const vinyl = (side) =>
    new T.ShaderMaterial({
      uniforms: { ...uni, face: { value: side } },
      vertexShader: `varying vec3 l,w,n;varying vec3 c;void main(){l=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform float on,mixOn,needle,face;uniform vec2 B[${N}];uniform vec3 L1,L2;varying vec3 l,w,n,c;
float an(vec3 t,vec3 h,float k){float d=dot(t,h);return pow(max(0.,1.-d*d),k);}
void main(){float r=length(l.xz),a=atan(l.z,l.x);vec3 N=normalize(n),E=normalize(cameraPosition-w),rad=normalize(w-c),t=normalize(cross(N,rad));
float groove=0.,act=0.;for(int i=0;i<${N};i++){float e=.004,g=smoothstep(B[i].y-e,B[i].y+e,r)*(1.-smoothstep(B[i].x-e,B[i].x+e,r));groove+=g;if(abs(float(i)-on)<.5)act=g*(1.-face);}
float f=r*230.,k=clamp(1.-fwidth(f)*1.1,0.,1.),line=.5+.5*sin(f*6.2831/2.)*k;
float wob=.82+.18*sin(a*3.+r*9.)*sin(a*7.-r*4.);
float s=an(t,normalize(L1+E),90.)*.85+an(t,normalize(L1+E),14.)*.13,s2=an(t,normalize(L2+E),70.)*.5;
vec3 col=vec3(.018,.024,.036)+(vec3(.95,.97,1.)*s+vec3(.30,.55,.95)*s2)*wob*mix(.3,.45+.55*line,groove);
float played=act*smoothstep(needle-.004,needle+.004,r);
col+=mixOn*(act*vec3(.02,.17,.11)+played*vec3(.05,.42,.27))*(.6+.4*line);
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`,
    })
  const label = (bg, a, b) => {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const x = c.getContext('2d')
    const paint = () => {
      x.fillStyle = bg
      x.fillRect(0, 0, 512, 512)
      x.strokeStyle = '#0E1B2B'
      x.lineWidth = 7
      for (const q of [238, 150]) {
        x.beginPath()
        x.arc(256, 256, q, 0, 7)
        x.stroke()
      }
      x.fillStyle = '#0E1B2B'
      x.textAlign = 'center'
      x.font = "800 84px 'Bricolage Grotesque',sans-serif"
      x.fillText(a, 256, 190)
      x.font = "700 40px 'DM Sans',sans-serif"
      x.fillText(b, 256, 372)
      tx.needsUpdate = true
    }
    const tx = new T.CanvasTexture(c)
    tx.colorSpace = T.SRGBColorSpace
    tx.anisotropy = 8
    paint()
    document.fonts?.load("800 84px 'Bricolage Grotesque'").then(
      () => {
        paint()
        wake()
      },
      () => {}
    )
    return new T.MeshStandardMaterial({ map: tx, roughness: 0.7 })
  }
  const disc = new T.Group(),
    spin = new T.Group()
  disc.add(spin)
  scene.add(disc)
  const RD = 1.5
  mesh(new T.CylinderGeometry(RD, RD, 0.035, 128, 1, true), mat('#0a0f17', 0.35), V(0, 0, 0), spin)
  const face = new T.CircleGeometry(RD, 128).rotateX(-PI / 2),
    lab = new T.CircleGeometry(0.5, 64).rotateX(-PI / 2)
  mesh(face, vinyl(0), V(0, 0.0175, 0), spin)
  mesh(lab, label('#4C8DF2', 'LADO A', 'luis.eduardo'), V(0, 0.021, 0), spin).castShadow = false
  const under = new T.Group()
  under.rotation.x = PI
  spin.add(under)
  mesh(face, vinyl(1), V(0, 0.0175, 0), under)
  mesh(lab, label('#2AC38B', 'LADO B', 'singles'), V(0, 0.021, 0), under).castShadow = false
  for (const g of [spin, under])
    mesh(new T.CircleGeometry(0.03, 20).rotateX(-PI / 2), mat('#0E1B2B'), V(0, 0.024, 0), g).castShadow = false

  const abre = criaAbertura({ scene, disc, cam, C, wake: () => wake(), frameEl: moldura }),
    { cA, lA, clip } = abre
  // ---------- Notas musicais ----------
  const note = (ch, col) => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const x = c.getContext('2d')
    x.fillStyle = col
    x.font = '700 104px system-ui,sans-serif'
    x.textAlign = 'center'
    x.fillText(ch, 64, 100)
    return new T.CanvasTexture(c)
  }
  const notes = [
    ['♪', '#2AC38B'],
    ['♫', '#4C8DF2'],
    ['♪', '#E6EAED'],
    ['♫', '#2AC38B'],
    ['♪', '#4C8DF2'],
  ].map(([c, k], i) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: note(c, k), transparent: true, depthWrite: false }))
    scene.add(s)
    s.userData.o = i / 5
    return s
  })

  // ---------- Rolagem ----------
  let fim = false,
    auto = null,
    goal = -1,
    p = -1,
    vel = 0,
    ang = 0,
    mx = 0,
    my = 0,
    lx = 0,
    ly = 0,
    held = null,
    seen = true,
    narrow = false,
    raf = 0,
    last = 0
  const read = () => {
    narrow = innerWidth <= 860
    const s = stage.getBoundingClientRect(),
      y = narrow ? (max(s.bottom, 0) + innerHeight) / 2 : innerHeight / 2
    const m = steps.map((e) => {
      const b = (e.querySelector('[data-cartao]') || e).getBoundingClientRect()
      return b.top + b.height / 2
    })
    const I = steps[0].getBoundingClientRect(),
      half = narrow ? s.height : 0,
      run = I.height - (innerHeight - half),
      done = clamp((half - I.top) / run)
    m[0] = y + (1 - done) * run
    if (done >= 1) m[0] = I.bottom - (innerHeight - half) / 2
    const antes = goal
    goal = m.length - 1
    if (done < 1) goal = done - 1
    else
      for (let i = 1; i < m.length; i++)
        if (y < m[i]) {
          goal = i - 1 + (y - m[i - 1]) / (m[i] - m[i - 1])
          break
        }

    // link ou salto do teclado: a cena vai direto, sem passar por tudo no caminho
    if (abs(goal - antes) > 1.2) {
      p = goal
      vel = 0
    }
    const n = Math.round(goal)
    steps.forEach((e, i) => e.toggleAttribute('data-ativo', i === n))
    hint.style.opacity = goal > 0.9 && goal < 1.5 ? 1 : 0
    wake()
  }
  const size = () => {
    const w = stage.clientWidth,
      h = stage.clientHeight
    gl.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    read()
  }

  const E = new T.Euler(),
    look = V(0, 0, 0)
  function pose(t) {
    // -1 a 0: cena de abertura · 1 a 4: tocando · 5: disco vira para o lado B
    const up = ease(p, N + 0.35, N + 1),
      play = ease(p, 0.86, 1) * (1 - ease(p, N + 0.3, N + 0.5)),
      bob = calm.matches ? 0 : sin(t * 1.1) * 0.035
    deck.position.y = -up * 1.1
    disc.scale.setScalar(1)
    disc.position.copy(C)
    disc.quaternion.identity()
    if (up > 0) {
      disc.position.lerp(V(0, 1.75 + bob, 0.3), up)
      disc.quaternion.setFromEuler(E.set((-PI / 2) * up, 0, 0.16 * up))
    }
    abre.opening(clamp(p + 1), max(p, 0), t, auto?.tocando, lx, ly)
    // agulha percorre a faixa enquanto o cartão passa pela tela
    const i = clamp(Math.round(p), 1, N) - 1,
      q = clamp(p - (i + 1) + 0.5),
      R = mix(bands[i][0], bands[i][1], i === 0 ? clamp((p - 0.86) / 0.64) : q)
    const reach = ease(p, 0.72, 0.9) * (1 - ease(p, N + 0.32, N + 0.55))
    const nr = R
    uni.on.value = i
    uni.needle.value = nr
    uni.mixOn.value = play
    arm.rotation.y = mix(armTo(2.12), armTo(nr), reach)
    arm.rotation.x = -0.09 * (1 - play) + 0.012
    led.material.emissiveIntensity = play * 2.5 + 0.1
    const front = up,
      near = ease(p, 0.04, 0.92)
    const fit = max(1, 1.12 / cam.aspect)
    const from = V(
      mix(1.1, 0, front) + lx * 0.7,
      mix(6.2, 2.1, front) - ly * 0.5,
      mix(6.6, 10.2, front)
    ).multiplyScalar(1)
    look.set(mix(0.02, 0.38 * (1 - up), front), mix(-0.1, mix(1.6, 1.45, up), front), mix(0.05, 0, front))
    cam.position.copy(from).sub(look).multiplyScalar(fit).add(look)
    if (near < 1) {
      cam.position.lerpVectors(cA, cam.position, near)
      look.lerpVectors(lA, look, near)
    }
    cam.lookAt(look)
    {
      const f = near < 1 ? mix(abre.lente, 32, near) : 32
      if (abs(cam.fov - f) > 0.001) {
        cam.fov = f
        cam.updateProjectionMatrix()
      }
    }
    for (const s of notes) {
      const u = calm.matches ? s.userData.o : (t * 0.22 + s.userData.o) % 1,
        g = s.userData.o * 9
      s.position.set(C.x + cos(g) * 0.9 + sin(u * 5 + g) * 0.12, 0.7 + u * 1.7, sin(g) * 0.7 - 0.3)
      s.material.opacity = play * sin(u * PI) * 0.95
      s.scale.setScalar(0.3)
    }
    return play
  }
  function frame(ms) {
    raf = 0
    const dt = min(0.05, (ms - last) / 1000 || 0.016)
    last = ms
    const f = calm.matches ? 1 : 1 - Math.exp(-dt * 6)
    p += (goal - p) * f
    if (abs(goal - p) < 0.0005) p = goal
    lx += (mx - lx) * f * 0.6
    ly += (my - ly) * f * 0.6
    const play = pose(ms / 1000)
    const ride = 1 - ease(p, -0.83, -0.73)
    abre.gira(dt * ride * 3.2)
    if (!held) {
      vel *= Math.exp(-dt * 2.2)
      ang += ((calm.matches ? 0 : -(0.35 + play * 2.4)) + vel) * dt
    }
    spin.rotation.y = ang
    gl.render(scene, cam)
    if (!calm.matches || p !== goal || abs(vel) > 0.01 || held) wake()
  }
  function wake() {
    if (!raf && seen && !fim && !document.hidden && !teste.manual) raf = requestAnimationFrame(frame)
  }

  // ---------- Mouse e toque ----------
  const ray = new T.Raycaster(),
    hit = (e) => {
      const b = canvas.getBoundingClientRect()
      ray.setFromCamera(
        new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
        cam
      )
      return ray.intersectObject(spin, true)[0]
    }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      const h = hit(e)
      if (!h) return
      held = {
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        go: 0,
        r: spin.worldToLocal(h.point.clone()).setY(0).length(),
      }
      canvas.setPointerCapture(e.pointerId)
      canvas.classList.add('held')
    },
    { signal }
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!held) return
      const d = (e.clientX - held.x) * 0.012,
        dt = max(0.008, (e.timeStamp - held.t) / 1000)
      held.go += abs(e.clientX - held.x) + abs(e.clientY - held.y)
      ang += d
      vel = clamp(d / dt, -14, 14)
      Object.assign(held, { x: e.clientX, y: e.clientY, t: e.timeStamp })
      wake()
    },
    { signal }
  )
  const drop = (e) => {
    if (!held) return
    if (e.type === 'pointerup' && held.go < 5 && p > 0.8 && p < N + 0.4) {
      const i = bands.findIndex((b) => held.r <= b[0] + GAP / 2 && held.r >= b[1] - GAP / 2)
      if (i >= 0) go(i + 1)
    }
    held = null
    canvas.classList.remove('held')
    wake()
  }
  canvas.addEventListener('pointerup', drop, { signal })
  canvas.addEventListener('pointercancel', drop, { signal })
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse' && !calm.matches) {
        mx = (e.clientX / innerWidth) * 2 - 1
        my = (e.clientY / innerHeight) * 2 - 1
      }
    },
    { passive: true, signal }
  )
  addEventListener('scroll', read, { passive: true, signal })
  document.addEventListener('visibilitychange', wake, { signal })
  calm.addEventListener('change', wake, { signal })
  const visto = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting
    if (!seen) clip?.para()
    wake()
  })
  visto.observe(stage)
  const sizer = new ResizeObserver(size)
  sizer.observe(stage)
  size()
  // ---------- Reprodução automática ----------
  // roteiro da chegada: [segundo, momento da cena]; o último trecho leva até a primeira experiência
  let carregou = false,
    limite = Infinity
  abre.pronto.then(() => {
    carregou = true
    limite = performance.now() + 4000
  })
  const roteiro = () => {
    const I = steps[0].getBoundingClientRect(),
      half = narrow ? stage.offsetHeight : 0,
      run = I.height - (innerHeight - half),
      y0 = I.top + scrollY - half
    const b = steps[1].querySelector('[data-cartao]').getBoundingClientRect(),
      end = b.top + scrollY + b.height / 2 - (narrow ? (stage.offsetHeight + innerHeight) / 2 : innerHeight / 2)
    const Y = (q) => y0 + q * run,
      ini = [
        [0, 0],
        [3.4, 0.26],
      ]
    let m, t
    if (clip?.pronta) {
      t = 4 + clip.tela
      m = [...ini.map(([a, q]) => [a, Y(q)]), ...trecho(4, Y(clip.inicio), t, Y(clip.fim))]
    } else {
      t = 9
      m = [...ini, [4, 0.29], [6.8, 0.46], [9, 0.57]].map(([a, q]) => [a, Y(q)])
    }
    // sem um clipe que vá até o fim, ele caminha e coloca o disco no prato
    if (!(clip?.pronta && clip.fim >= 1)) {
      m.push(
        ...[
          [0.6, 0.61],
          [3.4, 0.81],
          [4.8, 0.92],
          [5.8, 1],
        ].map(([a, q]) => [t + a, Y(q)])
      )
      t += 5.8
    }
    return [...m, [t + 2.2, end]]
  }
  auto = registra({
    roteiro,
    aoMudar,
    aoSegurar,
    quando: () => {
      const v = steps[0].getBoundingClientRect().top - (narrow ? stage.offsetHeight : 0)
      return (
        carregou &&
        v <= innerHeight * 0.35 &&
        v > -innerHeight * 0.5 &&
        (!clip || clip.pronta || clip.falhou || performance.now() > limite)
      )
    },
    aoPular: () => {
      scrollTo({ top: roteiro().at(-1)[1], behavior: 'instant' })
      read()
      p = goal
      wake()
      stage.animate([{ opacity: 0 }, { opacity: 1 }], 350)
    },
  })

  teste.vinil = (t = 1) => {
    read()
    p = goal
    ang = -t
    pose(t)
    spin.rotation.y = ang
    gl.render(scene, cam)
    return p
  }
  return {
    alterna: auto.alterna,
    pula: auto.pula,
    deNovo() {
      scrollTo({ top: roteiro()[0][1], behavior: 'instant' })
      read()
      p = goal
      setTimeout(() => fim || auto.toca(), 250)
    },
    destroi() {
      fim = true
      cancelAnimationFrame(raf)
      fecha.abort()
      visto.disconnect()
      sizer.disconnect()
      auto.destroi()
      abre.destroi()
      scene.traverse((o) => {
        o.geometry?.dispose()
        for (const m of [o.material].flat())
          if (m) {
            m.map?.dispose()
            m.dispose()
          }
      })
      gl.dispose()
    },
  }
}
