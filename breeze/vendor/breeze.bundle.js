/*! Breeze bundle — BreezeCSS 2.4.0 + BreezeGlass 1.0.0 + BreezeDividers 1.2.0 + BreezeProgress 1.0.0 + BreezeScrollbar 1.0.0 + BreezePreloader 1.6.0 + BreezeBackgrounds 1.5.0 (ficheiro único) */
/*!
 * BreezeGlass v1.0.0 — plugin "glass" para o BreezeCSS (>= 2.2)
 *
 * Camada 1 (todos os browsers): utilitários CSS ao vivo — backdrop-filter, tint,
 *   brilho especular e rebordo em box-shadow. Sem snapshot, sem WebGL.
 * Camada 2 (só Chromium, opcional): refracção real via SVG feDisplacementMap
 *   aplicada ao backdrop. Nos outros browsers degrada para a camada 1.
 *
 * Uso (recomendado — antes do BreezeCSS):
 *   <script src="breeze--glass.js"></script>
 *   <script>window.BreezeConfig = { plugins: [BreezeGlass] }</script>
 *   <script src="breeze.min.js"></script>
 *
 * Uso (depois do BreezeCSS já inicializado):
 *   BreezeCSS.use(BreezeGlass)
 *
 * Opções:  BreezeGlass.criar({ refracao: 'auto' | true | false,
 *            intensidade: 16, bisel: 0.3, resolucaoMax: 200 })
 *
 * Classes:
 *   glass                       base (obrigatória)
 *   glass-sm|md|lg|xl           desfoque (8 / 16 / 28 / 40 px)
 *   glass-light | glass-dark    tom
 *   glass-pill | glass-circle   forma
 *   glass-refract               refracção (Chromium) — glass-refract[24] = 24px
 *   glass-blur[20px]  glass-saturate[2]  glass-brightness[1.1]
 *   glass-tint[0.3]   glass-shadow[0.4]  glass-rgb[12_16_24]  glass-bezel[0.4]
 *   Variantes do Breeze funcionam: hover:glass-dark, md:glass-lg, etc.
 */
(function (global) {
  'use strict'

  const VERSAO = '1.0.0'
  const PADROES = { refracao: 'auto', intensidade: 16, bisel: 0.3, resolucaoMax: 200 }

  // ---------------------------------------------------------------- classes
  // Nota: o Breeze separa as declarações por ";" — não usar ";" dentro de valores.
  const FILTRO =
    'var(--glass-refract-url,) blur(var(--glass-blur, 16px)) ' +
    'saturate(var(--glass-saturate, 1.8)) brightness(var(--glass-brightness, 1.06))'

  const CLASSES = {
    glass: [
      '--glass-t: var(--glass-tint, var(--glass-tone-tint, 0.14))',
      'background-color: rgb(var(--glass-rgb, 255 255 255) / var(--glass-t))',
      'background-image: linear-gradient(135deg, rgb(255 255 255 / calc(var(--glass-t) * 1.8)) 0%, rgb(255 255 255 / 0) 42%, rgb(255 255 255 / 0) 58%, rgb(255 255 255 / calc(var(--glass-t) * 0.8)) 100%)',
      '-webkit-backdrop-filter: ' + FILTRO,
      'backdrop-filter: ' + FILTRO,
      'box-shadow: inset 0 1px 0 0 rgb(255 255 255 / 0.55), inset 0 -1px 0 0 rgb(255 255 255 / 0.1), inset 0 0 0 1px rgb(255 255 255 / 0.16), inset 0 0 22px 0 rgb(255 255 255 / 0.07), 0 12px 32px -10px rgb(0 0 0 / var(--glass-shadow, 0.3))',
      'transition-property: background-color, box-shadow, transform',
      'transition-duration: 250ms',
      'transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1)'
    ].join('; '),
    'glass-sm': '--glass-blur: 8px',
    'glass-md': '--glass-blur: 16px',
    'glass-lg': '--glass-blur: 28px; --glass-saturate: 2',
    'glass-xl': '--glass-blur: 40px; --glass-saturate: 2.2',
    'glass-light': '--glass-rgb: 255 255 255',
    'glass-dark': '--glass-rgb: 12 16 24; --glass-tone-tint: 0.3',
    'glass-pill': 'border-radius: 9999px',
    'glass-circle': 'border-radius: 9999px; aspect-ratio: 1 / 1',
    'glass-refract': '--glass-refract-px: 16'
  }

  // Valores arbitrários: glass-blur[20px] → --glass-blur: 20px
  const MAPEAMENTOS = {
    'glass-blur': '--glass-blur',
    'glass-saturate': '--glass-saturate',
    'glass-brightness': '--glass-brightness',
    'glass-tint': '--glass-tint',
    'glass-shadow': '--glass-shadow',
    'glass-rgb': '--glass-rgb',
    'glass-bezel': '--glass-bezel',
    'glass-refract': '--glass-refract-px'
  }

  // ------------------------------------------------- estilos de apoio / a11y
  function esc(s) {
    return global.CSS && typeof global.CSS.escape === 'function' ? global.CSS.escape(s) : s.replace(/[^\w-]/g, '\\$&')
  }

  function injectarEstilos(prefixo) {
    if (document.getElementById('breeze-glass-estilos')) return
    const g = '.' + esc(prefixo + 'glass')
    const s = g + g // .x.x → especificidade maior que os utilitários, para a11y ganhar
    const css = `
@supports not ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  ${s} { background-color: rgb(var(--glass-rgb, 255 255 255) / 0.78); }
}
@media (prefers-reduced-transparency: reduce) {
  ${s} { -webkit-backdrop-filter: none; backdrop-filter: none; background-image: none; background-color: rgb(var(--glass-rgb, 255 255 255) / 0.92); }
}
@media (prefers-contrast: more) {
  ${s} { -webkit-backdrop-filter: none; backdrop-filter: none; background-image: none; background-color: rgb(var(--glass-rgb, 255 255 255) / 0.95); box-shadow: inset 0 0 0 2px currentColor; }
}
@media (prefers-reduced-motion: reduce) {
  ${s} { transition: none; }
}`
    const el = document.createElement('style')
    el.id = 'breeze-glass-estilos'
    el.setAttribute('data-breeze', 'glass')
    el.textContent = css
    document.head.appendChild(el)
  }
  // ------------------------------------------------ refracção (só Chromium)
  function refracaoSuportada(cfg) {
    if (cfg.refracao === false) return false
    if (typeof ResizeObserver === 'undefined') return false
    if (cfg.refracao === true) return true
    const ua = navigator.userAgent || ''
    const marcas = navigator.userAgentData && navigator.userAgentData.brands
    const chromium = marcas ? marcas.some(b => /Chromium/i.test(b.brand)) : /Chrome\/\d+/.test(ua)
    return chromium && !/(iPhone|iPad|iPod)/.test(ua)
  }

  // Mapa de deslocamento: R/G = vector (128 = neutro). Junto à borda, o vector
  // aponta para fora (lente convexa), com queda quadrática para o interior.
  function gerarMapa(w, h, raio, bisel, resMax) {
    const passo = Math.max(1, Math.ceil(Math.max(w, h) / resMax))
    const cw = Math.max(1, Math.ceil(w / passo))
    const ch = Math.max(1, Math.ceil(h / passo))
    const cv = gerarMapa._cv || (gerarMapa._cv = document.createElement('canvas'))
    cv.width = cw
    cv.height = ch
    const ctx = cv.getContext('2d')
    const img = ctx.createImageData(cw, ch)
    const d = img.data
    const hx = w / 2
    const hy = h / 2
    const r = Math.min(raio, hx, hy)
    const largura = Math.max(2, Math.min(w, h) * bisel)

    for (let j = 0; j < ch; j++) {
      for (let i = 0; i < cw; i++) {
        const dx = ((i + 0.5) * w) / cw - hx
        const dy = ((j + 0.5) * h) / ch - hy
        const qx = Math.abs(dx) - (hx - r)
        const qy = Math.abs(dy) - (hy - r)
        const fora = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
        const prof = -(fora + Math.min(Math.max(qx, qy), 0) - r) // >0 dentro da forma
        let mx = 0
        let my = 0
        if (prof > 0 && prof < largura) {
          const t = 1 - prof / largura
          const m = t * t
          let nx, ny
          if (qx > 0 && qy > 0) {
            const n = Math.hypot(qx, qy)
            nx = (Math.sign(dx) * qx) / n
            ny = (Math.sign(dy) * qy) / n
          } else if (qx > qy) {
            nx = Math.sign(dx)
            ny = 0
          } else {
            nx = 0
            ny = Math.sign(dy)
          }
          mx = m * nx
          my = m * ny
        }
        const k = (j * cw + i) * 4
        d[k] = 128 + 127 * mx
        d[k + 1] = 128 + 127 * my
        d[k + 2] = 128
        d[k + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)
    return cv.toDataURL()
  }

  function iniciarRefraccao(cfg) {
    const NS = 'http://www.w3.org/2000/svg'
    const alvos = new Map() // elemento → { filtro, img, disp, w, h, raio, px, bisel }
    let svg = null
    let contador = 0
    let agendado = false

    const lerPx = el => parseFloat(getComputedStyle(el).getPropertyValue('--glass-refract-px')) || 0

    function garantirSvg() {
      if (svg) return svg
      svg = document.createElementNS(NS, 'svg')
      svg.setAttribute('aria-hidden', 'true')
      svg.setAttribute('width', '0')
      svg.setAttribute('height', '0')
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
      svg.appendChild(document.createElementNS(NS, 'defs'))
      document.body.appendChild(svg)
      return svg
    }

    function actualizar(el, a) {
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (!w || !h) return
      const cs = getComputedStyle(el)
      const brut = cs.borderTopLeftRadius || '0'
      const raio = brut.includes('%') ? (parseFloat(brut) / 100) * Math.min(w, h) : parseFloat(brut) || 0
      const px = lerPx(el) || a.px
      const bisel = parseFloat(cs.getPropertyValue('--glass-bezel')) || cfg.bisel
      if (w === a.w && h === a.h && raio === a.raio && px === a.px && bisel === a.bisel) return
      Object.assign(a, { w, h, raio, px, bisel })
      a.img.setAttribute('href', gerarMapa(w, h, raio, bisel, cfg.resolucaoMax))
      a.img.setAttribute('x', '0')
      a.img.setAttribute('y', '0')
      a.img.setAttribute('width', String(w))
      a.img.setAttribute('height', String(h))
      a.disp.setAttribute('scale', String(px * 2))
    }

    const ro = new ResizeObserver(entradas => {
      entradas.forEach(e => {
        const a = alvos.get(e.target)
        if (a) actualizar(e.target, a)
      })
    })

    function registar(el, px) {
      const id = 'bz-lg-' + ++contador
      const filtro = document.createElementNS(NS, 'filter')
      filtro.setAttribute('id', id)
      filtro.setAttribute('x', '0%')
      filtro.setAttribute('y', '0%')
      filtro.setAttribute('width', '100%')
      filtro.setAttribute('height', '100%')
      filtro.setAttribute('color-interpolation-filters', 'sRGB')
      const img = document.createElementNS(NS, 'feImage')
      img.setAttribute('result', 'mapa')
      img.setAttribute('preserveAspectRatio', 'none')
      const disp = document.createElementNS(NS, 'feDisplacementMap')
      disp.setAttribute('in', 'SourceGraphic')
      disp.setAttribute('in2', 'mapa')
      disp.setAttribute('xChannelSelector', 'R')
      disp.setAttribute('yChannelSelector', 'G')
      filtro.appendChild(img)
      filtro.appendChild(disp)
      garantirSvg().firstChild.appendChild(filtro)
      alvos.set(el, { filtro, img, disp, w: 0, h: 0, raio: -1, px, bisel: 0 })
      el.style.setProperty('--glass-refract-url', 'url(#' + id + ')')
      ro.observe(el) // o 1.º callback gera o mapa
    }

    function remover(el) {
      const a = alvos.get(el)
      if (!a) return
      ro.unobserve(el)
      a.filtro.remove()
      el.style.removeProperty('--glass-refract-url')
      alvos.delete(el)
    }

    function varrer() {
      agendado = false
      if (!document.body) return
      document.querySelectorAll('[class*="glass-refract"]').forEach(el => {
        const px = lerPx(el)
        const a = alvos.get(el)
        if (px > 0 && !a) registar(el, px)
        else if (px > 0 && a && a.px !== px) actualizar(el, a)
        else if (px <= 0 && a) remover(el)
      })
      alvos.forEach((_, el) => {
        if (!el.isConnected) remover(el)
      })
    }

    // rAF duplo: dá tempo ao Breeze de inserir as regras das classes novas
    function agendar(mutacoes) {
      if (svg && mutacoes && mutacoes.every(m => svg.contains(m.target))) return
      if (agendado) return
      agendado = true
      requestAnimationFrame(() => requestAnimationFrame(varrer))
    }

    new MutationObserver(agendar).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    })
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => agendar())
    else agendar()

    return { varrer }
  }

  // ----------------------------------------------------------------- plugin
  function criar(opcoes) {
    const cfg = Object.assign({}, PADROES, opcoes)
    let motor = null
    return {
      nome: 'glass',
      versao: VERSAO,
      setup(ctx) {
        const prefixo = (ctx.config && ctx.config.prefix) || ''
        // Se o Breeze já aplicou o prefixo (use() depois do init), aplicamo-lo nós.
        const fixas = (ctx.config && ctx.config.classesFixas) || {}
        const jaPrefixado = prefixo && prefixo + 'block' in fixas
        const nome = n => (jaPrefixado ? prefixo + n : n)

        Object.keys(CLASSES).forEach(n => ctx.addFixedClass(nome(n), CLASSES[n]))
        Object.keys(MAPEAMENTOS).forEach(p => ctx.addMapping(nome(p), MAPEAMENTOS[p]))

        if (typeof document === 'undefined') return
        injectarEstilos(prefixo)
        if (!motor && refracaoSuportada(cfg)) motor = iniciarRefraccao(cfg)

        // use() depois do init: reprocessa os elementos já existentes
        if (global.BreezeCSS && typeof global.BreezeCSS.processar === 'function') {
          Promise.resolve().then(() => global.BreezeCSS.processar())
        }
      },
      actualizar() {
        if (motor) motor.varrer()
      }
    }
  }

  const plugin = Object.assign(criar(), { criar, versao: VERSAO })
  global.BreezeGlass = plugin
  if (typeof module !== 'undefined' && module.exports) module.exports = plugin
})(typeof window !== 'undefined' ? window : globalThis)

;/*!
 * BreezeDividers v1.2.0 — plugin "dividers" para o BreezeCSS (>= 2.2)
 *
 * Transforma qualquer elemento num divisor de secção. O formato é uma máscara
 * SVG aplicada ao próprio elemento: a COR vem do bg (cor, gradiente ou imagem)
 * e o TAMANHO das classes w / h normais. Sem elementos extra, sem SVG inline.
 *
 * Uso (junto do BreezeGlass, depois do bundle e antes do DOMContentLoaded):
 *   <script>window.BreezeConfig = { plugins: [BreezeGlass, BreezeDividers] }</script>
 *
 *   <div class="w[100%] h[80px] bg[#000033] divider-wave"></div>
 *
 * Formatos  (orientação por omissão = a dos exemplos de referência)
 *   divider-wave        onda            cor em cima, onda em baixo        [n ondas = 4]
 *   divider-diagonal    diagonal        cor em baixo, sobe p/ a direita
 *   divider-curve       arco            cor em cima, arco a descer
 *   divider-triangle    seta            cor em cima, ponta a descer
 *   divider-zigzag      serrilhado      cor em cima, dentes em baixo      [n dentes = 10]
 *   divider-notch       curva central   cor em baixo, entalhe suave no centro
 *   divider-bump        colina central  cor em baixo, elevação suave no centro
 *   divider-layers      camadas         3 diagonais translúcidas, cor em baixo
 *   divider-waves       ondas em camadas 3 ondas translúcidas, cor em baixo [n = 3]
 *   divider-steps       degraus         escada a subir p/ a direita        [n degraus = 5]
 *   divider-peaks       montanhas       picos irregulares, cor em baixo   [n picos = 5]
 *   divider-scallop     leques          cor em baixo, leques em cima      [n leques = 8]
 *   divider-arches      arcos           cor em cima, arcos em baixo       [n arcos = 6]
 *   divider-columns     colunas         cor em baixo, colunas arredondadas [n colunas = 8]
 *   divider-castle      ameias          muralha com merlões, cor em baixo [n ameias = 8]
 *   divider-clouds      nuvens          cor em baixo, montes variáveis    [n montes = 5]
 *   divider-fins        barbatanas      cor em baixo, barbatanas curvas   [n = 5]
 *   divider-skyline     silhueta        cor em baixo, blocos urbanos      [n blocos = 9]
 *   divider-dunes       dunas           2 colinas translúcidas, cor em baixo
 *
 * Modificadores (sufixos)
 *   -flip   inverte na vertical     divider-wave-flip
 *   -mirror inverte na horizontal   divider-diagonal-mirror
 *   -flip-mirror  ambos             divider-layers-flip-mirror
 *
 * Repetições: divider-wave[6]  divider-zigzag-flip[17]  divider-scallop[12]
 * As camadas translúcidas (layers / waves / dunes) usam o bg como tinta: a
 * opacidade de cada camada é relativa à cor que definires.
 *
 * Variantes do Breeze funcionam: md:divider-wave-flip, hover:divider-curve, etc.
 */
(function (global) {
  'use strict'

  const VERSAO = '1.2.0'
  const W = 1200 // largura do viewBox (a máscara é esticada ao elemento)
  const H = 100

  // ------------------------------------------------------------ geometria
  // Cada formato devolve uma lista de camadas {d, op}; op = opacidade (0–1).
  // Orientação natural; flip/mirror são aplicados com um transform no <g>.
  const n2 = x => +x.toFixed(2)
  const camada = (d, op) => ({ d, op: op == null ? 1 : op })

  function onda(n) {
    // Espessura oscila entre 37.5 % e 72.5 %, a começar num vale. Cada meia-onda
    // é uma cúbica com tangentes horizontais nos extremos (aprox. de co-seno).
    const meio = 55
    const amp = 17.5
    const passos = n * 2
    const dx = W / passos
    const k = dx * 0.3642
    let d = 'M0 0V' + n2(meio + amp)
    for (let i = 0; i < passos; i++) {
      const x0 = i * dx
      const x1 = (i + 1) * dx
      const y0 = meio + (i % 2 === 0 ? amp : -amp)
      const y1 = meio + (i % 2 === 0 ? -amp : amp)
      d += 'C' + n2(x0 + k) + ' ' + n2(y0) + ' ' + n2(x1 - k) + ' ' + n2(y1) + ' ' + n2(x1) + ' ' + n2(y1)
    }
    return [camada(d + 'V0Z')]
  }

  function dentes(n) {
    const dx = W / (n * 2)
    let d = 'M0 0V40'
    for (let i = 1; i <= n * 2; i++) d += 'L' + n2(i * dx) + ' ' + (i % 2 ? 90 : 40)
    return [camada(d + 'V0Z')]
  }

  // Senoide com cor em baixo: y = meio - amp·sin(2π·n·x/W + fase)
  function senoide(n, fase, meio, amp) {
    const pts = Math.max(48, n * 24)
    let d = 'M0 ' + H
    for (let i = 0; i <= pts; i++) {
      const x = (i / pts) * W
      d += 'L' + n2(x) + ' ' + n2(meio - amp * Math.sin((2 * Math.PI * n * x) / W + fase))
    }
    return d + 'V' + H + 'Z'
  }

  function ondasCamadas(n) {
    return [
      camada(senoide(n, 0, 42, 12), 0.3),
      camada(senoide(n, 2.1, 60, 12), 0.5),
      camada(senoide(n, 4.2, 78, 10), 1)
    ]
  }

  function degraus(n) {
    let d = 'M0 ' + H
    for (let i = 0; i < n; i++) {
      d += 'V' + n2(H * (1 - (i + 1) / n)) + 'H' + n2(((i + 1) * W) / n)
    }
    return [camada(d + 'V' + H + 'Z')]
  }

  function picos(n) {
    // alturas irregulares mas determinísticas (sem Math.random → resultado estável)
    const dx = W / n
    let d = 'M0 ' + H + 'V80'
    for (let i = 0; i < n; i++) {
      const f = (i * 0.618034 + 0.2) % 1
      const topo = 8 + f * 52
      d += 'L' + n2(i * dx + dx / 2) + ' ' + n2(topo) + 'L' + n2((i + 1) * dx) + ' 80'
    }
    return [camada(d + 'V' + H + 'Z')]
  }

  // Raio mínimo de um arco que liga dois pontos afastados `corda` subindo
  // exatamente `altura` (fórmula do círculo circunscrito ao triângulo corda/flecha).
  const raioParaAltura = (corda, altura) => (altura * altura + (corda * corda) / 4) / (2 * altura)

  function leques(n) {
    // Semicírculos encostados sobre uma base: scallop clássico. A altura dos
    // leques é limitada a 74 para não sair do viewBox em poucas repetições.
    const dx = W / n
    const altura = Math.min(dx / 2, 74)
    const r = raioParaAltura(dx, altura)
    let d = 'M0 ' + H + 'V80'
    for (let i = 1; i <= n; i++) d += 'A' + n2(r) + ' ' + n2(r) + ' 0 0 1 ' + n2(i * dx) + ' 80'
    return [camada(d + 'V' + H + 'Z')]
  }

  function arcos(n) {
    // Aqueduto: parede em cima e arcos semicirculares abertos junto à base.
    const dx = W / n
    const r = Math.min(dx * 0.35, 92)
    const vao = dx * 0.7
    const margem = dx * 0.15
    let d = 'M0 0H' + W + 'V' + H
    for (let i = n; i >= 1; i--) {
      const b = n2(i * dx - margem)
      d += 'L' + b + ' ' + H + 'A' + n2(r) + ' ' + n2(r) + ' 0 0 0 ' + n2(b - vao) + ' ' + H
    }
    return [camada(d + 'L0 ' + H + 'Z')]
  }

  function colunas(n) {
    // Colunas com topos arredondados e intervalos transparentes entre elas.
    const dx = W / n
    const cw = dx * 0.62
    const r = cw / 2
    const cap = 34 + r
    let d = ''
    for (let i = 0; i < n; i++) {
      const x0 = n2(i * dx + (dx - cw) / 2)
      d += 'M' + x0 + ' ' + H + 'V' + n2(cap) + 'A' + n2(r) + ' ' + n2(r) + ' 0 0 1 ' + n2(x0 + cw) + ' ' + n2(cap) + 'V' + H + 'Z'
    }
    return [camada(d)]
  }

  function ameias(n) {
    // Muralha de castelo: merlões no topo (y 30) e reentrâncias (y 56).
    const dx = W / n
    const mw = dx * 0.55
    let d = 'M0 30'
    for (let i = 0; i < n; i++) {
      d += 'H' + n2(i * dx + mw) + 'V56H' + n2((i + 1) * dx) + 'V30'
    }
    return [camada(d + 'V' + H + 'H0Z')]
  }

  function nuvens(n) {
    // Montes arredondados com alturas variáveis (determinísticas) sobre a base 62.
    const dx = W / n
    let d = 'M0 ' + H + 'V62'
    for (let i = 0; i < n; i++) {
      const f = (i * 0.618034 + 0.35) % 1
      const r = raioParaAltura(dx, 16 + f * 36)
      d += 'A' + n2(r) + ' ' + n2(r) + ' 0 0 1 ' + n2((i + 1) * dx) + ' 62'
    }
    return [camada(d + 'V' + H + 'Z')]
  }

  function barbatanas(n) {
    // Dentes curvos assimétricos: aresta dianteira convexa e traseira côncava.
    const dx = W / n
    let d = 'M0 ' + H + 'V78'
    for (let i = 0; i < n; i++) {
      const x0 = i * dx
      const x1 = (i + 1) * dx
      const f = (i * 0.618034 + 0.25) % 1
      const pico = 14 + f * 26
      const xp = x0 + dx * 0.42
      d += 'C' + n2(x0 + dx * 0.2) + ' 74 ' + n2(x0 + dx * 0.32) + ' ' + n2(pico + 6) + ' ' + n2(xp) + ' ' + n2(pico)
      d += 'C' + n2(xp + dx * 0.16) + ' ' + n2(pico + 10) + ' ' + n2(x1 - dx * 0.06) + ' 76 ' + n2(x1) + ' 78'
    }
    return [camada(d + 'V' + H + 'Z')]
  }

  function blocos(n) {
    // Silhueta urbana: blocos de larguras e alturas variáveis (determinísticas).
    const dx = W / n
    let d = 'M0 ' + H
    let x = 0
    let i = 0
    while (x < W - 1) {
      const f1 = (i * 0.618034 + 0.15) % 1
      const f2 = (i * 0.381966 + 0.55) % 1
      const x2 = Math.min(x + dx * (0.55 + f1 * 0.75), W)
      d += 'V' + n2(16 + f2 * 44) + 'H' + n2(x2)
      x = x2
      i++
    }
    return [camada(d + 'V' + H + 'Z')]
  }

  const FORMATOS = {
    wave: { padrao: 4, caminho: onda, repete: true },
    zigzag: { padrao: 10, caminho: dentes, repete: true },
    waves: { padrao: 3, caminho: ondasCamadas, repete: true },
    steps: { padrao: 5, caminho: degraus, repete: true },
    peaks: { padrao: 5, caminho: picos, repete: true },
    diagonal: { caminho: () => [camada('M0 ' + H + 'L' + W + ' 0V' + H + 'Z')] },
    curve: { caminho: () => [camada('M0 0V30Q' + W / 2 + ' 170 ' + W + ' 30V0Z')] },
    triangle: { caminho: () => [camada('M0 0L' + W / 2 + ' ' + H + 'L' + W + ' 0Z')] },
    notch: {
      caminho: () => [camada('M0 0H450C520 0 540 70 600 70S680 0 750 0H1200V' + H + 'H0Z')]
    },
    bump: {
      caminho: () => [camada('M0 ' + H + 'V72H450C520 72 540 0 600 0S680 72 750 72H1200V' + H + 'Z')]
    },
    layers: {
      caminho: () => [
        camada('M0 60L330 18L700 62L1200 8V' + H + 'H0Z', 0.3),
        camada('M0 82L420 42L820 72L1200 28V' + H + 'H0Z', 0.55),
        camada('M0 ' + H + 'L1200 38V' + H + 'Z', 1)
      ]
    },
    scallop: { padrao: 8, caminho: leques, repete: true },
    arches: { padrao: 6, caminho: arcos, repete: true },
    columns: { padrao: 8, caminho: colunas, repete: true },
    castle: { padrao: 8, caminho: ameias, repete: true },
    clouds: { padrao: 5, caminho: nuvens, repete: true },
    fins: { padrao: 5, caminho: barbatanas, repete: true },
    skyline: { padrao: 9, caminho: blocos, repete: true },
    dunes: {
      // Fixo (como layers): duas colinas translúcidas desfasadas.
      caminho: () => [
        camada('M0 ' + H + 'V64C140 30 300 22 470 44C560 55 640 62 720 58C860 50 980 22 1200 44V' + H + 'Z', 0.38),
        camada('M0 ' + H + 'V78C120 60 210 54 330 62C450 70 520 82 660 80C800 78 900 58 1030 60C1100 61 1160 68 1200 72V' + H + 'Z', 1)
      ]
    }
  }

  const ORIENTACOES = {
    '': '',
    '-flip': 'matrix(1 0 0 -1 0 ' + H + ')',
    '-mirror': 'matrix(-1 0 0 1 ' + W + ' 0)',
    '-flip-mirror': 'matrix(-1 0 0 -1 ' + W + ' ' + H + ')'
  }

  // Devolve o valor da propriedade `mask`: url(<svg>) + posição/tamanho/repetição.
  // Nota: o Breeze separa declarações por ";" — encodeURIComponent escapa-o (%3B)
  // e o SVG não usa aspas simples/duplas literais.
  function mascara(formato, orient, n) {
    const camadas = FORMATOS[formato].caminho(n)
    const t = ORIENTACOES[orient]
    const paths = camadas
      .map(c => '<path d="' + c.d + '"' + (c.op < 1 ? ' fill-opacity="' + c.op + '"' : '') + '/>')
      .join('')
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      (t ? '<g transform="' + t + '">' + paths + '</g>' : paths) +
      '</svg>'
    const uri = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27')
    return 'url("' + uri + '") center / 100% 100% no-repeat'
  }

  function lerRepeticoes(valor, padrao) {
    const n = Math.round(parseFloat(valor))
    if (!isFinite(n) || n < 1) return padrao
    return Math.min(n, 60)
  }

  // ----------------------------------------------------------------- plugin
  function criar() {
    return {
      nome: 'dividers',
      versao: VERSAO,
      setup(ctx) {
        const prefixo = (ctx.config && ctx.config.prefix) || ''
        // Se o Breeze já aplicou o prefixo (use() depois do init), aplicamo-lo nós.
        const fixas = (ctx.config && ctx.config.classesFixas) || {}
        const jaPrefixado = prefixo && prefixo + 'block' in fixas
        const nome = n => (jaPrefixado ? prefixo + n : n)

        Object.keys(FORMATOS).forEach(formato => {
          const f = FORMATOS[formato]
          Object.keys(ORIENTACOES).forEach(orient => {
            const classe = 'divider-' + formato + orient
            const m = mascara(formato, orient, f.padrao)
            // fixa:  divider-wave
            ctx.addFixedClass(nome(classe), 'mask: ' + m + '; -webkit-mask: ' + m)
            // arbitrária: divider-wave[6]
            if (f.repete) {
              ctx.addMapping(nome(classe), 'mask; -webkit-mask')
              ctx.addProcessor(nome(classe), v => mascara(formato, orient, lerRepeticoes(v, f.padrao)))
            }
          })
        })

        // use() depois do init: reprocessa os elementos já existentes
        if (typeof document !== 'undefined' && global.BreezeCSS && typeof global.BreezeCSS.processar === 'function') {
          Promise.resolve().then(() => global.BreezeCSS.processar())
        }
      }
    }
  }

  const plugin = Object.assign(criar(), { criar, versao: VERSAO })
  global.BreezeDividers = plugin
  if (typeof module !== 'undefined' && module.exports) module.exports = plugin
})(typeof window !== 'undefined' ? window : globalThis)

;/*!
 * BreezeProgress v1.0.0 — plugin "progress" para o BreezeCSS (>= 2.2)
 *
 * Barra de progresso em qualquer elemento. Basta adicionar a classe `progress`:
 *   • no <body> (ou <html>)  → progresso de scroll da página inteira, fixa no viewport
 *   • num elemento com scroll interno (overflow auto/scroll) → progresso do scroll dele
 *   • num elemento normal (ex.: uma <section> ou <article>) → progresso da leitura
 *     do elemento enquanto passa pelo ecrã
 * Nos dois últimos casos a barra só é visível enquanto o elemento está visível e
 * fica limitada à largura/altura dele (não ultrapassa as bordas do elemento).
 *
 * Sem elementos extra no HTML: o plugin cria a barra sozinho (fica fora do fluxo
 * do elemento, por isso não estraga flex/grid/nth-child).
 *
 * Uso (junto dos outros plugins, antes do DOMContentLoaded):
 *   <script>window.BreezeConfig = { plugins: [BreezeGlass, BreezeDividers, BreezeProgress] }</script>
 *
 *   <body class="progress">                      barra no topo da página
 *   <body class="progress progress-bottom">      barra em baixo
 *   <article class="progress progress-color[#e11d48]">…</article>
 *   <div class="h[300px] overflow-auto progress progress-lg">…</div>
 *
 * Classes
 *   progress                    activa a barra (obrigatória)
 *   progress-top|bottom|left|right   posição (por omissão: top). left/right = barra vertical
 *   progress-sm|md|lg|xl        espessura (2 / 4 / 6 / 10 px)
 *   progress-h[6px]             espessura arbitrária
 *   progress-color[#6366f1]     cor da barra (aceita gradientes: progress-color[linear-gradient(90deg,#f0f,#0ff)])
 *   progress-track[rgb(0_0_0/_.1)]  cor do fundo (trilho) — transparente por omissão
 *   progress-radius[9999px]     arredondamento — ou a classe fixa progress-rounded
 *   progress-z[50]              z-index (por omissão 9990)
 *   progress-dur[200ms]         duração da animação — ou progress-smooth (200ms) / progress-instant (0)
 *   progress-reverse            enche da direita→esquerda (ou de baixo→cima)
 *   progress-scroll | progress-view | progress-auto   modo de medição
 *        scroll → usa o scroll do próprio elemento
 *        view   → usa a passagem do elemento pelo viewport
 *        auto   → scroll se o elemento tiver scroll interno, senão view (por omissão)
 *   Variantes do Breeze funcionam: md:progress, md:progress-lg, dark:progress-color[#fff]…
 *
 * Extras para o programador
 *   • o elemento recebe a variável CSS --progress (0 a 1), útil para animar outras coisas
 *   • evento 'breeze:progress' no elemento: e.detail = { progresso: 0..1, percentagem: 0..100 }
 *   • BreezeProgress.criar({ altura: 4, cor: '#3b82f6', z: 9990 }) altera os valores por omissão
 *
 * Nota: se um antepassado do elemento tiver transform/filter, a barra fixa pode
 * não alinhar; nesse caso use progress-scroll/view num elemento fora dele.
 */
(function (global) {
  'use strict'

  const VERSAO = '1.0.0'
  const PADROES = { altura: 4, cor: '#3b82f6', z: 9990 }

  // Nota: o Breeze separa as declarações por ";" — não usar ";" dentro de valores.
  const CLASSES = {
    progress: '--progress-on: 1',
    'progress-top': '--progress-pos: top',
    'progress-bottom': '--progress-pos: bottom',
    'progress-left': '--progress-pos: left',
    'progress-right': '--progress-pos: right',
    'progress-sm': '--progress-h: 2px',
    'progress-md': '--progress-h: 4px',
    'progress-lg': '--progress-h: 6px',
    'progress-xl': '--progress-h: 10px',
    'progress-rounded': '--progress-radius: 9999px',
    'progress-smooth': '--progress-dur: 200ms',
    'progress-instant': '--progress-dur: 0ms',
    'progress-reverse': '--progress-reverse: 1',
    'progress-auto': '--progress-mode: auto',
    'progress-scroll': '--progress-mode: scroll',
    'progress-view': '--progress-mode: view'
  }

  // Valores arbitrários: progress-color[#f00] → --progress-color: #f00
  const MAPEAMENTOS = {
    'progress-h': '--progress-h',
    'progress-color': '--progress-color',
    'progress-track': '--progress-track',
    'progress-radius': '--progress-radius',
    'progress-z': '--progress-z',
    'progress-dur': '--progress-dur'
  }

  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  // ---------------------------------------------------------------- motor
  function iniciarMotor(cfg, prefixo) {
    const reToken = new RegExp('(^|:)' + esc(prefixo + 'progress') + '!?$')
    const alvos = new Map() // elemento → { host, fill, c, chave, pct }
    const hosts = new WeakSet()
    let pendente = false
    let agendado = false

    // --progress-on não herda: senão todos os filhos de um <body class="progress">
    // seriam tratados como alvos.
    let registada = false
    try {
      if (global.CSS && typeof global.CSS.registerProperty === 'function') {
        global.CSS.registerProperty({ name: '--progress-on', syntax: '<number>', inherits: false, initialValue: '0' })
        registada = true
      }
    } catch (e) {
      registada = !!(e && e.name === 'InvalidModificationError') // já registada
    }

    const reduzMovimento = () => global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ePagina = el => el === document.body || el === document.documentElement

    function ehAlvo(el) {
      let ok = false
      for (const c of el.classList) {
        if (reToken.test(c)) {
          ok = true
          break
        }
      }
      if (!ok) return false
      if (!registada) return true
      return parseFloat(getComputedStyle(el).getPropertyValue('--progress-on')) > 0
    }

    function configurar(el, a) {
      const cs = getComputedStyle(el)
      const v = n => cs.getPropertyValue(n).trim()
      const pos = v('--progress-pos')
      const modo = v('--progress-mode')
      const c = {
        pos: ['top', 'bottom', 'left', 'right'].indexOf(pos) >= 0 ? pos : 'top',
        h: v('--progress-h') || cfg.altura + 'px',
        cor: v('--progress-color') || cfg.cor,
        trilho: v('--progress-track') || 'transparent',
        raio: v('--progress-radius') || '0',
        z: v('--progress-z') || String(cfg.z),
        dur: reduzMovimento() ? '0ms' : v('--progress-dur') || '80ms',
        inverso: v('--progress-reverse') === '1',
        modo: modo === 'scroll' || modo === 'view' ? modo : 'auto'
      }
      const vert = c.pos === 'left' || c.pos === 'right'
      const prev = a.c
      a.c = c
      if (prev && JSON.stringify(prev) === JSON.stringify(c)) return
      const hs = a.host.style
      hs.cssText =
        'position:fixed;left:0;top:0;margin:0;padding:0;box-sizing:border-box;pointer-events:none;overflow:hidden;' +
        'visibility:hidden;background:' + c.trilho + ';border-radius:' + c.raio + ';z-index:' + c.z
      const fs = a.fill.style
      fs.cssText =
        'width:100%;height:100%;will-change:transform;background:' + c.cor + ';' +
        'transition:transform ' + c.dur + ' linear;' +
        'transform-origin:' + (vert ? (c.inverso ? 'center bottom' : 'center top') : c.inverso ? 'right center' : 'left center')
      a.chave = ''
    }

    function registar(el) {
      const host = document.createElement('div')
      host.setAttribute('data-breeze-progress', '')
      host.setAttribute('aria-hidden', 'true')
      const fill = document.createElement('div')
      host.appendChild(fill)
      hosts.add(host)
      document.body.appendChild(host)
      const a = { host, fill, c: null, chave: '', pct: -1 }
      alvos.set(el, a)
      configurar(el, a)
      if (typeof ResizeObserver !== 'undefined') {
        a.ro = new ResizeObserver(pedir)
        a.ro.observe(ePagina(el) ? document.documentElement : el)
      }
    }

    function remover(el) {
      const a = alvos.get(el)
      if (!a) return
      if (a.ro) a.ro.disconnect()
      a.host.remove()
      alvos.delete(el)
      try {
        el.style.removeProperty('--progress')
      } catch (e) {
        /* ignorar */
      }
    }

    const limita = x => (x < 0 ? 0 : x > 1 ? 1 : x)

    function medir(el, a) {
      const c = a.c
      if (!c) return
      const de = document.documentElement
      const vw = de.clientWidth
      const vh = de.clientHeight
      const vert = c.pos === 'left' || c.pos === 'right'
      let p = 0
      let rect

      if (ePagina(el)) {
        rect = { left: 0, top: 0, right: vw, bottom: vh, width: vw, height: vh }
        const se = document.scrollingElement || de
        const maxV = se.scrollHeight - se.clientHeight
        const maxH = se.scrollWidth - se.clientWidth
        if (maxV > 1) p = (global.scrollY || se.scrollTop) / maxV
        else if (maxH > 1) p = (global.scrollX || se.scrollLeft) / maxH
      } else {
        rect = el.getBoundingClientRect()
        const dentro = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < vh && rect.right > 0 && rect.left < vw
        if (!dentro) {
          if (a.chave !== 'oculto') {
            a.host.style.visibility = 'hidden'
            a.chave = 'oculto'
          }
          return
        }
        const cs = getComputedStyle(el)
        const maxV = el.scrollHeight - el.clientHeight
        const maxH = el.scrollWidth - el.clientWidth
        const rolaV = maxV > 1 && /(auto|scroll)/.test(cs.overflowY)
        const rolaH = maxH > 1 && /(auto|scroll)/.test(cs.overflowX)
        const usaScroll = c.modo === 'scroll' || (c.modo === 'auto' && (rolaV || rolaH))
        if (usaScroll) {
          if (maxV > 1 && (rolaV || c.modo === 'scroll')) p = el.scrollTop / maxV
          else if (maxH > 1) p = el.scrollLeft / maxH
        } else {
          // passagem pelo viewport: elemento alto → do topo ao fim; baixo → da entrada à saída
          p = rect.height > vh ? -rect.top / (rect.height - vh) : (vh - rect.top) / (vh + rect.height)
        }
      }
      p = limita(p)

      const x0 = Math.max(rect.left, 0)
      const x1 = Math.min(rect.right, vw)
      const y0 = Math.max(rect.top, 0)
      const y1 = Math.min(rect.bottom, vh)
      let tx = x0
      let ty = y0
      let extra = ''
      let w
      let h
      if (vert) {
        w = c.h
        h = y1 - y0 + 'px'
        if (c.pos === 'right') {
          tx = x1
          extra = ' translateX(-100%)'
        }
      } else {
        w = x1 - x0 + 'px'
        h = c.h
        if (c.pos === 'bottom') {
          ty = y1
          extra = ' translateY(-100%)'
        }
      }
      const chave = [tx, ty, w, h, extra].join('|')
      if (chave !== a.chave) {
        const hs = a.host.style
        hs.visibility = 'visible'
        hs.width = w
        hs.height = h
        hs.transform = 'translate(' + tx + 'px,' + ty + 'px)' + extra
        a.chave = chave
      }
      a.fill.style.transform = vert ? 'scaleY(' + p + ')' : 'scaleX(' + p + ')'

      const pct = Math.round(p * 100)
      if (pct !== a.pct) {
        a.pct = pct
        el.style.setProperty('--progress', String(pct / 100))
        el.dispatchEvent(new CustomEvent('breeze:progress', { detail: { progresso: p, percentagem: pct } }))
      }
    }

    function pedir() {
      if (pendente) return
      pendente = true
      requestAnimationFrame(() => {
        pendente = false
        alvos.forEach((a, el) => medir(el, a))
      })
    }

    function varrer() {
      agendado = false
      if (!document.body) return
      document.querySelectorAll('[class*="progress"]').forEach(el => {
        const a = alvos.get(el)
        const activo = ehAlvo(el)
        if (activo && !a) registar(el)
        else if (activo && a) configurar(el, a)
        else if (!activo && a) remover(el)
      })
      alvos.forEach((_, el) => {
        if (!el.isConnected) remover(el)
      })
      pedir()
    }

    const nosso = n => n.nodeType === 1 && hosts.has(n)
    // rAF duplo: dá tempo ao Breeze de inserir as regras das classes novas
    function agendar(mutacoes) {
      if (mutacoes && mutacoes.length && mutacoes.every(m => (m.target.nodeType === 1 && m.target.closest('[data-breeze-progress]')) ||
          (m.type === 'childList' && [].every.call(m.addedNodes, nosso) && [].every.call(m.removedNodes, nosso)))) return
      if (agendado) return
      agendado = true
      requestAnimationFrame(() => requestAnimationFrame(varrer))
    }

    global.addEventListener('scroll', pedir, { capture: true, passive: true })
    global.addEventListener('resize', () => agendar(), { passive: true })
    global.addEventListener('load', () => agendar())
    new MutationObserver(agendar).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    })
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => agendar())
    else agendar()

    return { varrer }
  }

  // ----------------------------------------------------------------- plugin
  function criar(opcoes) {
    const cfg = Object.assign({}, PADROES, opcoes)
    let motor = null
    return {
      nome: 'progress',
      versao: VERSAO,
      setup(ctx) {
        const prefixo = (ctx.config && ctx.config.prefix) || ''
        // Se o Breeze já aplicou o prefixo (use() depois do init), aplicamo-lo nós.
        const fixas = (ctx.config && ctx.config.classesFixas) || {}
        const jaPrefixado = prefixo && prefixo + 'block' in fixas
        const nome = n => (jaPrefixado ? prefixo + n : n)

        Object.keys(CLASSES).forEach(n => ctx.addFixedClass(nome(n), CLASSES[n]))
        Object.keys(MAPEAMENTOS).forEach(p => ctx.addMapping(nome(p), MAPEAMENTOS[p]))

        if (typeof document === 'undefined') return
        if (!motor) motor = iniciarMotor(cfg, prefixo)

        // use() depois do init: reprocessa os elementos já existentes
        if (global.BreezeCSS && typeof global.BreezeCSS.processar === 'function') {
          Promise.resolve().then(() => global.BreezeCSS.processar())
        }
      },
      actualizar() {
        if (motor) motor.varrer()
      }
    }
  }

  const plugin = Object.assign(criar(), { criar, versao: VERSAO })
  global.BreezeProgress = plugin
  if (typeof module !== 'undefined' && module.exports) module.exports = plugin
})(typeof window !== 'undefined' ? window : globalThis)

;/*!
 * BreezeScrollbar v1.0.0 — plugin "scrollbar" para o BreezeCSS (>= 2.2)
 *
 * Personaliza a barra de scroll de qualquer elemento — ou da página inteira
 * (classe no <html> ou no <body>). Chromium/Safari usam ::-webkit-scrollbar
 * (tamanho, raio, folga e hover totalmente controláveis); o Firefox usa
 * scrollbar-color / scrollbar-width (cores e fino/normal).
 *
 * Uso (junto dos outros plugins, antes do DOMContentLoaded):
 *   <script>window.BreezeConfig = { plugins: [BreezeGlass, BreezeDividers, BreezeProgress, BreezeScrollbar] }</script>
 *
 *   <body class="scrollbar scrollbar-thumb[#6366f1] scrollbar-track[#0f172a]">
 *   <div class="h[300px] overflow-auto scrollbar scrollbar-thin scrollbar-rounded">…</div>
 *   <div class="overflow-auto scrollbar-none">…</div>      (esconde a barra, mantém o scroll)
 *
 * Classes
 *   scrollbar                       activa a personalização (obrigatória, excepto com scrollbar-none)
 *   scrollbar-thin|md|lg|xl         espessura (6 / 10 / 14 / 18 px) — por omissão 8px
 *   scrollbar-size[12px]            espessura arbitrária
 *   scrollbar-thumb[#6366f1]        cor do "polegar" (aceita gradientes no Chromium/Safari)
 *   scrollbar-thumb-hover[#818cf8]  cor do polegar ao passar o rato
 *   scrollbar-track[rgb(0_0_0/_.1)] cor do trilho (transparente por omissão)
 *   scrollbar-corner[#000]          cor do canto (quando há scroll nos dois eixos)
 *   scrollbar-radius[4px]           arredondamento — ou a classe fixa scrollbar-square (0)
 *   scrollbar-gap[2px]              folga entre polegar e trilho
 *   scrollbar-none                  esconde a barra (o elemento continua a fazer scroll)
 *   scrollbar-stable                reserva o espaço da barra (scrollbar-gutter: stable)
 *   Variantes do Breeze funcionam: md:scrollbar-lg, dark:scrollbar-thumb[#fff], hover:scrollbar-thumb[red]…
 *
 * Nota: no Firefox só as cores, scrollbar-none e a escolha fino (por omissão) / normal
 * (scrollbar-lg e scrollbar-xl) têm efeito; raio, folga e hover do polegar não existem lá.
 */
(function (global) {
  'use strict'

  const VERSAO = '1.0.0'
  const PADROES = { tamanho: 8, thumb: 'rgb(128 128 128 / 0.5)', thumbHover: 'rgb(128 128 128 / 0.8)' }
  const VARS = [
    '--scrollbar-size', '--scrollbar-thumb', '--scrollbar-thumb-hover', '--scrollbar-track',
    '--scrollbar-corner', '--scrollbar-radius', '--scrollbar-gap', '--scrollbar-ff'
  ]

  // Nota: o Breeze separa as declarações por ";" — não usar ";" dentro de valores.
  const CLASSES = {
    scrollbar: '--scrollbar-on: 1',
    'scrollbar-thin': '--scrollbar-size: 6px',
    'scrollbar-md': '--scrollbar-size: 10px',
    'scrollbar-lg': '--scrollbar-size: 14px; --scrollbar-ff: auto',
    'scrollbar-xl': '--scrollbar-size: 18px; --scrollbar-ff: auto',
    'scrollbar-square': '--scrollbar-radius: 0px',
    'scrollbar-none': '--scrollbar-on: 1; --scrollbar-hide: 1',
    'scrollbar-stable': 'scrollbar-gutter: stable'
  }

  // Valores arbitrários: scrollbar-thumb[#f00] → --scrollbar-thumb: #f00
  const MAPEAMENTOS = {
    'scrollbar-size': '--scrollbar-size',
    'scrollbar-thumb': '--scrollbar-thumb',
    'scrollbar-thumb-hover': '--scrollbar-thumb-hover',
    'scrollbar-track': '--scrollbar-track',
    'scrollbar-corner': '--scrollbar-corner',
    'scrollbar-radius': '--scrollbar-radius',
    'scrollbar-gap': '--scrollbar-gap'
  }

  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  function injectarEstilos(cfg) {
    if (document.getElementById('breeze-scrollbar-estilos')) return
    const t = 'var(--scrollbar-size, ' + cfg.tamanho + 'px)'
    const thumb = 'var(--scrollbar-thumb, ' + cfg.thumb + ')'
    const css = `
[data-breeze-scrollbar]::-webkit-scrollbar { width: ${t}; height: ${t}; background: transparent; }
[data-breeze-scrollbar]::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); border-radius: var(--scrollbar-radius, 9999px); }
[data-breeze-scrollbar]::-webkit-scrollbar-thumb { background: ${thumb}; border-radius: var(--scrollbar-radius, 9999px); border: var(--scrollbar-gap, 0px) solid transparent; background-clip: padding-box; }
[data-breeze-scrollbar]::-webkit-scrollbar-thumb:hover { background: var(--scrollbar-thumb-hover, var(--scrollbar-thumb, ${cfg.thumbHover})); background-clip: padding-box; }
[data-breeze-scrollbar]::-webkit-scrollbar-corner { background: var(--scrollbar-corner, transparent); }
[data-breeze-scrollbar]::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
@supports not selector(::-webkit-scrollbar) {
  [data-breeze-scrollbar] { scrollbar-width: var(--scrollbar-ff, thin); scrollbar-color: ${thumb} var(--scrollbar-track, transparent); }
}
[data-breeze-scrollbar="none"] { scrollbar-width: none; -ms-overflow-style: none; }
[data-breeze-scrollbar="none"]::-webkit-scrollbar { display: none; width: 0; height: 0; }`
    const el = document.createElement('style')
    el.id = 'breeze-scrollbar-estilos'
    el.setAttribute('data-breeze', 'scrollbar')
    el.textContent = css
    document.head.appendChild(el)
  }

  function iniciarMotor(cfg, prefixo) {
    const reToken = new RegExp('(^|:)' + esc(prefixo + 'scrollbar') + '(-none)?!?$')
    const copiadas = new Set() // propriedades copiadas do <body> para o <html>
    let agendado = false

    // --scrollbar-on não herda: senão todos os filhos de um <body class="scrollbar">
    // seriam tratados como alvos.
    let registada = false
    try {
      if (global.CSS && typeof global.CSS.registerProperty === 'function') {
        global.CSS.registerProperty({ name: '--scrollbar-on', syntax: '<number>', inherits: false, initialValue: '0' })
        registada = true
      }
    } catch (e) {
      registada = !!(e && e.name === 'InvalidModificationError') // já registada
    }

    function ehAlvo(el) {
      let ok = false
      for (const c of el.classList) {
        if (reToken.test(c)) {
          ok = true
          break
        }
      }
      if (!ok) return false
      if (!registada) return true
      return parseFloat(getComputedStyle(el).getPropertyValue('--scrollbar-on')) > 0
    }

    const escondida = el => getComputedStyle(el).getPropertyValue('--scrollbar-hide').trim() === '1'

    // A barra da página é controlada pelo <html>: se a classe estiver no <body>,
    // copiamos as variáveis e o atributo para o elemento raiz.
    function espelhar(body, valor) {
      const raiz = document.documentElement
      const cs = getComputedStyle(body)
      raiz.setAttribute('data-breeze-scrollbar', valor)
      VARS.forEach(v => {
        const x = cs.getPropertyValue(v).trim()
        if (x) {
          raiz.style.setProperty(v, x)
          copiadas.add(v)
        } else if (copiadas.has(v)) {
          raiz.style.removeProperty(v)
          copiadas.delete(v)
        }
      })
    }

    function limparRaiz() {
      const raiz = document.documentElement
      if (!raiz.hasAttribute('data-breeze-scrollbar') || ehAlvo(raiz)) return
      raiz.removeAttribute('data-breeze-scrollbar')
      copiadas.forEach(v => raiz.style.removeProperty(v))
      copiadas.clear()
    }

    function varrer() {
      agendado = false
      if (!document.body) return
      const vistos = new Set()
      document.querySelectorAll('[class*="scrollbar"]').forEach(el => {
        if (ehAlvo(el)) {
          el.setAttribute('data-breeze-scrollbar', escondida(el) ? 'none' : '')
          vistos.add(el)
          if (el === document.body) espelhar(el, escondida(el) ? 'none' : '')
        }
      })
      document.querySelectorAll('[data-breeze-scrollbar]').forEach(el => {
        if (!vistos.has(el) && el !== document.documentElement) el.removeAttribute('data-breeze-scrollbar')
      })
      if (!vistos.has(document.body) || !ehAlvo(document.body)) limparRaiz()
    }

    // rAF duplo: dá tempo ao Breeze de inserir as regras das classes novas
    function agendar() {
      if (agendado) return
      agendado = true
      requestAnimationFrame(() => requestAnimationFrame(varrer))
    }

    new MutationObserver(agendar).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    })
    global.addEventListener('resize', agendar, { passive: true }) // variantes md:/lg: …
    global.addEventListener('load', agendar)
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', agendar)
    else agendar()

    return { varrer }
  }

  function criar(opcoes) {
    const cfg = Object.assign({}, PADROES, opcoes)
    let motor = null
    return {
      nome: 'scrollbar',
      versao: VERSAO,
      setup(ctx) {
        const prefixo = (ctx.config && ctx.config.prefix) || ''
        // Se o Breeze já aplicou o prefixo (use() depois do init), aplicamo-lo nós.
        const fixas = (ctx.config && ctx.config.classesFixas) || {}
        const jaPrefixado = prefixo && prefixo + 'block' in fixas
        const nome = n => (jaPrefixado ? prefixo + n : n)

        Object.keys(CLASSES).forEach(n => ctx.addFixedClass(nome(n), CLASSES[n]))
        Object.keys(MAPEAMENTOS).forEach(p => ctx.addMapping(nome(p), MAPEAMENTOS[p]))

        if (typeof document === 'undefined') return
        injectarEstilos(cfg)
        if (!motor) motor = iniciarMotor(cfg, prefixo)

        // use() depois do init: reprocessa os elementos já existentes
        if (global.BreezeCSS && typeof global.BreezeCSS.processar === 'function') {
          Promise.resolve().then(() => global.BreezeCSS.processar())
        }
      },
      actualizar() {
        if (motor) motor.varrer()
      }
    }
  }

  const plugin = Object.assign(criar(), { criar, versao: VERSAO })
  global.BreezeScrollbar = plugin
  if (typeof module !== 'undefined' && module.exports) module.exports = plugin
})(typeof window !== 'undefined' ? window : globalThis)


;/*!
 * BreezePreloader v1.6.0 — plugin "preloader" para o BreezeCSS (>= 2.2)
 *
 * Mostra um ecrã de carregamento enquanto a página (ou um elemento) não está pronto.
 *   • no <body> / <html> → cobre a página inteira e desaparece sozinho quando a
 *     página termina de carregar (evento load), respeitando um tempo mínimo.
 *   • num elemento normal → cobre só esse elemento (fica dentro dele, em absolute)
 *     e desaparece quando a classe "preloader" for removida ou via API.
 *
 * O plugin cria o overlay sozinho — não é preciso HTML extra. Enquanto está visível
 * bloqueia o scroll da página.
 *
 * Uso (o plugin tem de ser registado antes do DOMContentLoaded, que é quando o
 * BreezeCSS arranca e lê window.BreezeConfig):
 *   <script src="breeze_bundle.js"></script>
 *   <script>
 *     BreezePreloader.iniciar()   // opcional mas recomendado: cria o overlay logo que o
 *                                 // <body> existe, antes do primeiro desenho (sem flash).
 *                                 // Sem isto o overlay só aparece quando o Breeze arranca.
 *                                 // Com prefixo no Breeze: BreezePreloader.iniciar('bz-')
 *     window.BreezeConfig = { plugins: [BreezePreloader] }
 *   </script>
 *
 *   <body class="preloader">                                  anel, desaparece no load
 *   <body class="preloader preloader-dots preloader-lg">
 *   <body class="preloader preloader-bg[#0f172a] preloader-color[#fff] preloader-min[800ms]">
 *   <div class="preloader preloader-bar">…</div>               só neste elemento (manual)
 *
 * Classes
 *   preloader                       activa o preloader (obrigatória)
 *   preloader-ring|dots|bars|pulse|bar|orbit   animação (por omissão: ring)
 *   preloader-sm|md|lg|xl           tamanho (24 / 40 / 56 / 80 px) — ou preloader-size[64px]
 *   preloader-color[#3b82f6]        cor da animação
 *   preloader-bg[#fff]              cor de fundo do overlay (aceita gradientes)
 *   preloader-min[400ms]            tempo mínimo visível (evita piscar em páginas rápidas)
 *   preloader-max[10000ms]          tempo máximo de segurança (0 = sem limite)
 *   preloader-words-speed[750ms]    intervalo de troca das palavras (padrão: 1250ms)
 *   preloader-duration[400ms]       duração da saída — ou preloader-instant (0)
 *   transição de saída (por omissão: preloader-fade):
 *     preloader-fade|blur|zoom|cinematic          desvanecem (com blur / zoom / zoom+blur)
 *     preloader-curtain|curtain-down              sobem / descem como cortina
 *     preloader-slide-left|slide-right            deslizam para o lado
 *     preloader-iris|wipe|corner                  recortam (círculo que fecha / varrimento / canto)
 *     (em elementos, curtain* e slide-* usam fade)
 *   preloader-z[99999]              z-index
 *   preloader-manual                não desaparece sozinho no load (só por API / remover a classe)
 *   Variantes do Breeze funcionam: md:preloader-lg, dark:preloader-bg[#000]…
 *   Nota: o fundo/cor personalizados só se aplicam depois de o Breeze processar as
 *   classes (1–2 frames); até lá o overlay usa as cores por omissão (claro/escuro
 *   conforme o sistema). Para evitar qualquer diferença, defina as cores por omissão
 *   com BreezePreloader.criar({ fundo, cor }).
 *
 * Extras para o programador
 *   • API (el = elemento ou seletor CSS; sem argumento = <body>):
 *       mostrar(el)  ocultar(el, imediato?)  alternar(el, ativo?)  estado(el)  remover(el)
 *     'ocultar' (alias: esconder) com imediato=true salta a animação de saída;
 *     'estado' devolve { visivel, pagina, tipo } ou null; 'remover' liberta o overlay.
 *   • evento 'breeze:preloader' no elemento: e.detail = { estado: 'visivel' | 'oculto' }
 *   • atributos: o elemento recebe aria-busy="true" enquanto carrega e
 *     data-preloader="done" quando termina; o overlay tem role="status".
 *   • BreezePreloader.criar({ cor, fundo, tamanho, z, minimo, fade, maximo })
 *     altera os valores por omissão
 *   • prefers-reduced-motion: sem desvanecimento e animações mais lentas.
 *
 * Nota: um preloader em elemento (não página) pode pôr "position: relative" no
 * elemento se ele for static (é revertido no fim).
 */
(function (global) {
  'use strict'

  const VERSAO = '1.6.0'
  const PADROES = { cor: '#3b82f6', fundo: '', tamanho: 40, z: 99999, minimo: 400, fade: 400, maximo: 10000 }
  const TIPOS = ['ring', 'dots', 'bars', 'pulse', 'bar', 'orbit', 'speeder', 'words']
  const SAIDAS = ['fade', 'curtain', 'curtain-down', 'slide-left', 'slide-right', 'zoom', 'blur', 'iris', 'wipe', 'corner', 'cinematic']

  // Nota: o Breeze separa as declarações por ";" — não usar ";" dentro de valores.
  const CLASSES = {
    preloader: '--preloader-on: 1',
    'preloader-ring': '--preloader-type: ring',
    'preloader-dots': '--preloader-type: dots',
    'preloader-bars': '--preloader-type: bars',
    'preloader-pulse': '--preloader-type: pulse',
    'preloader-bar': '--preloader-type: bar',
    'preloader-sm': '--preloader-size: 24px',
    'preloader-md': '--preloader-size: 40px',
    'preloader-lg': '--preloader-size: 56px',
    'preloader-xl': '--preloader-size: 80px',
    'preloader-manual': '--preloader-manual: 1',
    'preloader-target[page]': '--preloader-target: page',
    'preloader-target[local]': '--preloader-target: local',
    'preloader-instant': '--preloader-fade: 0ms',
    'preloader-orbit': '--preloader-type: orbit',
    'preloader-speeder': '--preloader-type: speeder',
    'preloader-words': '--preloader-type: words',
    'preloader-fade': '--preloader-exit: fade',
    'preloader-curtain': '--preloader-exit: curtain',
    'preloader-cinematic': '--preloader-exit: cinematic',
    'preloader-curtain-down': '--preloader-exit: curtain-down',
    'preloader-slide-left': '--preloader-exit: slide-left',
    'preloader-slide-right': '--preloader-exit: slide-right',
    'preloader-zoom': '--preloader-exit: zoom',
    'preloader-blur': '--preloader-exit: blur',
    'preloader-iris': '--preloader-exit: iris',
    'preloader-wipe': '--preloader-exit: wipe',
    'preloader-corner': '--preloader-exit: corner'
  }

  // Valores arbitrários: preloader-color[#f00] → --preloader-color: #f00
  const MAPEAMENTOS = {
    'preloader-color': '--preloader-color',
    'preloader-bg': '--preloader-bg',
    'preloader-size': '--preloader-size',
    'preloader-min': '--preloader-min',
    'preloader-max': '--preloader-max',
    'preloader-duration': '--preloader-fade',
    'preloader-words-speed': '--preloader-words-speed',
    'preloader-z': '--preloader-z'
  }

  // Efeitos de saída: tr = transição (t = duração), de = estado inicial (opcional), para = estado final.
  // As que deslocam o overlay para fora (curtain*, slide-*) caem para fade em preloaders de elemento.
  const SUAVE = 'cubic-bezier(.76,0,.24,1)'
  const FX = {
    fade: { tr: t => 'opacity ' + t + ' ease', para: { opacity: '0' } },
    curtain: { tr: t => 'transform ' + t + ' ' + SUAVE, para: { transform: 'translateY(-101%)' } },
    'curtain-down': { tr: t => 'transform ' + t + ' ' + SUAVE, para: { transform: 'translateY(101%)' } },
    'slide-left': { tr: t => 'transform ' + t + ' ' + SUAVE, para: { transform: 'translateX(-101%)' } },
    'slide-right': { tr: t => 'transform ' + t + ' ' + SUAVE, para: { transform: 'translateX(101%)' } },
    zoom: { tr: t => 'opacity ' + t + ' ease,transform ' + t + ' ease', para: { opacity: '0', transform: 'scale(1.6)' } },
    blur: { tr: t => 'opacity ' + t + ' ease,filter ' + t + ' ease', para: { opacity: '0', filter: 'blur(24px)' } },
    cinematic: { tr: t => 'opacity ' + t + ' ease,transform ' + t + ' ease,filter ' + t + ' ease', para: { opacity: '0', transform: 'scale(1.06)', filter: 'blur(12px)' } },
    iris: { tr: t => 'clip-path ' + t + ' ' + SUAVE, de: { 'clip-path': 'circle(150% at 50% 50%)' }, para: { 'clip-path': 'circle(0% at 50% 50%)' } },
    wipe: { tr: t => 'clip-path ' + t + ' ' + SUAVE, de: { 'clip-path': 'inset(0 0 0 0)' }, para: { 'clip-path': 'inset(0 0 0 100%)' } },
    corner: { tr: t => 'clip-path ' + t + ' ' + SUAVE, de: { 'clip-path': 'polygon(0 0,100% 0,100% 100%,0 100%)' }, para: { 'clip-path': 'polygon(100% 0,100% 0,100% 0,100% 0)' } }
  }
  const DESLOCA = /^(curtain|curtain-down|slide-left|slide-right)$/

  // Marcação interna de cada animação (constantes — sem conteúdo do utilizador)
  const HTML = {
    ring: '<i class="bpl bpl-ring"></i>',
    dots: '<i class="bpl bpl-dots"><i></i><i></i><i></i></i>',
    bars: '<i class="bpl bpl-bars"><i></i><i></i><i></i><i></i><i></i></i>',
    pulse: '<i class="bpl bpl-pulse"><i></i></i>',
    bar: '<i class="bpl bpl-bar"><i></i></i>',
    orbit: '<i class="bpl bpl-orbit"><i></i></i>',
    // Adaptado de Uiverse.io por anand_4957 — https://uiverse.io/anand_4957
    speeder: '<span class="bpl bpl-speeder"><span class="bpl-runner"><span class="bpl-tail"><i></i><i></i><i></i><i></i></span><span class="bpl-base"><i></i><span class="bpl-face"></span></span></span><span class="bpl-fazers"><i></i><i></i><i></i><i></i></span></span>',
    // Adaptado de Uiverse.io por kennyotsu — https://uiverse.io/kennyotsu
    words: '<span class="bpl bpl-words"><span class="bpl-word-label">loading</span><span class="bpl-word-viewport"></span></span>'
  }

  const ESTILO =
    '[data-breeze-preloader] .bpl{position:relative;display:flex;align-items:center;justify-content:center;font-style:normal;color:var(--pl-c);width:var(--pl-s);height:var(--pl-s)}' +
    '[data-breeze-preloader] .bpl>i{display:block;font-style:normal}' +
    '.bpl-ring{box-sizing:border-box;border:calc(var(--pl-s)*.1) solid transparent;border-top-color:currentColor;border-right-color:currentColor;border-radius:50%;animation:bpl-rot .8s linear infinite}' +
    '.bpl-dots{gap:calc(var(--pl-s)*.12)}' +
    '.bpl-dots>i{width:calc(var(--pl-s)*.22);height:calc(var(--pl-s)*.22);border-radius:50%;background:currentColor;animation:bpl-dot 1.2s ease-in-out infinite both}' +
    '.bpl-dots>i:nth-child(1){animation-delay:-.32s}.bpl-dots>i:nth-child(2){animation-delay:-.16s}' +
    '.bpl-bars{display:flex!important;flex-direction:row;gap:calc(var(--pl-s)*.08);align-items:center;justify-content:center;min-height:var(--pl-s)}' +
    '.bpl-bars>i{display:block;flex:none;width:calc(var(--pl-s)*.12);height:85%;min-height:8px;background:currentColor;border-radius:9999px;transform-origin:center;animation:bpl-bar 1s ease-in-out infinite}' +
    '.bpl-bars>i:nth-child(1){animation-delay:-1s}.bpl-bars>i:nth-child(2){animation-delay:-.9s}.bpl-bars>i:nth-child(3){animation-delay:-.8s}' +
    '.bpl-bars>i:nth-child(4){animation-delay:-.7s}.bpl-bars>i:nth-child(5){animation-delay:-.6s}' +
    '.bpl-pulse>i{position:absolute;inset:0;border-radius:50%;background:currentColor;animation:bpl-pulse 1.2s ease-out infinite}' +
    '[data-breeze-preloader] .bpl-bar{width:calc(var(--pl-s)*4);height:max(3px,calc(var(--pl-s)*.1));border-radius:9999px;overflow:hidden}' +
    '.bpl-bar::before{content:"";position:absolute;inset:0;background:currentColor;opacity:.2}' +
    '.bpl-bar>i{position:absolute;top:0;bottom:0;left:0;width:40%;border-radius:inherit;background:currentColor;animation:bpl-slide 1.2s ease-in-out infinite}' +
    '.bpl-orbit::before,.bpl-orbit>i{content:"";position:absolute;inset:0;box-sizing:border-box;border-radius:50%;border:calc(var(--pl-s)*.07) solid transparent;border-top-color:currentColor;border-left-color:currentColor;animation:bpl-rot 1s linear infinite}' +
    '[data-breeze-preloader] .bpl-orbit>i{inset:23%;opacity:.65;animation-duration:.75s;animation-direction:reverse}' +
    /* Uiverse.io by anand_4957 — adaptação isolada para o BreezePreloader */
    '.bpl-speeder{width:220px!important;height:130px!important;max-width:90vw;overflow:hidden;position:relative;flex:none}' +
    '.bpl-runner{position:absolute;left:50%;top:48%;width:110px;height:20px;transform:translate(-50%,-50%);animation:bpl-speeder .4s linear infinite}' +
    '.bpl-tail{position:absolute;left:60px;top:-19px;width:35px;height:5px;border-radius:2px 10px 1px 0;background:currentColor}' +
    '.bpl-tail>i{position:absolute;left:0;top:0;width:30px;height:1px;background:currentColor;animation:bpl-fazer .4s linear infinite}' +
    '.bpl-tail>i:nth-child(2){top:3px;animation-duration:.3s;animation-delay:-.1s}.bpl-tail>i:nth-child(3){top:1px;animation-duration:.5s;animation-delay:-.2s}.bpl-tail>i:nth-child(4){top:4px;animation-duration:.7s;animation-delay:-.3s}' +
    '.bpl-base>i{position:absolute;left:0;top:0;width:0;height:0;border-top:6px solid transparent;border-right:100px solid currentColor;border-bottom:6px solid transparent}' +
    '.bpl-base>i::before{content:"";position:absolute;right:-110px;top:-16px;width:22px;height:22px;border-radius:50%;background:currentColor}' +
    '.bpl-base>i::after{content:"";position:absolute;right:-98px;top:-16px;border-right:55px solid currentColor;border-bottom:16px solid transparent}' +
    '.bpl-face{position:absolute;right:-25px;top:-15px;width:20px;height:12px;background:currentColor;border-radius:20px 20px 0 0;transform:rotate(-40deg)}' +
    '.bpl-face::after{content:"";position:absolute;right:4px;top:7px;width:12px;height:12px;background:currentColor;transform:rotate(40deg);border-radius:0 0 0 2px}' +
    '.bpl-fazers{position:absolute;inset:0;overflow:hidden;pointer-events:none}.bpl-fazers>i{position:absolute;left:100%;width:20%;height:2px;background:currentColor;animation:bpl-fazer-long .7s linear infinite}' +
    '.bpl-fazers>i:nth-child(1){top:20%;animation-delay:-.5s}.bpl-fazers>i:nth-child(2){top:40%;animation-duration:.8s;animation-delay:-.2s}.bpl-fazers>i:nth-child(3){top:60%;animation-duration:.6s}.bpl-fazers>i:nth-child(4){top:80%;animation-duration:.5s;animation-delay:-.3s}' +
    '@keyframes bpl-speeder{0%,100%{transform:translate(-50%,-50%) rotate(0)}25%{transform:translate(calc(-50% - 2px),calc(-50% + 2px)) rotate(1deg)}75%{transform:translate(calc(-50% + 2px),calc(-50% - 2px)) rotate(-1deg)}}' +
    '@keyframes bpl-fazer{to{transform:translateX(-100px);opacity:0}}@keyframes bpl-fazer-long{to{left:-30%;opacity:0}}' +
    /* Uiverse.io by kennyotsu — adaptação isolada para o BreezePreloader */
    '.bpl-words{width:auto!important;min-width:220px;height:60px!important;display:flex;gap:6px;align-items:center;justify-content:center;font:500 24px/40px system-ui,sans-serif;white-space:nowrap}' +
    '.bpl-word-label{color:var(--pl-c);opacity:.6}.bpl-word-viewport{position:relative;display:block;height:40px;overflow:hidden;min-width:112px}' +
    '.bpl-word-viewport::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,var(--pl-bg) 0%,transparent 28%,transparent 72%,var(--pl-bg) 100%)}' +
    '.bpl-word{display:block;height:40px;line-height:40px;color:var(--pl-c)}' +
    '.bpl-word-column{display:block;position:relative;will-change:transform}' +
    
    '@keyframes bpl-rot{to{transform:rotate(360deg)}}' +
    '@keyframes bpl-dot{0%,80%,100%{transform:scale(0);opacity:.4}40%{transform:scale(1);opacity:1}}' +
    '@keyframes bpl-bar{0%,40%,100%{transform:scaleY(.3)}20%{transform:scaleY(1)}}' +
    '@keyframes bpl-pulse{0%{transform:scale(0);opacity:1}100%{transform:scale(1);opacity:0}}' +
    '@keyframes bpl-slide{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}' +
    '@media (prefers-reduced-motion:reduce){[data-breeze-preloader] .bpl,[data-breeze-preloader] .bpl *{animation-duration:2.4s!important}}'

  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  // "400ms" | "0.4s" | "400" → milissegundos (ou omissão se vazio/inválido)
  function parseTempo(s, omissao) {
    const m = /^(\d*\.?\d+)\s*(ms|s)?$/.exec(String(s || '').trim())
    if (!m) return omissao
    return Math.round(parseFloat(m[1]) * (m[2] === 's' ? 1000 : 1))
  }

  // ---------------------------------------------------------------- motor
  function iniciarMotor(cfg, prefixo) {
    const nomeBase = esc(prefixo + 'preloader')
    const reToken = new RegExp('(^|:)' + nomeBase + '!?$') // aceita variantes (md:preloader)
    const reSimples = new RegExp('^' + nomeBase + '!?$') // só a classe pura (criação precoce)
    const alvos = new Map() // elemento → estado
    const feitos = new WeakSet() // elementos já concluídos (a classe continua lá)
    const hosts = new WeakSet()
    let agendado = false
    let bloqueios = 0
    let overflowAnterior = ''

    // --preloader-on não herda: senão todos os filhos de um <body class="preloader">
    // seriam tratados como alvos.
    let registada = false
    try {
      if (global.CSS && typeof global.CSS.registerProperty === 'function') {
        global.CSS.registerProperty({ name: '--preloader-on', syntax: '<number>', inherits: false, initialValue: '0' })
        registada = true
      }
    } catch (e) {
      registada = !!(e && e.name === 'InvalidModificationError') // já registada
    }

    const estilo = document.createElement('style')
    estilo.setAttribute('data-breeze-preloader-css', '')
    estilo.textContent = ESTILO
    ;(document.head || document.documentElement).appendChild(estilo)

    const reduzMovimento = () => global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    const escuro = () => global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches
    const ePagina = el => {
      // Suporte imediato, mesmo antes de o motor CSS processar as classes.
      // O alvo explícito tem precedência sobre a localização no DOM.
      if (el.classList.contains(prefixo + 'preloader-target[page]')) return true
      if (el.classList.contains(prefixo + 'preloader-target[local]')) return false
      const alvo = getComputedStyle(el).getPropertyValue('--preloader-target').trim()
      if (alvo === 'page') return true
      if (alvo === 'local') return false
      return el === document.body || el === document.documentElement
    }
    const carregada = () => document.readyState === 'complete'

    function temToken(el, re) {
      for (const c of el.classList) if (re.test(c)) return true
      return false
    }

    function ehAlvo(el) {
      if (!temToken(el, reToken)) return false
      if (!registada) return true
      return parseFloat(getComputedStyle(el).getPropertyValue('--preloader-on')) > 0
    }

    // preloader-words[uma,duas,tres] é interpretado directamente pelo motor.
    // Não passa pelo parser CSS: vírgulas e palavras são dados, não declarações CSS.
    function lerPalavras(el) {
      const inicio = prefixo + 'preloader-words['
      for (const token of el.classList) {
        const base = token.split(':').pop()
        if (!base.startsWith(inicio) || !base.endsWith(']')) continue
        const palavras = base.slice(inicio.length, -1).split(',')
          .map(p => p.trim().replace(/_/g, ' ')).filter(Boolean).slice(0, 20)
        if (palavras.length) return palavras.map(p => p.slice(0, 80))
      }
      return ['buttons', 'forms', 'switches', 'cards']
    }

    // Uiverse.io by kennyotsu — https://uiverse.io/kennyotsu
    // Adaptação: palavras e velocidade dinâmicas; temporizador por passo,
    // em vez de keyframes fixos que falham com listas de comprimento variável.
    function lerVelocidade(el, valorCss) {
      // Lê directamente a classe para funcionar também antes de o Breeze
      // gerar a regra CSS (por exemplo, na demo ao alterar a velocidade).
      const inicio = prefixo + 'preloader-words-speed['
      let valor = valorCss
      for (const token of el.classList) {
        const base = token.split(':').pop()
        if (base.startsWith(inicio) && base.endsWith(']')) {
          valor = base.slice(inicio.length, -1)
          break
        }
      }
      return Math.max(150, Math.min(30000, parseTempo(valor, 1250)))
    }

    function configurarPalavras(el, a, palavras, velocidade) {
      if (a.animacaoPalavras) { a.animacaoPalavras.cancel(); a.animacaoPalavras = null }
      const viewport = a.host.querySelector('.bpl-word-viewport')
      if (!viewport) return
      viewport.replaceChildren()
      const lista = palavras.concat(palavras[0])
      const coluna = document.createElement('span')
      coluna.className = 'bpl-word-column'
      lista.forEach(p => {
        const span = document.createElement('span')
        span.className = 'bpl-word'
        span.textContent = p
        coluna.appendChild(span)
      })
      viewport.appendChild(coluna)
      const largura = Math.max(112, ...palavras.map(p => p.length * 14 + 14))
      viewport.style.width = Math.min(largura, 800) + 'px'
      if (palavras.length < 2 || reduzMovimento()) return

      const passo = 40
      const transicao = Math.min(380, Math.max(90, velocidade * 0.28))
      let indice = 0
      let timer = null
      let reset = null
      let parado = false
      function avancar() {
        if (parado || !coluna.isConnected) return
        indice++
        coluna.style.transition = 'transform ' + transicao + 'ms cubic-bezier(.22,.75,.25,1)'
        coluna.style.transform = 'translateY(-' + (indice * passo) + 'px)'
        if (indice === palavras.length) {
          reset = setTimeout(() => {
            if (parado) return
            coluna.style.transition = 'none'
            coluna.style.transform = 'translateY(0px)'
            indice = 0
            // Forçar o estilo inicial para que a próxima transição anime.
            void coluna.offsetHeight
          }, transicao + 20)
        }
        timer = setTimeout(avancar, velocidade)
      }
      timer = setTimeout(avancar, velocidade)
      a.animacaoPalavras = { cancel() {
        parado = true
        clearTimeout(timer)
        clearTimeout(reset)
      } }
    }

    function lerConfig(el, local) {
      const cs = getComputedStyle(el)
      const v = n => cs.getPropertyValue(n).trim()
      const tipo = v('--preloader-type')
      return {
        tipo: TIPOS.indexOf(tipo) >= 0 ? tipo : (Array.from(el.classList).some(c => c.includes('preloader-words[')) ? 'words' : 'ring'),
        palavras: lerPalavras(el),
        velocidadePalavras: lerVelocidade(el, v('--preloader-words-speed')),
        tamanho: v('--preloader-size') || cfg.tamanho + 'px',
        cor: v('--preloader-color') || cfg.cor,
        fundo: v('--preloader-bg') || cfg.fundo || (escuro() ? '#0b0f19' : '#ffffff'),
        z: v('--preloader-z') || (local ? '10' : String(cfg.z)),
        minimo: parseTempo(v('--preloader-min'), cfg.minimo),
        maximo: parseTempo(v('--preloader-max'), cfg.maximo),
        fade: reduzMovimento() ? 0 : parseTempo(v('--preloader-fade'), cfg.fade),
        saida: SAIDAS.indexOf(v('--preloader-exit')) >= 0 ? v('--preloader-exit') : 'fade',
        manual: v('--preloader-manual') === '1'
      }
    }

    function configurar(el, a) {
      if (a.saindo) return
      const c = lerConfig(el, a.local)
      const prev = a.c
      a.c = c
      if (prev && JSON.stringify(prev) === JSON.stringify(c)) return
      a.host.style.cssText =
        'position:' + (a.local ? 'absolute' : 'fixed') + ';left:0;top:0;right:0;bottom:0;display:flex;align-items:center;' +
        'justify-content:center;margin:0;padding:0;box-sizing:border-box;opacity:1;' +
        (a.local ? 'border-radius:inherit;' : '') +
        'background:' + c.fundo + ';z-index:' + c.z + ';--pl-s:' + c.tamanho + ';--pl-c:' + c.cor + ';--pl-bg:' + c.fundo
      if (a.tipo !== c.tipo) {
        a.tipo = c.tipo
        a.host.innerHTML = HTML[c.tipo] // marcação constante, sem dados do utilizador
      }
      if (c.tipo === 'words') configurarPalavras(el, a, c.palavras, c.velocidadePalavras)
      armarMax(el, a)
    }

    function armarMax(el, a) {
      clearTimeout(a.maxTimer)
      if (a.local || a.forcado || a.c.manual || a.c.maximo <= 0 || a.saindo) return
      const resta = Math.max(a.c.maximo - (Date.now() - a.inicio), 0)
      a.maxTimer = setTimeout(() => esconder(el, a, true), resta)
    }

    function bloquear() {
      const de = document.documentElement
      if (bloqueios++ === 0) {
        overflowAnterior = de.style.overflow
        de.style.overflow = 'hidden'
      }
    }

    function desbloquear() {
      if (bloqueios > 0 && --bloqueios === 0) document.documentElement.style.overflow = overflowAnterior
    }

    function emitir(el, estado) {
      el.dispatchEvent(new CustomEvent('breeze:preloader', { detail: { estado } }))
    }

    function registar(el, forcado) {
      const local = !ePagina(el)
      const host = document.createElement('div')
      host.setAttribute('data-breeze-preloader', '')
      host.setAttribute('role', 'status')
      host.setAttribute('aria-live', 'polite')
      host.setAttribute('aria-label', 'A carregar')
      hosts.add(host)
      const a = {
        host, local, forcado: !!forcado, c: null, tipo: '', inicio: Date.now(),
        pronto: !!forcado, saindo: false, concluido: false,
        posRestaurar: false, posInline: '', minTimer: 0, maxTimer: 0, fimTimer: 0
      }
      if (local) {
        if (getComputedStyle(el).position === 'static') {
          a.posRestaurar = true
          a.posInline = el.style.position
          el.style.position = 'relative'
        }
      } else {
        bloquear()
      }
      alvos.set(el, a)
      configurar(el, a)
      if (local) el.appendChild(host)
      else (document.body || document.documentElement).appendChild(host)
      el.setAttribute('aria-busy', 'true')
      emitir(el, 'visivel')
      return a
    }

    function destruir(el, a) {
      clearTimeout(a.minTimer)
      clearTimeout(a.maxTimer)
      clearTimeout(a.fimTimer)
      if (a.animacaoPalavras) a.animacaoPalavras.cancel()
      a.host.remove()
      alvos.delete(el)
      if (a.local) {
        if (a.posRestaurar) el.style.position = a.posInline
      } else {
        desbloquear()
      }
      el.removeAttribute('aria-busy')
      if (a.concluido) {
        feitos.add(el)
        el.setAttribute('data-preloader', 'done')
      } else {
        el.removeAttribute('data-preloader')
      }
      emitir(el, 'oculto')
    }

    function esconder(el, a, concluido, instantaneo) {
      if (a.saindo) return
      a.saindo = true
      a.concluido = !!concluido
      clearTimeout(a.minTimer)
      clearTimeout(a.maxTimer)
      const fade = instantaneo ? 0 : a.c ? a.c.fade : cfg.fade
      const hs = a.host.style
      hs.pointerEvents = 'none'
      if (fade <= 0) {
        destruir(el, a)
        return
      }
      const pedida = a.c ? a.c.saida : 'fade'
      const fx = FX[a.local && DESLOCA.test(pedida) ? 'fade' : pedida] || FX.fade
      const aplicar = o => Object.keys(o).forEach(k => {
        hs.setProperty(k, o[k])
        if (k === 'clip-path') hs.setProperty('-webkit-clip-path', o[k])
      })
      if (fx.de) {
        aplicar(fx.de)
        void a.host.offsetWidth // fixa o estado inicial antes de animar
      }
      hs.transition = fx.tr(fade + 'ms')
      requestAnimationFrame(() => aplicar(fx.para))
      a.fimTimer = setTimeout(() => destruir(el, a), fade + 60)
    }

    // Esconde um preloader de página assim que a página carregou e o mínimo passou
    function tentarEsconder(el, a) {
      if (a.saindo || !a.pronto || a.local || a.forcado || a.c.manual || !carregada()) return
      const resta = a.c.minimo - (Date.now() - a.inicio)
      if (resta > 0) {
        clearTimeout(a.minTimer)
        a.minTimer = setTimeout(() => tentarEsconder(el, a), resta)
        return
      }
      esconder(el, a, true)
    }

    // Criação precoce (síncrona): inclui divs com target[page], sem esperar pelo Breeze
    function rapido() {
      if (!document.body) return
      ;[document.documentElement, document.body, ...document.querySelectorAll('[class*="preloader-target"]')].forEach(el => {
        if (!alvos.has(el) && !feitos.has(el) && temToken(el, reSimples) && ePagina(el)) registar(el, false)
      })
    }

    function varrer() {
      agendado = false
      if (!document.body) return
      document.querySelectorAll('[class*="preloader"]').forEach(el => {
        const a = alvos.get(el)
        const activo = ehAlvo(el)
        if (activo && !a && !feitos.has(el)) {
          const nova = registar(el, false)
          nova.pronto = true
        } else if (activo && a) {
          if (!a.saindo) {
            if (a.local === ePagina(el)) {
              destruir(el, a)
              const nova = registar(el, false)
              nova.pronto = true
              tentarEsconder(el, nova)
              return
            }
            configurar(el, a)
            a.pronto = true
          }
        } else if (!activo) {
          feitos.delete(el)
          if (!a) el.removeAttribute('data-preloader')
          else if (!a.forcado) esconder(el, a, false)
        }
      })
      alvos.forEach((a, el) => {
        if (!el.isConnected) destruir(el, a)
        else tentarEsconder(el, a)
      })
    }

    const nosso = n => n.nodeType === 1 && hosts.has(n)
    // rAF duplo: dá tempo ao Breeze de inserir as regras das classes novas
    function agendar(mutacoes) {
      if (mutacoes && mutacoes.length) {
        rapido()
        if (mutacoes.every(m => (m.target.nodeType === 1 && m.target.closest('[data-breeze-preloader]')) ||
            (m.type === 'childList' && [].every.call(m.addedNodes, nosso) && [].every.call(m.removedNodes, nosso)))) return
      }
      if (agendado) return
      agendado = true
      requestAnimationFrame(() => requestAnimationFrame(varrer))
    }

    global.addEventListener('load', () => {
      varrer()
    })
    new MutationObserver(agendar).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    })
    rapido()
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => agendar())
    else agendar()

    // ---- API pública
    function mostrar(el) {
      el = el || document.body
      if (!el) return
      const a = alvos.get(el)
      if (a && !a.saindo) return
      if (a) destruir(el, a)
      feitos.delete(el)
      registar(el, true) // forcado = manual: só desaparece por esconder()
    }

    function esconderApi(el, instantaneo) {
      const a = el && alvos.get(el)
      if (!a) return false
      esconder(el, a, true, instantaneo)
      return true
    }

    function estado(el) {
      const a = el && alvos.get(el)
      if (a) return { visivel: !a.saindo, pagina: !a.local, tipo: a.tipo }
      // já ocultado mas ainda marcado (a classe continua no elemento)
      return el && feitos.has(el) ? { visivel: false, pagina: ePagina(el), tipo: '' } : null
    }

    function alternar(el, ativo) {
      const a = el && alvos.get(el)
      if (ativo === undefined) ativo = !(a && !a.saindo)
      if (ativo) mostrar(el)
      else esconderApi(el)
      return ativo
    }

    function remover(el) {
      const a = el && alvos.get(el)
      if (!a) return
      a.concluido = false
      feitos.add(el) // a classe pode continuar no elemento: não recriar
      destruir(el, a)
    }

    return { varrer, mostrar, esconder: esconderApi, estado, alternar, remover }
  }

  // ----------------------------------------------------------------- plugin
  function criar(opcoes) {
    const cfg = Object.assign({}, PADROES, opcoes)
    let motor = null
    // elemento ou seletor CSS; sem argumento = <body>
    const resolver = t => (typeof document === 'undefined' ? null : !t ? document.body : typeof t === 'string' ? document.querySelector(t) : t)
    return {
      nome: 'preloader',
      versao: VERSAO,
      setup(ctx) {
        const prefixo = (ctx.config && ctx.config.prefix) || ''
        // Se o Breeze já aplicou o prefixo (use() depois do init), aplicamo-lo nós.
        const fixas = (ctx.config && ctx.config.classesFixas) || {}
        const jaPrefixado = prefixo && prefixo + 'block' in fixas
        const nome = n => (jaPrefixado ? prefixo + n : n)

        Object.keys(CLASSES).forEach(n => ctx.addFixedClass(nome(n), CLASSES[n]))
        Object.keys(MAPEAMENTOS).forEach(p => ctx.addMapping(nome(p), MAPEAMENTOS[p]))

        if (typeof document === 'undefined') return
        if (!motor) motor = iniciarMotor(cfg, prefixo)

        // use() depois do init: reprocessa os elementos já existentes
        if (global.BreezeCSS && typeof global.BreezeCSS.processar === 'function') {
          Promise.resolve().then(() => global.BreezeCSS.processar())
        }
      },
      actualizar() {
        if (motor) motor.varrer()
      },
      iniciar(prefixo) {
        if (typeof document === 'undefined' || motor) return
        motor = iniciarMotor(cfg, prefixo || '')
      },
      mostrar(t) {
        if (motor) motor.mostrar(resolver(t))
      },
      esconder(t, imediato) {
        return motor ? motor.esconder(resolver(t), imediato) : false
      },
      ocultar(t, imediato) {
        return motor ? motor.esconder(resolver(t), imediato) : false
      },
      alternar(t, ativo) {
        return motor ? motor.alternar(resolver(t), ativo) : false
      },
      estado(t) {
        return motor ? motor.estado(resolver(t)) : null
      },
      remover(t) {
        if (motor) motor.remover(resolver(t))
      }
    }
  }

  const plugin = Object.assign(criar(), { criar, versao: VERSAO })
  global.BreezePreloader = plugin
  if (typeof module !== 'undefined' && module.exports) module.exports = plugin
})(typeof window !== 'undefined' ? window : globalThis)



;/*!
 * BreezeBackgrounds v1.4.0 — integrado no bundle BreezeCSS
 * O plugin fica disponível como window.BreezeBackgrounds.
 * Para o activar, inclui BreezeBackgrounds em BreezeConfig.plugins.
 */
/*!
 * BreezeBackgrounds v1.5.0 — plugin "backgrounds" para o BreezeCSS (>= 2.2)
 *
 * v1.5.0 — dois novos estilos:
 *   • cubo      cubos isométricos animados sobre riscas diagonais (o clássico "cube
 *               background"). O mosaico é um <pattern> que se repete para sempre, por
 *               isso o deslize (SMIL no patternTransform) nunca descobre margens nem
 *               precisa de área extra. escala = tamanho do cubo (1 = cubos de 60px,
 *               como no original); angulo roda as riscas; opacidade = transparência
 *               dos cubos (0.7, como no original).
 *   • estrelas  campo de estrelas em 3 camadas (1/2/3px) que sobem continuamente, cada
 *               uma à sua velocidade (50s/100s/150s por ciclo — parallax, como no
 *               original). O céu é o gradiente radial vindo de baixo:
 *               custom-bg-glow[#321b35] sobre custom-bg-color[#090a0f];
 *               custom-bg-line = cor das estrelas; levels = densidade (80 ≈ o campo
 *               original, 1000 estrelas por 2000×2000px);
 *               custom-bg-anim[pulse] faz as estrelas cintilarem.
 *
 * v1.4.0 — fundos animados (opt-in: sem estas classes os fundos ficam exactamente como antes):
 *   • Qualquer estilo / preset pode ser animado. A animação é SVG/SMIL embutido na própria
 *     imagem de fundo: sem JavaScript por frame, sem canvas, sem elementos extra no HTML.
 *     A animação parte do mesmo desenho do fundo estático (mesma semente, mesmas formas).
 *   • custom-bg-animate           liga a animação, com o movimento que melhor assenta ao estilo
 *   • custom-bg-anim[tipos]       escolhe o(s) movimento(s); combinam-se com "_" (= espaço):
 *       drift     desloca o desenho numa trajectória suave e orgânica
 *                 (aurora: cada mancha de cor flutua à sua maneira)
 *       rotate    balanço angular lento em torno do centro (custom-bg-center)
 *       breathe   zoom lento (aproxima / afasta) em torno do centro
 *       pulse     linhas alternadas “respiram” em opacidade; pontos e quadrados cintilam;
 *                 as manchas da aurora pulsam
 *       none      desliga (útil em variantes, p.ex. md:custom-bg-anim[none])
 *   • custom-bg-anim-speed[1]     multiplicador de velocidade  (0.1–5)
 *   • custom-bg-anim-amount[1]    multiplicador de amplitude   (0–2.5)
 *     Ex.:  <section class="custom-bg[topo] custom-bg-animate">
 *           <section class="custom-bg[espiral] custom-bg-anim[rotate_pulse] custom-bg-anim-speed[0.6]">
 *   • Respeita prefers-reduced-motion (mostra o fundo estático) e, para poupar CPU/GPU, volta
 *     à versão estática enquanto o elemento está fora do ecrã.
 *     Desactivar o primeiro: BreezeBackgrounds.criar({ respeitarMovimentoReduzido: false })
 *   • Presets próprios: novas chaves  animacao ('drift pulse'), animar (true), velocidade, amplitude.
 *   • API: BreezeBackgrounds.gerar(bruto, w, h, { animar: false }) devolve sempre a versão estática.
 *   • Custo: a imagem é redesenhada a cada frame pelo browser. Estilos com muito traço
 *     (marmore, colmeia, raios, grelha) pesam mais — nesses convém baixar levels ou usar pulse
 *     (que não obriga a gerar área extra) em vez de drift/rotate.
 *
 * v1.3.0 — fundos mais variados:
 * v1.3.0 — fundos mais variados:
 *   • Novos estilos de linhas: colmeia, celulas, agata, dunas, raios.
 *   • Novos modos que não são linhas:
 *       pontos   meio-tom (halftone) — pontos que crescem e encolhem com o ruído
 *       mosaico  grelha de quadrados com tons variáveis (mapa de calor / pixel-art)
 *       aurora   manchas de cor difusas em gradiente, sem linhas
 *   • Os parâmetros existentes aplicam-se: levels = nº de células do longo lado
 *     (pontos, mosaico), width = tamanho dos pontos/quadrados, line = cor principal
 *     (em aurora define a família de cores), angle = direcção (pontos) ou
 *     rotação de matiz em graus (aurora).
 *
 * v1.2.0:
 *   • Zona limpa central removida — as linhas cobrem agora todo o fundo,
 *     sem máscara nem “buraco” ao centro.
 *   • Preset ilhas removido (ficou igual ao topo sem a zona limpa).
 *   • custom-bg-clear removido; custom-bg-center mantém-se apenas para
 *     posicionar os estilos radiais (ripples, espiral) e o brilho opt-in.
 *
 * v1.1.0:
 *   • O brilho central (círculo luminoso) deixou de ser aplicado por omissão —
 *     passa a ser opt-in via custom-bg-glow[cor].
 *   • Presets topo-emerald / topo-violet / topo-crimson / topo-mono / topo-light
 *     removidos (todos eram variações do mesmo estilo; ficou o "topo").
 *   • Novos estilos: picos, espiral, grelha, interferencia, marmore.
 *   • Linhas mais presentes (opacidade das traces reforçada).
 *
 * Gera fundos de linhas de contorno (estilo mapa topográfico) de forma
 * procedural, a partir de classes. Sem imagens, sem elementos extra no HTML:
 * o plugin desenha um SVG do tamanho exacto do elemento (regenerado quando ele
 * muda de tamanho) e aplica-o num ::before atrás do conteúdo.
 *
 * Uso (recomendado — antes do BreezeCSS):
 *   <script src="breeze--backgrounds.js"></script>
 *   <script>window.BreezeConfig = { plugins: [BreezeBackgrounds] }</script>
 *   <script src="breeze.min.js"></script>
 *
 * Uso (depois do BreezeCSS já inicializado):
 *   BreezeCSS.use(BreezeBackgrounds)
 *
 *   <div class="custom-bg[topo]">…</div>
 *   <section class="min-h[100vh] custom-bg[waves] custom-bg-color[#003] custom-bg-levels[24]">…</section>
 *
 * Estilos / presets  — custom-bg[nome]
 *   topo            contornos de relevo                  ← por omissão
 *   waves           ondas horizontais
 *   flow            ondas deformadas, em diagonal
 *   ripples         anéis concêntricos a partir do centro
 *   ridges          cristas / veios (contornos de |ruído|)
 *   picos           anéis em torno de vários picos
 *   espiral         redemoinho que roda em torno do centro
 *   grelha          malha orgânica de células arredondadas
 *   interferencia   interferência de duas fontes de ondas
 *   marmore         veios finos e caóticos
 *   colmeia         rede hexagonal deformada
 *   celulas         células tipo Voronoi, com anéis em cada uma
 *   agata           anéis irregulares encaixados, tipo ágata
 *   dunas           cristas paralelas e assimétricas (preset claro)
 *   raios           feixes que irradiam do centro
 *   pontos          meio-tom: pontos de tamanho variável
 *   mosaico         quadrados de tons variáveis
 *   aurora          manchas de cor difusas (gradientes, sem linhas)
 *   cubo            cubos isométricos sobre riscas diagonais
 *   estrelas        campo de estrelas em 3 camadas, com parallax
 *   A classe simples  custom-bg  equivale a  custom-bg[topo].
 *
 * Parâmetros (todos opcionais)
 *   custom-bg-color[#003]        cor base (a escura das bordas). As restantes cores
 *                                são derivadas dela, a menos que as indiques.
 *   custom-bg-glow[#0053cf]      brilho central OPCIONAL — desactivado por omissão;
 *                                custom-bg-glow[none] também força sem brilho
 *   custom-bg-line[#087cff]      cor das linhas principais
 *   custom-bg-line-soft[#0753bd] cor das linhas alternadas (mais discretas)
 *   custom-bg-levels[18]         nº de níveis de contorno (densidade das linhas)
 *   custom-bg-scale[1.4]         tamanho das formas (>1 = formas maiores)
 *   custom-bg-seed[42]           semente: muda a forma, mantém o estilo
 *   custom-bg-width[1.2]         espessura das linhas em px
 *   custom-bg-opacity[0.8]       multiplicador da opacidade das linhas (0–1)
 *   custom-bg-center[50%_53%]    centro dos estilos radiais (ripples, espiral)
 *                                e do brilho, se activo
 *   custom-bg-angle[30]          ângulo em graus (waves / flow / marmore)
 *   Variantes do Breeze funcionam: md:custom-bg[waves], hover:custom-bg-color[#012], …
 *
 * Presets próprios
 *   BreezeBackgrounds.criar({ presets: {
 *     marca: { estilo: 'topo', cor: '#1a0033', niveis: 22, seed: 5 }
 *   } })
 *   // ou, depois de criado:  BreezeBackgrounds.registar('marca', { … })
 *   // chaves do preset: estilo, cor, glow, linha, linhaSuave, niveis, escala, seed,
 *   //                   largura, opacidade, centro ('50% 50%'), angulo
 *
 * Opções gerais:  BreezeBackgrounds.criar({ pseudo: 'before' | 'after' })
 *   (o fundo usa um pseudo-elemento; se já usas ::before no elemento, escolhe 'after')
 *
 * API extra
 *   BreezeBackgrounds.gerar({ name:'topo', color:'#003', … }, largura, altura)
 *     → { svg, css }   (SVG das linhas + declarações CSS completas; funciona em Node)
 *
 * Notas
 *   • O elemento passa a ter position:relative e isolation:isolate (com especificidade 0:
 *     as tuas classes ganham) e o conteúdo fica por cima do fundo.
 *   • Respeita o border-radius do elemento.
 */
(function (global) {
  'use strict'

  const VERSAO = '1.5.0'
  const PADROES = { pseudo: 'before', presets: {}, respeitarMovimentoReduzido: true }

  // Valores por omissão de todos os parâmetros (podem ser alterados por estilo / preset / classe)
  const BASE = {
    estilo: 'topo', cor: '#000824', glow: null, linha: null, linhaSuave: null,
    niveis: 18, escala: 1, seed: 7, largura: 1, opacidade: 1,
    centro: [0.5, 0.53], angulo: 0,
    animacao: null, animar: false, velocidade: 1, amplitude: 1
  }

  // ------------------------------------------------------------ classes CSS
  // Nota: o Breeze separa as declarações por ";" — não usar ";" dentro de valores.
  const CLASSES = { 'custom-bg': '--cbg-on: 1', 'custom-bg-animate': '--cbg-animate: 1' }

  // Valores arbitrários: custom-bg-color[#003] → --cbg-color: #003
  const MAPEAMENTOS = {
    'custom-bg': '--cbg-name',
    'custom-bg-color': '--cbg-color',
    'custom-bg-glow': '--cbg-glow',
    'custom-bg-line': '--cbg-line',
    'custom-bg-line-soft': '--cbg-line-soft',
    'custom-bg-levels': '--cbg-levels',
    'custom-bg-scale': '--cbg-scale',
    'custom-bg-seed': '--cbg-seed',
    'custom-bg-width': '--cbg-width',
    'custom-bg-opacity': '--cbg-opacity',
    'custom-bg-center': '--cbg-center',
    'custom-bg-angle': '--cbg-angle',
    'custom-bg-anim': '--cbg-anim',
    'custom-bg-anim-speed': '--cbg-anim-speed',
    'custom-bg-anim-amount': '--cbg-anim-amount'
  }
  const VARS = ['on', 'name', 'color', 'glow', 'line', 'line-soft', 'levels', 'scale', 'seed', 'width', 'opacity', 'center', 'angle', 'animate', 'anim', 'anim-speed', 'anim-amount']

  // ------------------------------------------------------------------ utilitários
  const limita = (x, a, b) => (x < a ? a : x > b ? b : x)
  const lin = (a, b, n) => {
    const r = []
    for (let i = 0; i < n; i++) r.push(n === 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1))
    return r
  }
  const r1 = v => Math.round(v * 10) / 10
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  // ------------------------------------------------------------------ cores
  function rgb2hsl(c) {
    const r = c.r / 255, g = c.g / 255, b = c.b / 255
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
    const l = (mx + mn) / 2
    let h = 0, s = 0
    if (mx !== mn) {
      const d = mx - mn
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
      h *= 60
    }
    return { h, s, l }
  }

  function hsl2rgb(h, s, l, a) {
    h = (((h % 360) + 360) % 360) / 360
    const f = (p, q, t) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    if (s === 0) return { r: l * 255, g: l * 255, b: l * 255, a: a == null ? 1 : a }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    return { r: f(p, q, h + 1 / 3) * 255, g: f(p, q, h) * 255, b: f(p, q, h - 1 / 3) * 255, a: a == null ? 1 : a }
  }

  const mistura = (a, b, t) => ({
    r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t, a: 1
  })
  const escala = (c, k) => ({ r: limita(c.r * k, 0, 255), g: limita(c.g * k, 0, 255), b: limita(c.b * k, 0, 255), a: 1 })
  const rgba = (c, a) => 'rgba(' + Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b) + ',' + (a == null ? 1 : +a.toFixed(3)) + ')'
  const rgbStr = c => 'rgb(' + Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b) + ')'
  const BRANCO = { r: 255, g: 255, b: 255 }

  const cacheCor = new Map()
  let sonda = null
  let tela = null

  // Resolve qualquer cor CSS (nomes, var(--x), oklch(), …) para {r,g,b,a} — só no browser.
  function corViaDom(txt) {
    if (typeof document === 'undefined') return null
    try {
      if (!sonda) {
        sonda = document.createElement('span')
        sonda.style.cssText = 'display:none'
        sonda.setAttribute('data-breeze', 'backgrounds-sonda')
        document.documentElement.appendChild(sonda)
      }
      sonda.style.color = ''
      sonda.style.color = txt
      if (!sonda.style.color) return null
      const resolvida = getComputedStyle(sonda).color
      if (!tela) {
        tela = document.createElement('canvas')
        tela.width = tela.height = 1
      }
      const ctx = tela.getContext('2d', { willReadFrequently: true })
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#000'
      ctx.fillStyle = resolvida
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }
    } catch (e) {
      return null
    }
  }

  function parseCor(txt) {
    if (txt && typeof txt === 'object') return txt
    const s = String(txt == null ? '' : txt).trim().toLowerCase()
    if (!s) return null
    if (cacheCor.has(s)) return cacheCor.get(s)
    let c = null
    let m
    if ((m = s.match(/^#([0-9a-f]{3,8})$/))) {
      let h = m[1]
      if (h.length === 3 || h.length === 4) h = h.split('').map(x => x + x).join('')
      if (h.length === 6 || h.length === 8) {
        c = {
          r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16),
          a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1
        }
      }
    } else if ((m = s.match(/^rgba?\(([^)]+)\)$/))) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean)
      const v = i => (/%$/.test(p[i]) ? (parseFloat(p[i]) / 100) * 255 : parseFloat(p[i]))
      if (p.length >= 3 && [0, 1, 2].every(i => isFinite(v(i)))) {
        c = { r: v(0), g: v(1), b: v(2), a: p[3] != null ? (/%$/.test(p[3]) ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1 }
      }
    } else if ((m = s.match(/^hsla?\(([^)]+)\)$/))) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean)
      const h = parseFloat(p[0]), sa = parseFloat(p[1]) / 100, li = parseFloat(p[2]) / 100
      if ([h, sa, li].every(isFinite)) {
        c = hsl2rgb(h, sa, li, p[3] != null ? (/%$/.test(p[3]) ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1)
      }
    }
    if (!c) c = corViaDom(s)
    if (c) cacheCor.set(s, c)
    return c
  }

  // Deriva a paleta completa a partir da cor base (e das cores dadas explicitamente).
  // O brilho central é opt-in: só existe se P.glow indicar uma cor.
  function paleta(P) {
    const base = parseCor(P.cor) || parseCor(BASE.cor)
    const hsl = rgb2hsl(base)
    const escuro = hsl.l < 0.5
    let glow = null, linha, suave
    if (escuro) {
      const lLinha = limita(hsl.l + 0.4, 0.52, 0.78)
      linha = hsl2rgb(hsl.h, hsl.s, lLinha)
      suave = hsl2rgb(hsl.h, hsl.s, lLinha - 0.14)
    } else {
      linha = hsl2rgb(hsl.h, hsl.s, Math.max(0.25, hsl.l - 0.42))
      suave = hsl2rgb(hsl.h, hsl.s, Math.max(0.3, hsl.l - 0.28))
    }
    if (P.glow && P.glow !== 'none') {
      glow = parseCor(P.glow) ||
        (escuro ? hsl2rgb(hsl.h, hsl.s, Math.max(0.4, hsl.l + 0.3)) : hsl2rgb(hsl.h, hsl.s * 0.6, 0.995))
    }
    if (P.linha) linha = parseCor(P.linha) || linha
    // se só indicaram a linha principal, a suave deriva dela
    if (P.linhaSuave) suave = parseCor(P.linhaSuave) || suave
    else if (P.linha) suave = mistura(linha, base, 0.35)
    return { base, glow, linha, suave, escuro }
  }

  // ------------------------------------------------------------------ ruído
  function mulberry32(a) {
    return function () {
      a |= 0
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  function criarRuido(seed) {
    const rnd = mulberry32((seed | 0) * 2654435761 + 1013904223)
    const p = []
    for (let i = 0; i < 256; i++) p.push(i)
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      const t = p[i]
      p[i] = p[j]
      p[j] = t
    }
    const P = new Uint8Array(512)
    for (let i = 0; i < 512; i++) P[i] = p[i & 255]
    const GX = new Float32Array(256)
    const GY = new Float32Array(256)
    for (let i = 0; i < 256; i++) {
      const a = rnd() * Math.PI * 2
      GX[i] = Math.cos(a)
      GY[i] = Math.sin(a)
    }
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10)
    function perlin(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y)
      const xf = x - xi, yf = y - yi
      const X = xi & 255, Y = yi & 255
      const g = (ix, iy, dx, dy) => {
        const h = P[P[ix & 255] + (iy & 255)]
        return GX[h] * dx + GY[h] * dy
      }
      const u = fade(xf), v = fade(yf)
      const a = g(X, Y, xf, yf), b = g(X + 1, Y, xf - 1, yf)
      const c = g(X, Y + 1, xf, yf - 1), d = g(X + 1, Y + 1, xf - 1, yf - 1)
      const l1 = a + (b - a) * u, l2 = c + (d - c) * u
      return l1 + (l2 - l1) * v
    }
    function fbm(x, y, oct) {
      let s = 0, a = 1, f = 1, n = 0
      for (let o = 0; o < oct; o++) {
        s += a * perlin(x * f + o * 17.3, y * f + o * 9.1)
        n += a
        a *= 0.5
        f *= 2
      }
      return s / n
    }
    return { perlin, fbm }
  }

  // ------------------------------------------------- marching squares + traçado
  // F[j*nx+i] = valor no vértice (i,j), de coordenadas (ox+i*passo, oy+j*passo).
  // Devolve polilinhas {pts:[x0,y0,x1,y1,…], fechada}.
  function contornos(F, nx, ny, ox, oy, passo, nivel) {
    const viz = new Map() // id da aresta → vizinhos (≤ 2)
    const idH = (i, j) => 2 * (j * nx + i) // aresta (i,j)–(i+1,j)
    const idV = (i, j) => 2 * (j * nx + i) + 1 // aresta (i,j)–(i,j+1)

    const lig = (a, b) => {
      let va = viz.get(a)
      if (!va) viz.set(a, (va = []))
      let vb = viz.get(b)
      if (!vb) viz.set(b, (vb = []))
      va.push(b)
      vb.push(a)
    }

    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = F[j * nx + i], b = F[j * nx + i + 1]
        const c = F[(j + 1) * nx + i + 1], d = F[(j + 1) * nx + i]
        const idx = (a >= nivel ? 8 : 0) | (b >= nivel ? 4 : 0) | (c >= nivel ? 2 : 0) | (d >= nivel ? 1 : 0)
        if (idx === 0 || idx === 15) continue
        const T = idH(i, j), B = idH(i, j + 1), L = idV(i, j), R = idV(i + 1, j)
        switch (idx) {
          case 1: case 14: lig(L, B); break
          case 2: case 13: lig(B, R); break
          case 3: case 12: lig(L, R); break
          case 4: case 11: lig(T, R); break
          case 6: case 9: lig(T, B); break
          case 7: case 8: lig(L, T); break
          case 5:
            if ((a + b + c + d) / 4 >= nivel) { lig(L, T); lig(B, R) } else { lig(T, R); lig(L, B) }
            break
          case 10:
            if ((a + b + c + d) / 4 >= nivel) { lig(T, R); lig(L, B) } else { lig(L, T); lig(B, R) }
            break
        }
      }
    }

    const ponto = id => {
      const e = id >> 1
      const j = Math.floor(e / nx), i = e - j * nx
      if ((id & 1) === 0) {
        const v0 = F[j * nx + i], v1 = F[j * nx + i + 1]
        return [ox + (i + (nivel - v0) / (v1 - v0)) * passo, oy + j * passo]
      }
      const v0 = F[j * nx + i], v1 = F[(j + 1) * nx + i]
      return [ox + i * passo, oy + (j + (nivel - v0) / (v1 - v0)) * passo]
    }

    const visto = new Set()
    const saida = []

    function seguir(inicio) {
      const pts = []
      let ant = -1
      let cur = inicio
      for (;;) {
        visto.add(cur)
        const p = ponto(cur)
        pts.push(p[0], p[1])
        let prox = -1
        const v = viz.get(cur)
        for (let k = 0; k < v.length; k++) {
          if (v[k] !== ant && !visto.has(v[k])) { prox = v[k]; break }
        }
        if (prox < 0) {
          const fechada = pts.length >= 6 && v.indexOf(inicio) >= 0 && cur !== inicio
          saida.push({ pts, fechada })
          return
        }
        ant = cur
        cur = prox
      }
    }

    // primeiro as linhas abertas (começam nos extremos), depois os anéis fechados
    viz.forEach((v, id) => { if (v.length === 1 && !visto.has(id)) seguir(id) })
    viz.forEach((v, id) => { if (!visto.has(id)) seguir(id) })
    return saida
  }

  // Polilinha → curva suave (Catmull-Rom → Bézier cúbica), com decimação.
  function caminho(pts, fechada, minD) {
    const P = []
    let lx = pts[0], ly = pts[1]
    P.push([lx, ly])
    for (let i = 2; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1]
      const ultimo = i >= pts.length - 2
      if (ultimo || Math.hypot(x - lx, y - ly) >= minD) {
        P.push([x, y])
        lx = x
        ly = y
      }
    }
    if (fechada && P.length > 3 && Math.hypot(P[0][0] - lx, P[0][1] - ly) < minD * 0.6) P.pop()
    const n = P.length
    if (n < 2) return ''
    if (n === 2) return 'M' + r1(P[0][0]) + ' ' + r1(P[0][1]) + 'L' + r1(P[1][0]) + ' ' + r1(P[1][1])
    const at = i => (fechada ? P[((i % n) + n) % n] : P[limita(i, 0, n - 1)])
    let d = 'M' + r1(P[0][0]) + ' ' + r1(P[0][1])
    const segs = fechada ? n : n - 1
    for (let i = 0; i < segs; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2)
      d += 'C' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' +
        r1(p2[0]) + ' ' + r1(p2[1])
    }
    return fechada ? d + 'Z' : d
  }

  // ------------------------------------------------------------------ estilos
  // c = { W, H (em unidades), cx, cy, d2 (dist.² máx ao centro), r (ruído), escala, angulo }
  // campo(c) devolve f(x, y); niveis(c, n) devolve os valores de contorno.
  const rad = g => (g * Math.PI) / 180
  function extensaoRodada(c, ang) {
    const co = Math.cos(ang), si = Math.sin(ang)
    let mn = Infinity, mx = -Infinity
    ;[[0, 0], [c.W, 0], [0, c.H], [c.W, c.H]].forEach(p => {
      const v = -p[0] * si + p[1] * co
      if (v < mn) mn = v
      if (v > mx) mx = v
    })
    return [mn, mx]
  }

  const ESTILOS = {
    topo: {
      padroes: {},
      campo(c) {
        const f = 2.2 / c.escala
        return (x, y) => c.r.fbm(x * f, y * f, 3)
      },
      niveis: (c, n) => lin(-0.4, 0.6, n)
    },
    waves: {
      padroes: { niveis: 20, angulo: 0 },
      campo(c) {
        const a = rad(c.angulo), co = Math.cos(a), si = Math.sin(a), f = 1.4 / c.escala
        return (x, y) => {
          const u = x * co + y * si, v = -x * si + y * co
          return v + 0.24 * c.escala * c.r.fbm(u * f, v * f * 0.6, 2)
        }
      },
      niveis(c, n) {
        const e = extensaoRodada(c, rad(c.angulo))
        return lin(e[0], e[1], n + 2).slice(1, -1)
      }
    },
    flow: {
      padroes: { niveis: 22, angulo: 28 },
      campo(c) {
        const a = rad(c.angulo), co = Math.cos(a), si = Math.sin(a), f = 1.1 / c.escala
        return (x, y) => {
          const wx = x + 0.34 * c.escala * c.r.fbm(x * f, y * f, 2)
          const wy = y + 0.34 * c.escala * c.r.fbm(x * f + 5.2, y * f + 1.3, 2)
          const u = wx * co + wy * si, v = -wx * si + wy * co
          return v + 0.05 * c.r.fbm(u * 3 * f, v * 3 * f, 2)
        }
      },
      niveis(c, n) {
        const e = extensaoRodada(c, rad(c.angulo))
        return lin(e[0], e[1], n + 2).slice(1, -1)
      }
    },
    ripples: {
      padroes: { niveis: 24 },
      campo(c) {
        const f = 2.5 / c.escala
        return (x, y) => Math.hypot(x - c.cx, y - c.cy) + 0.07 * c.escala * c.r.fbm(x * f, y * f, 2)
      },
      niveis: (c, n) => lin(0.05, Math.sqrt(c.d2), n)
    },
    ridges: {
      padroes: { niveis: 14 },
      campo(c) {
        const f = 1.8 / c.escala
        return (x, y) => Math.abs(c.r.fbm(x * f, y * f, 3))
      },
      niveis: (c, n) => lin(0.012, 0.24, n)
    },
    picos: {
      padroes: { niveis: 20, escala: 1.3 },
      campo(c) {
        const f = 2.2 / c.escala
        const picos = []
        for (let k = 0; k < 6; k++) {
          const px = limita(0.5 + c.r.perlin(k * 12.9 + 1.7, 4.3) * 0.62, 0.08, 0.92)
          const py = limita(0.5 + c.r.perlin(k * 5.1 + 8.9, 2.6) * 0.62, 0.08, 0.92)
          const r0 = (0.13 + 0.07 * (c.r.perlin(k * 3.3 + 0.9, k * 7.7 + 2.4) + 1) / 2) * c.escala
          picos.push([px * c.W, py * c.H, r0 * r0])
        }
        return (x, y) => {
          let v = 0
          for (let k = 0; k < picos.length; k++) {
            const dx = x - picos[k][0], dy = y - picos[k][1]
            const e = Math.exp(-(dx * dx + dy * dy) / picos[k][2])
            if (e > v) v = e
          }
          return v + 0.06 * c.r.fbm(x * f, y * f, 2)
        }
      },
      niveis: (c, n) => lin(0.04, 0.85, n)
    },
    espiral: {
      padroes: { niveis: 24, escala: 1.2 },
      campo(c) {
        const f = 2.4 / c.escala
        const torsao = 9 * c.escala
        return (x, y) => {
          const dx = x - c.cx, dy = y - c.cy
          const d = Math.hypot(dx, dy)
          const a = d * torsao
          const co = Math.cos(a), si = Math.sin(a)
          return dx * co - dy * si + 0.14 * c.escala * c.r.fbm(x * f, y * f, 2)
        }
      },
      niveis(c, n) {
        const dmax = Math.sqrt(c.d2)
        return lin(-dmax, dmax, n + 2).slice(1, -1)
      }
    },
    grelha: {
      padroes: { niveis: 16, escala: 1.2 },
      campo(c) {
        const k = Math.PI * 2 * 4 / c.escala
        const f = 3 / c.escala
        const w = 0.16 * c.escala
        return (x, y) => {
          const wx = x + w * c.r.fbm(x * f + 11.3, y * f, 2)
          const wy = y + w * c.r.fbm(x * f, y * f + 7.7, 2)
          return Math.sin(wx * k) * Math.sin(wy * k)
        }
      },
      niveis: (c, n) => lin(-0.92, 0.92, n)
    },
    interferencia: {
      padroes: { niveis: 24, escala: 1.2 },
      campo(c) {
        const k = 12 / c.escala
        const f = 2 / c.escala
        const s = [
          limita(0.5 + c.r.perlin(2.3, 8.1) * 0.7, 0.12, 0.88) * c.W,
          limita(0.5 + c.r.perlin(5.9, 1.7) * 0.7, 0.12, 0.88) * c.H,
          limita(0.5 + c.r.perlin(9.2, 3.3) * 0.7, 0.12, 0.88) * c.W,
          limita(0.5 + c.r.perlin(7.4, 6.6) * 0.7, 0.12, 0.88) * c.H
        ]
        return (x, y) => {
          const d1 = Math.hypot(x - s[0], y - s[1])
          const d2 = Math.hypot(x - s[2], y - s[3])
          return 0.5 * Math.sin(d1 * k) + 0.5 * Math.sin(d2 * k) + 0.05 * c.r.fbm(x * f, y * f, 2)
        }
      },
      niveis: (c, n) => lin(-0.95, 0.95, n)
    },
    marmore: {
      padroes: { niveis: 26, escala: 1.5, angulo: 18 },
      campo(c) {
        const a = rad(c.angulo), co = Math.cos(a), si = Math.sin(a)
        const fv = 2.6 / c.escala
        const k = 34 / c.escala
        return (x, y) => {
          const q = c.r.fbm(x * fv, y * fv, 3)
          return Math.sin((x * co + y * si) * k + 4.8 * q)
        }
      },
      niveis: (c, n) => lin(-0.9, 0.9, n)
    },
    colmeia: {
      padroes: { niveis: 10, escala: 1, angulo: 15 },
      campo(c) {
        const f = 2 / c.escala
        const kk = (4 * Math.PI) / (Math.sqrt(3) * 0.12 * c.escala)
        const dirs = [0, 60, 120].map(g => [Math.cos(rad(c.angulo + g)), Math.sin(rad(c.angulo + g))])
        return (x, y) => {
          const wx = x + 0.012 * c.escala * c.r.fbm(x * f, y * f, 2)
          const wy = y + 0.012 * c.escala * c.r.fbm(x * f + 5.2, y * f + 1.3, 2)
          let t = 0
          for (let k = 0; k < 3; k++) t += Math.cos(kk * (wx * dirs[k][0] + wy * dirs[k][1]))
          return t / 3
        }
      },
      niveis: (c, n) => lin(-0.3, 0.45, n)
    },
    celulas: {
      padroes: { niveis: 14, escala: 1.1 },
      campo(c) {
        const s = 0.16 * c.escala, f = 2.4 / c.escala
        const cache = new Map()
        const pt = (i, j) => {
          const k = i * 100003 + j
          let p = cache.get(k)
          if (!p) {
            p = [
              (i + limita(0.5 + c.r.perlin(i * 1.713 + 0.37, j * 2.291 + 0.81) * 0.9, 0.08, 0.92)) * s,
              (j + limita(0.5 + c.r.perlin(i * 2.137 + 5.53, j * 1.419 + 3.27) * 0.9, 0.08, 0.92)) * s
            ]
            cache.set(k, p)
          }
          return p
        }
        return (x, y) => {
          const wx = x + 0.02 * c.escala * c.r.fbm(x * f, y * f, 2)
          const wy = y + 0.02 * c.escala * c.r.fbm(x * f + 5.2, y * f + 1.3, 2)
          const ci = Math.floor(wx / s), cj = Math.floor(wy / s)
          let m = Infinity
          for (let dj = -1; dj <= 1; dj++) {
            for (let di = -1; di <= 1; di++) {
              const p = pt(ci + di, cj + dj)
              const d = Math.hypot(wx - p[0], wy - p[1])
              if (d < m) m = d
            }
          }
          return m
        }
      },
      niveis: (c, n) => lin(0.015, 0.72 * 0.16 * c.escala, n)
    },
    agata: {
      padroes: { niveis: 28, escala: 1.2, centro: [0.42, 0.5] },
      campo(c) {
        const f = 1.5 / c.escala
        return (x, y) => Math.hypot(x - c.cx, (y - c.cy) * 1.6) + 0.22 * c.escala * c.r.fbm(x * f, y * f, 4)
      },
      niveis: (c, n) => lin(0.05, Math.sqrt(c.d2) * 1.5, n)
    },
    dunas: {
      padroes: { niveis: 24, escala: 1, angulo: 20 },
      campo(c) {
        const a = rad(c.angulo), co = Math.cos(a), si = Math.sin(a), f = 0.9 / c.escala
        return (x, y) => {
          const u = x * co + y * si, v = -x * si + y * co
          const q = c.r.fbm(u * f, v * f, 3)
          return v + 0.1 * c.escala * Math.sin(u * 5 / c.escala + 5 * q) + 0.12 * c.escala * q
        }
      },
      niveis(c, n) {
        const e = extensaoRodada(c, rad(c.angulo))
        return lin(e[0], e[1], n + 2).slice(1, -1)
      }
    },
    raios: {
      padroes: { niveis: 20, escala: 1 },
      campo(c) {
        const f = 2 / c.escala
        const N = limita(Math.round(8 / c.escala), 3, 24)
        return (x, y) => {
          const dx = x - c.cx, dy = y - c.cy
          return Math.sin(N * Math.atan2(dy, dx) + 1.6 * Math.hypot(dx, dy) + 1.8 * c.r.fbm(x * f, y * f, 2))
        }
      },
      niveis: (c, n) => lin(-0.92, 0.92, n)
    },
    pontos: {
      modo: 'grade',
      forma: 'ponto',
      padroes: { niveis: 38, escala: 1, angulo: 35 },
      campo(c) {
        const a = rad(c.angulo), co = Math.cos(a), si = Math.sin(a), f = 2.2 / c.escala
        return (x, y) => 0.9 * (x * co + y * si) + 0.55 * c.r.fbm(x * f, y * f, 3)
      }
    },
    mosaico: {
      modo: 'grade',
      forma: 'quadrado',
      padroes: { niveis: 30, escala: 1 },
      campo(c) {
        const f = 2.4 / c.escala
        return (x, y) => c.r.fbm(x * f, y * f, 3) + 0.25 * c.r.fbm(x * f * 3 + 9.1, y * f * 3 + 2.7, 2)
      }
    },
    aurora: {
      modo: 'malha',
      padroes: { escala: 1 },
      campo: () => () => 0
    },
    cubo: {
      modo: 'cubo',
      padroes: { niveis: 18, escala: 1, opacidade: 0.7, angulo: 0 },
      campo: () => () => 0
    },
    estrelas: {
      modo: 'estrelas',
      padroes: { niveis: 80, escala: 1, opacidade: 1, centro: [0.5, 1] },
      campo: () => () => 0
    }
  }

  const BASE_DARK = { cor: '#000824' }
  const PRESETS_BUILTIN = {
    topo: { estilo: 'topo', cor: '#000824' },
    waves: { estilo: 'waves', cor: '#02131f' },
    flow: { estilo: 'flow', cor: '#0b0a1e' },
    ripples: { estilo: 'ripples', cor: '#01121c' },
    ridges: { estilo: 'ridges', cor: '#160716' },
    picos: { estilo: 'picos', cor: '#1d1002' },
    espiral: { estilo: 'espiral', cor: '#150326' },
    grelha: { estilo: 'grelha', cor: '#0b0c10' },
    interferencia: { estilo: 'interferencia', cor: '#031a2e' },
    marmore: { estilo: 'marmore', cor: '#101418' },
    colmeia: { estilo: 'colmeia', cor: '#071608' },
    celulas: { estilo: 'celulas', cor: '#1a0610' },
    agata: { estilo: 'agata', cor: '#04181a' },
    dunas: { estilo: 'dunas', cor: '#efe6d4' },
    raios: { estilo: 'raios', cor: '#1a1405' },
    pontos: { estilo: 'pontos', cor: '#140512', linha: '#f472b6' },
    mosaico: { estilo: 'mosaico', cor: '#0a0f24', linha: '#818cf8' },
    aurora: { estilo: 'aurora', cor: '#050b1a', linha: '#22d3a6' },
    cubo: { estilo: 'cubo', cor: '#181c21' },
    estrelas: { estilo: 'estrelas', cor: '#090a0f', glow: '#321b35', linha: '#ffffff' }
  }

  // ----------------------------------------------------------- animação (SVG / SMIL)
  // Movimento que melhor assenta a cada estilo quando só se escreve custom-bg-animate.
  const ANIM_PADRAO = {
    topo: 'drift', waves: 'drift', flow: 'drift', ripples: 'breathe', ridges: 'drift',
    picos: 'breathe', espiral: 'rotate', grelha: 'drift', interferencia: 'breathe',
    marmore: 'drift', colmeia: 'drift', celulas: 'drift', agata: 'rotate', dunas: 'drift',
    raios: 'rotate', pontos: 'pulse', mosaico: 'pulse', aurora: 'drift',
    cubo: 'drift breathe rotate', estrelas: 'drift'
  }
  // Estilos cujos níveis de contorno dependem do tamanho do elemento (extensão rodada ou
  // distância ao canto): ao gerar área extra para o movimento, estendem-se os níveis.
  const ESTENDE = ['waves', 'flow', 'ripples', 'espiral', 'agata', 'dunas']
  Object.keys(ESTILOS).forEach(k => {
    ESTILOS[k].animPadrao = ANIM_PADRAO[k] || 'drift'
    ESTILOS[k].estende = ESTENDE.indexOf(k) >= 0
  })

  const ANIMS = ['drift', 'rotate', 'breathe', 'pulse']
  const ALIAS_ANIM = { deriva: 'drift', rodar: 'rotate', respirar: 'breathe', pulsar: 'pulse' }
  const n3 = v => +v.toFixed(3)

  // Curvas: 0 → +a → 0 → −a → 0 com easing de seno (SPL_SENO); ida-e-volta suave (SPL_SUAVE).
  const SPL_SENO = '0.61 1 0.88 1;0.12 0 0.39 0;0.61 1 0.88 1;0.12 0 0.39 0'
  const SPL_SUAVE = '0.37 0 0.63 1;0.37 0 0.63 1'
  const KT5 = '0;0.25;0.5;0.75;1'
  const KT3 = '0;0.5;1'
  const osc = (a, mk) => [mk(0), mk(a), mk(0), mk(-a), mk(0)]

  function animTransf(tipo, vals, dur, oscila) {
    return "<animateTransform attributeName='transform' type='" + tipo + "' values='" + vals.join(';') +
      "' keyTimes='" + (oscila ? KT5 : KT3) + "' calcMode='spline' keySplines='" + (oscila ? SPL_SENO : SPL_SUAVE) +
      "' dur='" + r1(dur) + "s' repeatCount='indefinite'/>"
  }

  // fase > 0 → begin negativo: a animação começa já “a meio”, desfasada das outras
  function animAttr(attr, vals, dur, fase) {
    return "<animate attributeName='" + attr + "' values='" + vals.join(';') + "' keyTimes='" + KT3 +
      "' calcMode='spline' keySplines='" + SPL_SUAVE + "' dur='" + r1(dur) + "s'" +
      (fase > 0 ? " begin='-" + r1(fase) + "s'" : '') + " repeatCount='indefinite'/>"
  }

  // Envolve o desenho em grupos animados (de fora para dentro: drift → rotate → breathe).
  function envolver(corpo, mov) {
    let s = corpo
    if (mov.breathe) {
      const b = mov.breathe
      s = "<g transform='translate(" + r1(b.cx) + ' ' + r1(b.cy) + ")'><g>" +
        animTransf('scale', [1, n3(1 + b.s), 1], b.t, false) +
        "<g transform='translate(" + r1(-b.cx) + ' ' + r1(-b.cy) + ")'>" + s + '</g></g></g>'
    }
    if (mov.rotate) {
      const r = mov.rotate
      s = '<g>' + animTransf('rotate', osc(r.ang, v => r1(v) + ' ' + r1(r.cx) + ' ' + r1(r.cy)), r.t, true) + s + '</g>'
    }
    if (mov.drift) {
      const d = mov.drift
      s = '<g>' + animTransf('translate', osc(d.ax, v => r1(v) + ' 0'), d.tx, true) +
        '<g>' + animTransf('translate', osc(d.ay, v => '0 ' + r1(v)), d.ty, true) + s + '</g></g>'
    }
    return s
  }

  // "drift_pulse" → ['drift','pulse'] · 'none' → [] · ausente → null
  function lerAnim(v, silencioso) {
    if (v == null || v === '') return null
    const lista = (Array.isArray(v) ? v : String(v).toLowerCase().split(/[\s,+]+/))
      .map(x => String(x).trim()).map(x => ALIAS_ANIM[x] || x).filter(Boolean)
    if (lista.some(x => /^(none|off|false|0|nenhuma)$/.test(x))) return []
    const ok = []
    lista.forEach(x => {
      if (ANIMS.indexOf(x) >= 0) {
        if (ok.indexOf(x) < 0) ok.push(x)
      } else if (!silencioso && typeof console !== 'undefined') {
        console.warn('[BreezeBackgrounds] animação desconhecida: "' + x + '" — usa: ' + ANIMS.join(', '))
      }
    })
    return ok
  }
  const ligado = v => v != null && v !== '' && !/^(0|false|no|none|off)$/i.test(String(v).trim())

  // ------------------------------------------------- normalização dos parâmetros
  const num = (v, d, a, b) => {
    const n = parseFloat(v)
    return isFinite(n) ? (a != null ? limita(n, a, b) : n) : d
  }

  function lerCentro(v, d) {
    if (Array.isArray(v) && v.length === 2) return v
    if (typeof v !== 'string') return d
    const p = v.trim().split(/[\s,]+/).map(x => (/%$/.test(x) ? parseFloat(x) / 100 : parseFloat(x)))
    if (p.length === 1 && isFinite(p[0])) return [p[0], p[0]]
    return p.length >= 2 && isFinite(p[0]) && isFinite(p[1]) ? [p[0], p[1]] : d
  }

  // bruto: { name, color, glow, line, 'line-soft', levels, … } (strings das variáveis CSS)
  // e/ou chaves de preset em português (estilo, cor, niveis, …). Devolve parâmetros tipados.
  function resolver(bruto, presets, silencioso) {
    const b = bruto || {}
    const nome = String(b.name || b.nome || b.estilo || BASE.estilo).trim()
    const preset = presets[nome] || PRESETS_BUILTIN[nome]
    const estiloNome = (preset && preset.estilo) || (ESTILOS[nome] ? nome : null)
    if (!preset && !estiloNome && !silencioso && typeof console !== 'undefined') {
      console.warn('[BreezeBackgrounds] estilo desconhecido: "' + nome + '" — a usar "topo"')
    }
    const estilo = ESTILOS[estiloNome] ? estiloNome : 'topo'
    const m = Object.assign({}, BASE, ESTILOS[estilo].padroes, preset || {})
    const pick = (en, pt) => (b[en] != null && b[en] !== '' ? b[en] : b[pt] != null && b[pt] !== '' ? b[pt] : null)

    const P = { estilo }
    const cor = pick('color', 'cor'), glow = pick('glow', 'glow'), linha = pick('line', 'linha'), suave = pick('line-soft', 'linhaSuave')
    P.cor = cor != null ? cor : m.cor
    P.glow = glow != null ? glow : m.glow
    P.linha = linha != null ? linha : m.linha
    P.linhaSuave = suave != null ? suave : m.linhaSuave
    P.niveis = Math.round(num(pick('levels', 'niveis'), m.niveis, 2, 80))
    P.escala = num(pick('scale', 'escala'), m.escala, 0.2, 5)
    P.seed = Math.round(num(pick('seed', 'seed'), m.seed))
    P.largura = num(pick('width', 'largura'), m.largura, 0.2, 10)
    P.opacidade = num(pick('opacity', 'opacidade'), m.opacidade, 0, 1)
    P.centro = lerCentro(pick('center', 'centro'), Array.isArray(m.centro) ? m.centro : lerCentro(m.centro, BASE.centro))
    P.angulo = num(pick('angle', 'angulo'), m.angulo)

    // animação: custom-bg-anim[...] manda; senão a do preset; senão custom-bg-animate / animar
    let anim = lerAnim(pick('anim', 'animacao'), silencioso)
    if (anim === null) anim = lerAnim(m.animacao, silencioso)
    if (anim === null) {
      const f = pick('animate', 'animar')
      anim = ligado(f != null ? f : m.animar) ? lerAnim(ESTILOS[estilo].animPadrao, true) : []
    }
    P.anim = anim
    P.animVel = num(pick('anim-speed', 'velocidade'), m.velocidade, 0.1, 5)
    P.animQtd = num(pick('anim-amount', 'amplitude'), m.amplitude, 0, 2.5)
    return P
  }

  // Modo "grade": pontos / quadrados cujo tamanho ou tom segue o campo (normalizado).
  // extra (px) > 0: estende a grelha para lá do elemento (área para o movimento);
  // a normalização usa só as células visíveis, por isso o instante 0 não muda.
  // A = { mov, pulso } quando animado.
  function gradeSvg(est, P, c, W, H, U, pal, extra, A) {
    const g = Math.max(W, H) / limita(P.niveis, 8, 80)
    const ncx = Math.ceil(W / g), ncy = Math.ceil(H / g)
    const e = extra > 0 ? Math.ceil(extra / g) : 0
    const nvx = ncx + 2 * e, nvy = ncy + 2 * e
    const campo = est.campo(c)
    const V = new Float32Array(nvx * nvy)
    let mn = Infinity, mx = -Infinity
    for (let j = 0; j < nvy; j++) {
      for (let i = 0; i < nvx; i++) {
        const v = campo(((i - e + 0.5) * g) / U, ((j - e + 0.5) * g) / U)
        V[j * nvx + i] = v
        if (i >= e && i < e + ncx && j >= e && j < e + ncy) {
          if (v < mn) mn = v
          if (v > mx) mx = v
        }
      }
    }
    const B = 6
    const grupos = []
    for (let k = 0; k < B; k++) grupos.push([])
    for (let j = 0; j < nvy; j++) {
      for (let i = 0; i < nvx; i++) {
        const t = limita((V[j * nvx + i] - mn) / (mx - mn || 1), 0, 1)
        grupos[limita(Math.floor(t * B), 0, B - 1)].push(i - e, j - e)
      }
    }
    const op = P.opacidade
    const pulso = A && A.pulso
    // cada faixa de tom cintila desfasada das outras
    const fecha = (o, k) => (pulso
      ? '>' + animAttr('fill-opacity', [n3(o), n3(o * (1 - pulso.k)), n3(o)], pulso.t, (k / B) * pulso.t) + '</path>'
      : '/>')
    let corpo = ''
    grupos.forEach((pts, k) => {
      if (!pts.length) return
      const t = k / (B - 1)
      let d = ''
      if (est.forma === 'ponto') {
        if (k === 0) return
        const r = r1(g * 0.5 * (0.12 + 0.82 * t) * P.largura)
        for (let n = 0; n < pts.length; n += 2) {
          const cx = r1((pts[n] + 0.5) * g), cy = r1((pts[n + 1] + 0.5) * g)
          d += 'M' + r1(cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + r1(2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + r1(-2 * r) + ' 0'
        }
        const o = +(op * (0.4 + 0.55 * t)).toFixed(3)
        corpo += "<path d='" + d + "' fill='" + rgbStr(pal.linha) + "' fill-opacity='" + o + "'" + fecha(o, k)
      } else {
        const lado = r1(Math.max(1, g - Math.max(1, P.largura * 1.5)))
        const fol = (g - lado) / 2
        for (let n = 0; n < pts.length; n += 2) {
          d += 'M' + r1(pts[n] * g + fol) + ' ' + r1(pts[n + 1] * g + fol) + 'h' + lado + 'v' + lado + 'h' + -lado + 'z'
        }
        const o = +(op * (0.07 + 0.55 * t)).toFixed(3)
        corpo += "<path d='" + d + "' fill='" + rgbStr(mistura(pal.suave, pal.linha, t)) + "' fill-opacity='" + o + "'" + fecha(o, k)
      }
    })
    if (A) corpo = envolver(corpo, A.mov)
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + W + ' ' + H + "' width='" + W + "' height='" + H + "'>" + corpo + '</svg>'
  }

  // Modo "malha": manchas de cor difusas (gradientes radiais), sem linhas.
  function blobsAurora(P, c, pal) {
    const hsl = rgb2hsl(pal.linha)
    const s = limita(Math.max(hsl.s, 0.6), 0, 1)
    const l = pal.escuro ? limita(hsl.l, 0.42, 0.6) : 0.7
    const offs = [0, 42, -48, 95, 150]
    const a0 = (pal.escuro ? 0.5 : 0.42) * P.opacidade
    return offs.map((o, k) => {
      const px = r1(limita(0.5 + c.r.perlin(k * 3.7 + 0.6, 1.9) * 0.9, 0.05, 0.95) * 100)
      const py = r1(limita(0.5 + c.r.perlin(k * 2.9 + 4.1, 7.3) * 0.9, 0.05, 0.95) * 100)
      const rx = r1(limita((32 + 22 * (c.r.perlin(k * 1.9 + 2.2, 5.5) + 0.7)) * c.escala, 15, 95))
      const ry = r1(limita(rx * (0.8 + 0.5 * (c.r.perlin(k * 4.3 + 1.1, 3.1) + 0.7)), 15, 95))
      const col = hsl2rgb(hsl.h + o + P.angulo, s, l)
      return { k, px, py, rx, ry, col, a0 }
    })
  }

  function camadasAurora(P, c, pal) {
    return blobsAurora(P, c, pal).map(b =>
      'radial-gradient(ellipse ' + b.rx + '% ' + b.ry + '% at ' + b.px + '% ' + b.py + '%, ' +
        rgba(b.col, b.a0) + ' 0%, ' + rgba(b.col, b.a0 * 0.45) + ' 38%, transparent 72%)')
  }

  // Versão animada: as mesmas manchas, em SVG. Cada uma deriva (trajectória própria) e/ou pulsa;
  // rotate / breathe actuam sobre o conjunto. No instante 0 coincide com a versão CSS.
  function svgAurora(P, c, pal, W, H, A) {
    const q = P.animQtd, vel = P.animVel
    const TX = [26, 33, 40, 47, 54], TY = [37, 29, 43, 33, 41], TP = [14, 19, 16, 22, 17]
    let defs = ''
    let corpo = ''
    blobsAurora(P, c, pal).forEach(b => {
      const id = 'a' + b.k
      const cor = rgbStr(b.col)
      defs += "<radialGradient id='" + id + "'>" +
        "<stop offset='0' stop-color='" + cor + "' stop-opacity='" + n3(b.a0) + "'/>" +
        "<stop offset='0.38' stop-color='" + cor + "' stop-opacity='" + n3(b.a0 * 0.45) + "'/>" +
        "<stop offset='0.72' stop-color='" + cor + "' stop-opacity='0'/></radialGradient>"
      let el = "<ellipse rx='" + r1((b.rx / 100) * W) + "' ry='" + r1((b.ry / 100) * H) + "' fill='url(#" + id + ")'"
      el += A.pulso
        ? '>' + animAttr('opacity', [1, n3(1 - A.pulso.k), 1], TP[b.k] / vel, b.k * 3.1) + '</ellipse>'
        : '/>'
      if (A.drift) {
        const ax = (0.07 + 0.015 * b.k) * W * q, ay = (0.08 + 0.012 * b.k) * H * q
        el = '<g>' + animTransf('translate', osc(ax, v => r1(v) + ' 0'), TX[b.k] / vel, true) +
          '<g>' + animTransf('translate', osc(ay, v => '0 ' + r1(v)), TY[b.k] / vel, true) + el + '</g></g>'
      }
      corpo += "<g transform='translate(" + r1((b.px / 100) * W) + ' ' + r1((b.py / 100) * H) + ")'>" + el + '</g>'
    })
    corpo = envolver(corpo, A.mov)
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + W + ' ' + H + "' width='" + W + "' height='" + H + "'><defs>" +
      defs + '</defs>' + corpo + '</svg>'
  }

  // Modo "cubo": cubos isométricos sobre riscas diagonais. O mosaico é um <pattern> que
  // se repete para sempre, por isso a animação (SMIL no patternTransform) nunca descobre
  // margens — nem precisa de área extra. Geometria e cores fiéis ao componente original.
  function cubosSvg(P, W, H, A) {
    const s = 30 * P.escala // meia-largura do cubo (original: 30px)
    const k = s / 30
    const defs =
      "<linearGradient id='bz-cb-d' x1='0' y1='0' x2='0' y2='1'>" +
      "<stop offset='0' stop-color='#232526'/><stop offset='1' stop-color='#414345'/></linearGradient>" +
      "<linearGradient id='bz-cb-m' x1='0' y1='0' x2='0' y2='1'>" +
      "<stop offset='0' stop-color='#4b6cb7'/><stop offset='1' stop-color='#182848'/></linearGradient>" +
      "<linearGradient id='bz-cb-l' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='#a8edea'/><stop offset='1' stop-color='#fed6e3'/></linearGradient>"
    const cubo = (x, y) =>
      "<g transform='translate(" + r1(x) + ' ' + r1(y) + ")'>" +
      "<path d='M" + r1(-s) + ' 0L0 ' + r1(s / 2) + 'L0 ' + r1(s * 37 / 30) + 'L' + r1(-s) + ' ' + r1(s * 22 / 30) + "Z' fill='url(#bz-cb-d)'/>" +
      "<path d='M0 " + r1(s / 2) + 'L' + r1(s) + ' 0L' + r1(s) + ' ' + r1(s * 22 / 30) + 'L0 ' + r1(s * 37 / 30) + "Z' fill='url(#bz-cb-m)'/>" +
      "<path d='M0 " + r1(-s / 2) + 'L' + r1(s) + ' 0L0 ' + r1(s / 2) + 'L' + r1(-s) + " 0Z' fill='url(#bz-cb-l)'/></g>"
    // deslize para cima e volta (original: translateY(-20%) scale(1.02) rotate(1deg), 18s linear alternate)
    const dur = 18 / P.animVel, q = P.animQtd
    let anim = ''
    if (A && A.drift) {
      anim += "<animateTransform attributeName='patternTransform' type='translate' additive='sum' values='0 0;0 " + r1(-0.4 * H * q) + ";0 0' keyTimes='0;0.5;1' calcMode='linear' dur='" + r1(dur) + "s' repeatCount='indefinite'/>"
    }
    if (A && A.breathe) {
      anim += "<animateTransform attributeName='patternTransform' type='scale' additive='sum' values='1;" + n3(1 + 0.02 * q) + ";1' keyTimes='0;0.5;1' calcMode='linear' dur='" + r1(dur) + "s' repeatCount='indefinite'/>"
    }
    if (A && A.rotate) {
      anim += "<animateTransform attributeName='patternTransform' type='rotate' additive='sum' values='0;" + r1(q) + ";0' keyTimes='0;0.5;1' calcMode='linear' dur='" + r1(dur) + "s' repeatCount='indefinite'/>"
    }
    const mosaico =
      "<pattern id='bz-cb-p' patternUnits='userSpaceOnUse' width='" + r1(2 * s) + "' height='" + r1(52 * k) + "'>" +
      anim + cubo(0, 15 * k) + cubo(2 * s, 15 * k) + '</pattern>'
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + W + ' ' + H + "' width='" + W + "' height='" + H + "' opacity='" + n3(P.opacidade) + "'>" +
      '<defs>' + defs + '</defs>' + mosaico +
      "<rect width='" + W + "' height='" + H + "' fill='url(#bz-cb-p)'/>" +
      '</svg>'
  }

  // Modo "estrelas": campo de estrelas em 3 camadas (1/2/3px) que sobem continuamente,
  // cada uma à sua velocidade (50s/100s/150s por ciclo — parallax, como no original).
  // Cada camada é desenhada duas vezes e desliza exactamente um ciclo: o loop é perfeito.
  // pulse faz as estrelas cintilarem em grupos desfasados.
  function estrelasSvg(P, pal, W, H, A) {
    const dens = ((W * H) / 4e6) * (P.niveis / 80) // 1 = campo original (1000 estrelas / 2000×2000)
    const CAMADAS = [
      { r: 0.5, dur: 50, peso: 700 },
      { r: 1, dur: 100, peso: 200 },
      { r: 1.5, dur: 150, peso: 100 }
    ]
    const cor = rgbStr(pal.linha)
    let semente = (Math.abs(Math.round(P.seed)) || 1) % 233280
    const rnd = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280 }
    const B = A && A.pulso ? 4 : 1
    const o = +limita(P.opacidade, 0, 1).toFixed(3)
    let corpo = ''
    CAMADAS.forEach(L => {
      const n = Math.max(6, Math.round(dens * L.peso))
      const rr = r1(L.r * P.largura * P.escala)
      const buckets = []
      for (let k = 0; k < B; k++) buckets.push('')
      for (let i = 0; i < n; i++) {
        const x = r1(rnd() * W), y = r1(rnd() * H)
        buckets[i % B] += 'M' + r1(x - rr) + ' ' + y + 'a' + rr + ' ' + rr + ' 0 1 0 ' + r1(2 * rr) + ' 0a' + rr + ' ' + rr + ' 0 1 0 ' + r1(-2 * rr) + ' 0'
      }
      let dentro = ''
      buckets.forEach((d, k) => {
        if (!d) return
        const tw = A && A.pulso
          ? '>' + animAttr('fill-opacity', [o, n3(o * (1 - A.pulso.k)), o], A.pulso.t, (k / B) * A.pulso.t) + '</path>'
          : '/>'
        dentro += "<path d='" + d + "' fill='" + cor + "' fill-opacity='" + o + "'" + tw +
          "<path d='" + d + "' fill='" + cor + "' fill-opacity='" + o + "' transform='translate(0 " + r1(H) + ")'" + tw
      })
      corpo += A && A.drift
        ? '<g>' + "<animateTransform attributeName='transform' type='translate' values='0 0;0 " + r1(-H) + "' keyTimes='0;1' calcMode='linear' dur='" + r1(L.dur / P.animVel) + "s' repeatCount='indefinite'/>" + dentro + '</g>'
        : '<g>' + dentro + '</g>'
    })
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + W + ' ' + H + "' width='" + W + "' height='" + H + "'>" + corpo + '</svg>'
  }

  // ---------------------------------------------------------------- gerador
  // opts.animar === false força a versão estática (o motor usa-o p.ex. com prefers-reduced-motion).
  function gerar(P, W, H, opts) {
    const est = ESTILOS[P.estilo]
    const U = Math.max(360, Math.max(W, H))
    const passo = limita(Math.max(W, H) / 100, 9, 20)
    const modo = est.modo || 'linhas'

    const cxp = P.centro[0] * W, cyp = P.centro[1] * H
    const q = P.animQtd
    const anim = !opts || opts.animar !== false ? (q > 0 ? P.anim || [] : []) : []
    const animado = anim.length > 0
    const tem = t => anim.indexOf(t) >= 0

    // movimento: amplitudes em px, períodos em s (divididos pela velocidade)
    const mov = {}
    let extra = 0 // área extra gerada em volta, para o movimento nunca “descobrir” margens
    if (animado) {
      const mx = Math.max(W, H)
      if (tem('drift') && modo !== 'malha') {
        mov.drift = { ax: 0.06 * mx * q, ay: 0.05 * mx * q, tx: 46 / P.animVel, ty: 61 / P.animVel }
        extra += Math.max(mov.drift.ax, mov.drift.ay)
      }
      if (tem('rotate')) {
        const R = Math.max(Math.hypot(cxp, cyp), Math.hypot(W - cxp, cyp), Math.hypot(cxp, H - cyp), Math.hypot(W - cxp, H - cyp))
        mov.rotate = { ang: 5 * q, t: 64 / P.animVel, cx: cxp, cy: cyp }
        if (modo !== 'malha') extra += R * rad(5 * q)
      }
      if (tem('breathe')) mov.breathe = { s: 0.07 * q, t: 28 / P.animVel, cx: cxp, cy: cyp }
      // múltiplo do passo da malha: os vértices coincidem com os da versão estática
      extra = Math.ceil(Math.min(extra, 0.45 * mx) / passo) * passo
    }
    const pulso = animado && tem('pulse') ? { k: limita(0.6 * q, 0, 0.92), t: (modo === 'grade' ? 6 : 9) / P.animVel } : null
    const A = animado ? { mov, pulso, drift: tem('drift'), rotate: tem('rotate'), breathe: tem('breathe') } : null

    const m = passo * 2 + extra
    const ox = -m, oy = -m
    const nx = Math.ceil((W + 2 * m) / passo) + 1
    const ny = Math.ceil((H + 2 * m) / passo) + 1

    const c = {
      W: W / U, H: H / U, cx: cxp / U, cy: cyp / U,
      r: criarRuido(P.seed), escala: P.escala, angulo: P.angulo, d2: 1
    }
    c.d2 = Math.max(
      Math.pow(c.cx, 2) + Math.pow(c.cy, 2),
      Math.pow(c.W - c.cx, 2) + Math.pow(c.cy, 2),
      Math.pow(c.cx, 2) + Math.pow(c.H - c.cy, 2),
      Math.pow(c.W - c.cx, 2) + Math.pow(c.H - c.cy, 2)
    ) || 1

    const pal = paleta(P)
    const op = P.opacidade
    let svg = ''
    let svgAnimado = false

    if (modo === 'grade') {
      svg = gradeSvg(est, P, c, W, H, U, pal, extra, A)
    } else if (modo === 'malha') {
      if (animado) {
        svg = svgAurora(P, c, pal, W, H, A)
        svgAnimado = true
      }
    } else if (modo === 'cubo') {
      svg = cubosSvg(P, W, H, A)
      svgAnimado = animado
    } else if (modo === 'estrelas') {
      svg = estrelasSvg(P, pal, W, H, A)
      svgAnimado = animado
    } else if (modo === 'linhas') {
      const campo = est.campo(c)
      const F = new Float32Array(nx * ny)
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) F[j * nx + i] = campo((ox + i * passo) / U, (oy + j * passo) / U)
      }

      let niveis = est.niveis(c, P.niveis)
      // área extra: continua a série de níveis (em número par à frente, para manter a alternância
      // principal / suave) nos estilos em que os níveis dependem do tamanho do elemento
      if (extra > 0 && est.estende && niveis.length >= 2) {
        const delta = niveis[1] - niveis[0]
        if (delta > 0) {
          let k = Math.ceil((extra * 1.5) / U / delta)
          k = Math.min(k + (k % 2), 60)
          const ini = niveis[0], fim = niveis[niveis.length - 1]
          const antes = [], depois = []
          for (let i = k; i >= 1; i--) antes.push(ini - i * delta)
          for (let i = 1; i <= k; i++) depois.push(fim + i * delta)
          niveis = antes.concat(niveis, depois)
        }
      }
      const minD = passo * 1.5
      const principais = []
      const suaves = []
      niveis.forEach((nv, k) => {
        const alvo = k % 2 === 0 ? principais : suaves
        contornos(F, nx, ny, ox, oy, passo, nv).forEach(ct => {
          if (ct.pts.length < 6) return
          const d = caminho(ct.pts, ct.fechada, minD)
          if (d) alvo.push(d)
        })
      })

      // pv: valores de opacidade animados (pulse) — alternados: as principais esbatem quando as suaves reforçam
      const traco = (ds, cor, o, w, pv) =>
        ds.length
          ? "<path d='" + ds.join('') + "' fill='none' stroke='" + rgbStr(cor) + "' stroke-opacity='" + +o.toFixed(3) +
            "' stroke-width='" + +w.toFixed(2) + "' stroke-linecap='round' stroke-linejoin='round'" +
            (pv ? '>' + animAttr('stroke-opacity', pv, pulso.t) + '</path>' : '/>')
          : ''
      const o1 = 0.74 * op, o2 = 0.52 * op
      const pv1 = pulso ? [n3(o1), n3(o1 * (1 - pulso.k)), n3(o1)] : null
      const pv2 = pulso ? [n3(o2), n3(Math.min(1, o2 * (1 + 1.1 * pulso.k))), n3(o2)] : null
      let corpo = traco(suaves, pal.suave, o2, 0.9 * P.largura, pv2) + traco(principais, pal.linha, o1, P.largura, pv1)
      if (A) corpo = envolver(corpo, mov)
      svg =
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + W + ' ' + H + "' width='" + W + "' height='" + H + "'>" +
        corpo +
        '</svg>'
    }

    // fundo em camadas (por cima → por baixo): linhas, brilho difuso, gradiente radial, linear
    const pc = r1(P.centro[0] * 100) + '% ' + r1(P.centro[1] * 100) + '%'
    const b = pal.base
    const camadas = []
    if (svg) {
      const uri = 'data:image/svg+xml,' + svg.replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')
      camadas.push('url("' + uri + '")')
    }
    if (modo === 'malha' && !svgAnimado) Array.prototype.push.apply(camadas, camadasAurora(P, c, pal))
    if (modo === 'cubo') {
      // riscas diagonais do palco (o original: repeating-linear-gradient 135deg)
      const kk = P.escala
      const faixa = r1(60 * kk)
      const aC = mistura(b, BRANCO, 0.05)
      const cC = mistura(b, BRANCO, 0.18)
      camadas.push('repeating-linear-gradient(' + r1(135 + P.angulo) + 'deg, ' + rgba(aC) + ' 0px, ' + rgba(aC) + ' ' + faixa + 'px, ' + rgba(aC, 0.6) + ' ' + r1(faixa + 10 * kk) + 'px, ' + rgba(cC) + ' ' + r1(faixa + 70 * kk) + 'px)')
    } else if (modo === 'estrelas') {
      // aqui o brilho é o gradiente radial vindo de baixo (o “glow” do céu)
      if (pal.glow) camadas.push('radial-gradient(ellipse at ' + pc + ', ' + rgba(pal.glow) + ' 0%, ' + rgba(b) + ' 100%)')
    } else if (pal.glow) {
      const g = pal.glow
      camadas.push(
        'radial-gradient(ellipse 72% 82% at ' + pc + ', ' + rgba(escala(g, 1.25), 0.3) + ' 0%, ' + rgba(escala(g, 0.85), 0.13) + ' 32%, transparent 65%)',
        'radial-gradient(ellipse 48% 65% at ' + pc + ', ' + rgba(g, 0.92) + ' 0%, ' + rgba(mistura(b, g, 0.65), 0.78) + ' 34%, ' +
          rgba(mistura(b, g, 0.3), 0.52) + ' 66%, ' + rgba(b, 0.96) + ' 100%)'
      )
      camadas.push('linear-gradient(115deg, ' + rgba(b) + ' 0%, ' + rgba(mistura(b, g, 0.15)) + ' 48%, ' + rgba(b) + ' 100%)')
    } else {
      camadas.push('linear-gradient(115deg, ' + rgba(b) + ' 0%, ' + rgba(mistura(b, pal.linha, 0.1)) + ' 48%, ' + rgba(b) + ' 100%)')
    }
    const css =
      'background-image:' + camadas.join(',') + ';background-size:100% 100%;background-repeat:no-repeat;background-color:' + rgba(b)
    return { svg, css, paleta: pal, parametros: P, animado }
  }

  // ---------------------------------------------------------------- motor (DOM)
  function iniciarMotor(cfg, prefixo, presets) {
    const reToken = new RegExp('(^|:)' + esc(prefixo + 'custom-bg') + '(-[a-z-]+)?(\\[|!?$)')
    const alvos = new Map() // elemento → { id, tag, ro, t, w, h, chave, pronto }
    const nossos = new WeakSet()
    const cache = new Map() // chave → css
    const MARGEM = 200 // px: o fundo volta a animar um pouco antes de entrar no ecrã
    let contador = 0
    let agendado = false

    // as variáveis não herdam: senão todos os filhos de um custom-bg seriam alvos
    let registada = false
    try {
      if (global.CSS && typeof global.CSS.registerProperty === 'function') {
        VARS.forEach(v => {
          try {
            global.CSS.registerProperty({ name: '--cbg-' + v, syntax: '*', inherits: false })
          } catch (e) {
            if (!(e && e.name === 'InvalidModificationError')) throw e
          }
        })
        registada = true
      }
    } catch (e) {
      registada = false
    }

    function lerVars(el) {
      const cs = getComputedStyle(el)
      const o = {}
      let algum = false
      VARS.forEach(v => {
        const x = cs.getPropertyValue('--cbg-' + v).trim()
        if (x) {
          o[v] = x
          algum = true
        }
      })
      return algum ? o : null
    }

    function ehAlvo(el) {
      let ok = false
      for (const c of el.classList) {
        if (reToken.test(c)) {
          ok = true
          break
        }
      }
      return ok && !!lerVars(el)
    }

    const sel = a => '[data-cbg="' + a.id + '"]'

    // prefers-reduced-motion: fundo estático (a menos que respeitarMovimentoReduzido: false)
    const mqReduz = typeof global.matchMedia === 'function' ? global.matchMedia('(prefers-reduced-motion: reduce)') : null
    const reduzido = () => cfg.respeitarMovimentoReduzido !== false && !!(mqReduz && mqReduz.matches)
    const aoMudarReduzido = () => {
      alvos.forEach(a => { a.chave = '' })
      agendar()
    }
    if (mqReduz) {
      if (mqReduz.addEventListener) mqReduz.addEventListener('change', aoMudarReduzido)
      else if (mqReduz.addListener) mqReduz.addListener(aoMudarReduzido)
    }

    function noEcra(el) {
      const r = el.getBoundingClientRect()
      const vh = global.innerHeight || document.documentElement.clientHeight
      const vw = global.innerWidth || document.documentElement.clientWidth
      return r.bottom > -MARGEM && r.top < vh + MARGEM && r.right > -MARGEM && r.left < vw + MARGEM
    }

    function actualizar(el, a) {
      const w = Math.round(el.offsetWidth / 8) * 8
      const h = Math.round(el.offsetHeight / 8) * 8
      if (!w || !h) return
      const vars = lerVars(el)
      if (!vars) return
      const P0 = resolver(vars, presets, true)
      const animar = P0.anim.length > 0 && P0.animQtd > 0 && !reduzido() && a.visivel !== false
      const chave = JSON.stringify(vars) + '|' + w + 'x' + h + (animar ? '|anim' : '')
      if (chave === a.chave) return
      a.chave = chave
      let css = cache.get(chave)
      if (!css) {
        css = gerar(resolver(vars, presets), w, h, { animar }).css
        cache.set(chave, css)
        if (cache.size > 32) cache.delete(cache.keys().next().value)
      }
      const pseudo = cfg.pseudo === 'after' ? '::after' : '::before'
      a.tag.textContent =
        ':where(' + sel(a) + '){position:relative;isolation:isolate}' +
        sel(a) + pseudo + '{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;' + css + '}'
    }

    function registar(el) {
      const a = { id: ++contador, tag: document.createElement('style'), ro: null, io: null, t: 0, chave: '', pronto: false, visivel: true }
      a.tag.setAttribute('data-breeze', 'backgrounds')
      nossos.add(a.tag)
      el.setAttribute('data-cbg', String(a.id))
      document.head.appendChild(a.tag)
      alvos.set(el, a)
      // só anima enquanto está (quase) visível; o estado inicial é lido já, para não gerar duas vezes
      if (typeof IntersectionObserver !== 'undefined') {
        a.visivel = noEcra(el)
        a.io = new IntersectionObserver(es => {
          const v = es[es.length - 1].isIntersecting
          if (v === a.visivel) return
          a.visivel = v
          actualizar(el, a)
        }, { rootMargin: MARGEM + 'px' })
        a.io.observe(el)
      }
      if (typeof ResizeObserver !== 'undefined') {
        a.ro = new ResizeObserver(() => {
          if (!a.pronto) {
            a.pronto = true
            actualizar(el, a)
            return
          }
          clearTimeout(a.t)
          a.t = setTimeout(() => actualizar(el, a), 90)
        })
        a.ro.observe(el)
      } else {
        actualizar(el, a)
      }
    }

    function remover(el) {
      const a = alvos.get(el)
      if (!a) return
      if (a.ro) a.ro.disconnect()
      if (a.io) a.io.disconnect()
      clearTimeout(a.t)
      a.tag.remove()
      alvos.delete(el)
      if (el.isConnected) el.removeAttribute('data-cbg')
    }

    function varrer() {
      agendado = false
      if (!document.body) return
      document.querySelectorAll('[class*="custom-bg"]').forEach(el => {
        const a = alvos.get(el)
        const activo = ehAlvo(el)
        if (activo && !a) registar(el)
        else if (activo && a) actualizar(el, a)
        else if (!activo && a) remover(el)
      })
      alvos.forEach((_, el) => {
        if (!el.isConnected) remover(el)
      })
    }

    const nosso = n => (n.nodeType === 1 && nossos.has(n)) || n.nodeType === 3
    // rAF duplo: dá tempo ao Breeze de inserir as regras das classes novas
    function agendar(mutacoes) {
      if (mutacoes && mutacoes.length && mutacoes.every(m =>
        (m.target.nodeType === 1 && nossos.has(m.target)) ||
        (m.type === 'childList' && [].every.call(m.addedNodes, nosso) && [].every.call(m.removedNodes, nosso)))) return
      if (agendado) return
      agendado = true
      requestAnimationFrame(() => requestAnimationFrame(varrer))
    }

    new MutationObserver(agendar).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    })
    global.addEventListener('resize', () => agendar(), { passive: true }) // variantes md:/lg: …
    global.addEventListener('load', () => agendar())
    // variantes de estado (hover:custom-bg-color[…], focus:…)
    ;['mouseover', 'mouseout', 'focusin', 'focusout'].forEach(ev =>
      document.addEventListener(ev, e => {
        if (e.target && e.target.closest && e.target.closest('[class*=":custom-bg"]')) agendar()
      }, true))
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => agendar())
    else agendar()

    return { varrer }
  }

  // ----------------------------------------------------------------- plugin
  function criar(opcoes) {
    const cfg = Object.assign({}, PADROES, opcoes)
    const presets = Object.assign({}, cfg.presets)
    let motor = null
    return {
      nome: 'backgrounds',
      versao: VERSAO,
      setup(ctx) {
        const prefixo = (ctx.config && ctx.config.prefix) || ''
        // Se o Breeze já aplicou o prefixo (use() depois do init), aplicamo-lo nós.
        const fixas = (ctx.config && ctx.config.classesFixas) || {}
        const jaPrefixado = prefixo && prefixo + 'block' in fixas
        const nome = n => (jaPrefixado ? prefixo + n : n)

        Object.keys(CLASSES).forEach(n => ctx.addFixedClass(nome(n), CLASSES[n]))
        Object.keys(MAPEAMENTOS).forEach(p => ctx.addMapping(nome(p), MAPEAMENTOS[p]))

        if (typeof document === 'undefined') return
        if (!motor) motor = iniciarMotor(cfg, prefixo, presets)

        // use() depois do init: reprocessa os elementos já existentes
        if (global.BreezeCSS && typeof global.BreezeCSS.processar === 'function') {
          Promise.resolve().then(() => global.BreezeCSS.processar())
        }
      },
      actualizar() {
        if (motor) motor.varrer()
      },
      registar(nome, preset) {
        presets[nome] = preset
        if (motor) motor.varrer()
      },
      gerar(bruto, w, h, opts) {
        return gerar(resolver(bruto, presets), Math.max(1, Math.round(w || 1280)), Math.max(1, Math.round(h || 720)), opts)
      },
      estilos() {
        return Object.keys(Object.assign({}, PRESETS_BUILTIN, presets))
      }
    }
  }

  const plugin = Object.assign(criar(), { criar, versao: VERSAO })
  global.BreezeBackgrounds = plugin
  if (typeof module !== 'undefined' && module.exports) module.exports = plugin
})(typeof window !== 'undefined' ? window : globalThis)


;/* Regista o plugin antes do init do Breeze, preservando a BreezeConfig do utilizador.
   Para desactivar: window.BreezeConfig = { Glass: false } */
/**
 * BreezeCSS v2.4.0 – breeze.bundle.js
 * Bundle sem módulos ES – compatível com <script src="...">
 * Autor: Pedro de Oliveira
 *
 * Novidades v2.4.0:
 *  • Limpeza automática das regras de classes que saíram do DOM (gcLimiar,
 *    por omissão 2000; 0 desactiva), BreezeCSS.coletar() e stats().regrasActivas.
 *
 * Novidades v2.3.1:
 *  • Variantes contextuais: focus-within, group-hover, group-focus-within,
 *    peer-hover/focus/checked/disabled/invalid.
 *  • Media contextuais: max-<breakpoint>, motion-reduce, motion-safe, print.
 *  • Ordenação estável das media queries com inserção live optimizada.
 *
 * Novidades v2.2.5:
 *  • "_" vira espaço também dentro de calc(), clamp(), min(), max(), gradientes,
 *    rgb(), etc. (ex: w[calc(100%_-_20px)]). Preservado em url(), var(), env(),
 *    attr() e src(), onde o "_" faz parte do valor.
 *  • Suporte a mask (sempre com -webkit- incluído):
 *      arbitrárias: mask[...], mask-image[...], mask-gradient[to_bottom,#000,transparent],
 *                   mask-size[...], mask-pos[...], mask-repeat[...], mask-mode[...],
 *                   mask-clip[...], mask-origin[...], mask-composite[...], mask-border[...]
 *      fixas:       mask-none, mask-no-repeat, mask-repeat-x/y, mask-contain, mask-cover,
 *                   mask-center, mask-alpha, mask-luminance, mask-add/subtract/intersect/exclude,
 *                   mask-clip-*, mask-origin-*, mask-type-*, mask-fade-t/r/b/l
 *
 * Novidades v2.2.4:
 *  • text-stroke[valor]   – -webkit-text-stroke arbitrário (ex: text-stroke[2px_#000])
 *  • Novas classes fixas: scroll-smooth, scroll-auto, break-word, break-all,
 *    line-clamp-*, sr-only, not-sr-only, backface-hidden, touch-none, touch-auto,
 *    overflow-clip, text-wrap, text-nowrap, text-balance
 *  • scrollSmooth: true (default) – injeta html { scroll-behavior: smooth }
 *    automaticamente; desative com BreezeConfig = { scrollSmooth: false }
 *  • Blend modes completos:
 *      mix-blend-*  (mix-blend-mode)        → mix-blend-multiply, mix-blend-difference, …
 *      bg-blend-*   (background-blend-mode) → bg-blend-overlay, bg-blend-luminosity, …
 *      mix-blend[valor] / bg-blend[valor]   – formas arbitrárias
 *
 * Novidades v2.2.3:
 *  • !important em classes fixas: flex!, hidden!, rounded! (e com variantes: hover:flex!)
 *  • !important em componentes:   btn! aplica !important a todas as propriedades internas
 *  • Aliases flex: grow[n], shrink[n], basis[valor] (mais ergonómicos que flex-g/flex-basis)
 *  • flex-g removido em favor de grow (flex-g mantido por compatibilidade)
 *  • Debounce no MutationObserver via requestAnimationFrame (batching de mutações)
 *  • safelist: classes pré-geradas mesmo antes de aparecerem no DOM
 *  • prefix: evita conflitos com outras frameworks (ex: bz-)
 *  • Minificador melhorado: remove espaços desnecessários dentro das declarações
 *
 * Novidades v2.2.2:
 *  • Suporte a flex-basis
 *  • BreezeCSS.exportar() – exporta todo o CSS gerado como ficheiro .css
 *
 * Novidades v2.2.1:
 *  • Suporte a !important: basta terminar o valor com ! → bg[red!], w[100%!]
 *
 * Novidades v2.2.0:
 *  • border[solid_1px_#fff]     – shorthand completo (style? width? color?)
 *  • border-t/r/b/l[...]        – shorthand por lado (ex: border-t[2px_solid_red])
 *  • font-weight[100] / fw[700] – peso de fonte arbitrário
 *  • text-shadow[...]           – sombra de texto
 *  • transition[prop_dur_ease]  – transição arbitrária
 *  • Fixes: border-color/style já incluíam prefixos; melhor fallback de parse
 */

(function (global) {
  "use strict";

  function normalizarMatematica(valor) {
    if (!/\b(?:calc|min|max|clamp|round|mod|rem|abs|sign|hypot|pow|sqrt|log|exp|sin|cos|tan|asin|acos|atan|atan2)\(/i.test(valor)) return valor;
    const math = /^(?:calc|min|max|clamp|round|mod|rem|abs|sign|hypot|pow|sqrt|log|exp|sin|cos|tan|asin|acos|atan|atan2)$/i;
    const stack = []; let out = "", quote = "";
    for (let i=0;i<valor.length;i++) {
      const c=valor[i];
      if(c==='\\'){out+=valor.slice(i,i+2);i++;continue;}
      if(quote){out+=c;if(c===quote)quote="";continue;}
      if(c==='"'||c==="'"){quote=c;out+=c;continue;}
      if(c==='('){const name=(valor.slice(0,i).match(/[a-zA-Z][a-zA-Z0-9-]*$/)||[])[0]||"";stack.push((stack.at(-1)!==false || !stack.length) && (math.test(name)||(!name&&stack.at(-1)===true)));out+=c;continue;}
      if(c===')'){stack.pop();out+=c;continue;}
      if(stack.at(-1) && (c==='+'||c==='-')) {
        const left=out.trimEnd(), right=valor.slice(i+1).trimStart();
        if (/[\d%)]$/.test(left)|| /\d(?:[a-z]+)$/i.test(left)) {
          if (!/\d[eE]$/.test(left) && /^(?:[+\-\d.(]|(?:var|calc|min|max|clamp)\()/i.test(right)) {out=left+' '+c+' ';while(/\s/.test(valor[i+1]||''))i++;continue;}
        }
      }
      out+=c;
    }
    return out;
  }

  const cacheValidacaoCSS = new Map();
  function suportaValorCSS(prop, valor) {
    if (prop.startsWith("--") || typeof CSS === "undefined" || typeof CSS.supports !== "function") return true;
    const chave = prop + "\0" + valor;
    if (cacheValidacaoCSS.has(chave)) return cacheValidacaoCSS.get(chave);
    const valido = CSS.supports(prop, valor);
    if (cacheValidacaoCSS.size >= 4096) cacheValidacaoCSS.clear();
    cacheValidacaoCSS.set(chave, valido);
    return valido;
  }

  const cssEscape =
    typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape
      : (s) => s.replace(/([[\]{}()*+?.,\\^$|#\s:])/g, "\\$1");

  // ═══════════════════════════════════════════════════════════════════════
  // LOGGER
  // ═══════════════════════════════════════════════════════════════════════
  const Logger = (() => {
    const NIVEIS = { SILENCIOSO: 0, ERRO: 1, AVISO: 2, INFO: 3, DEBUG: 4 };
    let _nivel = NIVEIS.INFO;
    let _historico = [];
    const _maxHistorico = 200;
    const ESTILOS = {
      prefixo: "color: #00ff88; font-weight: bold;",
      debug: "color: #888;",
      info: "color: #4af;",
      aviso: "color: #fa0; font-weight: bold;",
      erro: "color: #f44; font-weight: bold;",
    };
    function _registar(nivel, nomeNivel, estilo, ...args) {
      if (_nivel < nivel) return;
      const entrada = {
        nivel: nomeNivel,
        mensagem: args.join(" "),
        timestamp: new Date().toISOString(),
      };
      _historico.push(entrada);
      if (_historico.length > _maxHistorico) _historico.shift();
      console.log(
        `%c[BreezeCSS v2]%c [${nomeNivel}]`,
        ESTILOS.prefixo,
        estilo,
        ...args,
      );
    }
    return {
      debug: (...a) => _registar(NIVEIS.DEBUG, "DEBUG", ESTILOS.debug, ...a),
      info: (...a) => _registar(NIVEIS.INFO, "INFO", ESTILOS.info, ...a),
      aviso: (...a) => _registar(NIVEIS.AVISO, "AVISO", ESTILOS.aviso, ...a),
      erro: (...a) => _registar(NIVEIS.ERRO, "ERRO", ESTILOS.erro, ...a),
      configurar({ nivel, silencioso } = {}) {
        if (silencioso) {
          _nivel = NIVEIS.SILENCIOSO;
          return;
        }
        const mapa = { debug: 4, info: 3, aviso: 2, erro: 1, silencioso: 0 };
        if (nivel !== undefined && mapa[nivel] !== undefined)
          _nivel = mapa[nivel];
      },
      obterHistorico: () => [..._historico],
      limpar: () => {
        _historico = [];
      },
      NIVEIS,
    };
  })();

  // ═══════════════════════════════════════════════════════════════════════
  // CACHE
  // ═══════════════════════════════════════════════════════════════════════
  const Cache = (() => {
    const regrasCSS = new Set();
    const classesResolvidas = new Map();
    const transformsPorChave = new Map();
    const componentes = new Map();
    const stats = { hits: 0, misses: 0, total: 0 };

    function temRegra(r) {
      stats.total++;
      if (regrasCSS.has(r)) {
        stats.hits++;
        return true;
      }
      stats.misses++;
      return false;
    }
    function registarRegra(r) {
      regrasCSS.add(r);
    }
    // Limpeza de classes que já não estão no DOM: permite que a regra volte a
    // ser inserida se a classe reaparecer.
    function removerRegra(r) {
      regrasCSS.delete(r);
    }
    function esquecerClasse(c) {
      classesResolvidas.delete(c);
    }
    function temClasse(c) {
      return classesResolvidas.has(c);
    }
    function obterClasse(c) {
      return classesResolvidas.get(c) || null;
    }
    function registarClasse(c, r) {
      classesResolvidas.set(c, r);
    }

    function obterTransforms(chave) {
      if (!transformsPorChave.has(chave))
        transformsPorChave.set(chave, new Map());
      return transformsPorChave.get(chave);
    }
    function atualizarTransform(chave, tipo, valor) {
      obterTransforms(chave).set(tipo, valor);
      return obterTransforms(chave);
    }
    function construirTransform(chave) {
      const t = obterTransforms(chave);
      if (t.size === 0) return null;
      const ordem = [
        "translateX",
        "translateY",
        "rotate",
        "scale",
        "scaleX",
        "scaleY",
        "skewX",
        "skewY",
      ];
      const partes = [];
      ordem.forEach((tipo) => {
        if (t.has(tipo)) partes.push(t.get(tipo));
      });
      t.forEach((v, tipo) => {
        if (!ordem.includes(tipo)) partes.push(v);
      });
      return partes.join(" ");
    }

    function registarComponente(n, c) {
      componentes.set(n, c);
    }
    function obterComponente(n) {
      return componentes.get(n) || null;
    }
    function temComponente(n) {
      return componentes.has(n);
    }

    function limpar() {
      regrasCSS.clear();
      classesResolvidas.clear();
      transformsPorChave.clear();
      stats.hits = 0;
      stats.misses = 0;
      stats.total = 0;
    }
    function obterStats() {
      return {
        ...stats,
        taxaAcerto:
          stats.total > 0
            ? ((stats.hits / stats.total) * 100).toFixed(1) + "%"
            : "0%",
        regrasCacheadas: regrasCSS.size,
        classesCacheadas: classesResolvidas.size,
      };
    }
    // Devolve todas as regras CSS registadas no cache (strings originais
    // tal como foram passadas ao insertRule — sempre utilizáveis).
    function obterTodasRegras() {
      return Array.from(regrasCSS);
    }

    return {
      temRegra,
      registarRegra,
      removerRegra,
      esquecerClasse,
      temClasse,
      obterClasse,
      registarClasse,
      apagarTransform: (chave) => transformsPorChave.delete(chave),
      obterTransforms,
      atualizarTransform,
      construirTransform,
      registarComponente,
      obterComponente,
      temComponente,
      limpar,
      obterStats,
      obterTodasRegras,
    };
  })();

  // ═══════════════════════════════════════════════════════════════════════
  // RENDERER
  // ═══════════════════════════════════════════════════════════════════════
  const Renderer = (() => {
    let _config = null;
    let _tagEstilo = null;
    let _sheet = null;
    let _modoOffline = false;
    let _regrasOffline = [];
    let _globaisLive = 0;
    let _globaisOffline = 0;
    // Índice das regras de classe da folha live (a partir de _globaisLive), na
    // mesma ordem que sheet.cssRules. Guarda o rank de cada regra (calculado uma
    // só vez, sem ler cssText) e, nas transforms, a chave para as substituir.
    let _entradasLive = [];
    const _transformLive = new Map(); // chaveTransform -> entrada em _entradasLive

    // Ordem da cascata: base → max (larguras decrescentes) → min
    // (larguras crescentes) → motion → print. Só analisa cada regra UMA
    // vez, na inserção; a pesquisa binária usa os ranks em cache.
    function _rankRegra(regra) {
      if (!regra.startsWith("@media")) return 0;
      const min = /\(min-width:\s*([\d.]+)(px|rem|em)\)/i.exec(regra);
      const max = /\(max-width:\s*(?:calc\()?([\d.]+)(px|rem|em)/i.exec(regra);
      const px = (m) => Number(m[1]) * (m[2].toLowerCase() === "px" ? 1 : 16);
      const largura = min ? px(min) : max ? 0.5 - Math.min(px(max), 1000000) / 10000000 : 0.75;
      if (/\bprint\b/i.test(regra.split("{")[0])) return 3000000 + largura;
      if (/prefers-reduced-motion:\s*(?:reduce|no-preference)/i.test(regra.split("{")[0])) return 2000000 + largura;
      return largura;
    }

    function _ordenarOffline() {
      const globais = _regrasOffline.slice(0, _globaisOffline);
      const classes = _regrasOffline.slice(_globaisOffline);
      // sort estável (ES2019+) mantém a ordem de chegada dentro do rank.
      const ranks = new Map();
      const rank = r => { if (!r.startsWith("@media")) return 0; if (!ranks.has(r)) ranks.set(r, _rankRegra(r)); return ranks.get(r); };
      return globais.concat(classes.sort((a, b) => rank(a) - rank(b)));
    }

    function inicializar(config) {
      _config = config;
    }
    function ativarModoOffline() {
      _modoOffline = true;
      _regrasOffline = [];
      _globaisOffline = 0;
    }
    function desativarModoOffline() {
      _modoOffline = false;
    }
    function obterRegrasOffline() {
      return _ordenarOffline();
    }

    function _obterSheet() {
      if (_sheet) return _sheet;
      _tagEstilo = document.createElement("style");
      _tagEstilo.id = "breeze-v2-estilos";
      _tagEstilo.setAttribute("data-breeze", "v2");
      document.head.appendChild(_tagEstilo);
      _sheet = _tagEstilo.sheet;
      return _sheet;
    }

    // Insere uma regra de classe na posição ordenada por rank (estável: depois
    // de todas as regras com rank <= ao dela). Pesquisa binária sobre os ranks
    // em cache: O(log n) comparações e nenhuma leitura de cssText.
    function _inserirOrdenadoLive(sheet, regra, chaveTransform, classe) {
      const rank = _rankRegra(regra);
      let lo = 0;
      let hi = _entradasLive.length;
      while (lo < hi) {
        const meio = (lo + hi) >>> 1;
        if (_entradasLive[meio].rank <= rank) lo = meio + 1;
        else hi = meio;
      }
      sheet.insertRule(regra, _globaisLive + lo); // pode lançar: o índice só é actualizado depois
      // classe: classe do DOM a que a regra pertence (null = nunca é limpa);
      // chave: chave da transform, para a apagar da cache na limpeza.
      const entrada = { rank, regra, classe: classe || null, chave: classe ? chaveTransform || null : null };
      _entradasLive.splice(lo, 0, entrada);
      if (chaveTransform) _transformLive.set(chaveTransform, entrada);
    }

    function _inserirRegra(regra, global = false, classe = null) {
      if (Cache.temRegra(regra)) return;
      Cache.registarRegra(regra);
      if (_modoOffline) {
        if (global) _regrasOffline.splice(_globaisOffline++, 0, regra);
        else _regrasOffline.push(regra);
        return;
      }
      const sheet = _obterSheet();
      try {
        if (global) {
          sheet.insertRule(regra, _globaisLive);
          _globaisLive++;
        } else {
          _inserirOrdenadoLive(sheet, regra, null, classe);
        }
        Logger.debug("Regra → " + regra);
      } catch (e) {
        Logger.erro("Falha: " + regra, e);
      }
    }

    function _aplicarVariantes(seletor, variantes) {
      for (const v of variantes || []) {
        const pseudo = _config.variantes[v];
        if (!pseudo) continue;
        seletor = pseudo.includes("&") ? pseudo.replace(/&/g, seletor) : seletor + pseudo;
      }
      return seletor;
    }

    function _construirSeletor(classeOriginal, variantes) {
      return _aplicarVariantes("." + cssEscape(classeOriginal), variantes);
    }

    function _comMediaQuery(bp, regra, medias = []) {
      const condicoes = [];
      if (bp && _config.breakpoints[bp]) condicoes.push(`(min-width: ${_config.breakpoints[bp]})`);
      for (const m of medias) {
        if (m === "print") condicoes.unshift("print");
        else if (m === "motion-reduce") condicoes.push("(prefers-reduced-motion: reduce)");
        else if (m === "motion-safe") condicoes.push("(prefers-reduced-motion: no-preference)");
        else if (m.startsWith("max-") && _config.breakpoints[m.slice(4)]) {
          const largura = _config.breakpoints[m.slice(4)];
          const px = /^([\d.]+)px$/.exec(largura);
          // Exclusivo: max-md acaba imediatamente antes de md.
          condicoes.push(`(max-width: ${px ? (Number(px[1]) - 0.02).toFixed(2) + "px" : `calc(${largura} - 0.02px)`})`);
        }
      }
      return condicoes.length ? `@media ${condicoes.join(" and ")} { ${regra} }` : regra;
    }

    function renderizar(resultados, classeOriginal, elemento) {
      if (!resultados || resultados.length === 0) return;
      resultados.forEach((r) => {
        if (r.eTransform) _renderizarTransform(r, classeOriginal, elemento);
        else _renderizarRegular(r, classeOriginal);
      });
    }

    function _renderizarRegular(r, classeOriginal) {
      const seletor = _construirSeletor(classeOriginal, r.variantes);
      const props = r.propriedade
        .split(";")
        .map((p) => p.trim())
        .filter(Boolean);
      const sufixo = r.importante ? " !important" : "";
      props.forEach((prop) => {
        if (r.tipo === "arbitrario" && !suportaValorCSS(prop, r.valor)) return;
        let regra = `${seletor} { ${prop}: ${r.valor}${sufixo}; }`;
        if (r.breakpoint || r.medias?.length)
          regra = _comMediaQuery(r.breakpoint, regra, r.medias);
        _inserirRegra(regra, false, classeOriginal);
      });
    }

    function limparTransforms(id) {
      if (_modoOffline || !id) return;
      const prefixo = `elem:${id}::`;
      for (const [chave, entrada] of _transformLive) {
        if (!chave.startsWith(prefixo)) continue;
        const i = _entradasLive.indexOf(entrada);
        if (i >= 0) { _sheet.deleteRule(_globaisLive + i); _entradasLive.splice(i, 1); }
        _transformLive.delete(chave);
        Cache.apagarTransform(chave);
      }
    }
    function _renderizarTransform(r, classeOriginal, elemento) {
      const chaveContexto = `${r.breakpoint || ""}|${(r.medias || []).join(",")}|${(r.variantes || []).join(",")}`;
      let seletorRegra, chaveTransform;

      if (elemento && typeof elemento.getAttribute === "function") {
        const breezeId = elemento.getAttribute("data-breeze-id");
        if (breezeId) {
          chaveTransform = `elem:${breezeId}::${chaveContexto}`;
          seletorRegra = _aplicarVariantes(`[data-breeze-id="${breezeId}"]`, r.variantes);
        }
      }

      if (!chaveTransform) {
        const seletorClasse = _construirSeletor(classeOriginal, r.variantes);
        chaveTransform = `cls:${seletorClasse}::${chaveContexto}`;
        seletorRegra = seletorClasse;
      }

      Cache.atualizarTransform(chaveTransform, r.tipoTransform, r.valor);
      const transformCombinado = Cache.construirTransform(chaveTransform);
      if (!transformCombinado) return;

      if (!_modoOffline && _sheet) {
        // A regra anterior desta mesma chave (elemento/classe + contexto) é
        // localizada pelo Map, sem percorrer a folha nem ler cssText.
        const anterior = _transformLive.get(chaveTransform);
        if (anterior) {
          _transformLive.delete(chaveTransform);
          const i = _entradasLive.indexOf(anterior);
          if (i !== -1) {
            try {
              _sheet.deleteRule(_globaisLive + i);
              _entradasLive.splice(i, 1);
            } catch (e) {
              /* ignorar */
            }
          }
        }
      }

      const sufixo = r.importante ? " !important" : "";
      let regra = `${seletorRegra} { transform: ${transformCombinado}${sufixo}; }`;
      if (r.breakpoint || r.medias?.length)
        regra = _comMediaQuery(r.breakpoint, regra, r.medias);

      // Transforms não usam Cache.temRegra: a combinação muda a cada
      // classe processada e deve substituir a versão anterior.
      if (_modoOffline) {
        _regrasOffline.push(regra);
        return;
      }
      const sheet = _obterSheet();
      try {
        // transforms por classe (cls:) podem ser limpas por classe; as por
        // elemento (elem:) já são limpas quando o elemento é desmontado.
        _inserirOrdenadoLive(sheet, regra, chaveTransform, chaveTransform.startsWith("cls:") ? classeOriginal : null);
        Logger.debug("Transform → " + regra);
      } catch (e) {
        Logger.erro("Falha transform: " + regra, e);
      }
    }

    function inserirRegrasGlobais(regrasGlobais) {
      for (const sel in regrasGlobais) {
        const props = regrasGlobais[sel];
        if (sel.startsWith("@media ")) {
          for (const seletor in props) {
            const decl = Object.entries(props[seletor])
              .map(([p, v]) => `${p}: ${v}`).join("; ");
            _inserirRegra(`${sel} { ${seletor} { ${decl}; } }`, true);
          }
        } else {
          const decl = Object.entries(props)
            .map(([p, v]) => `${p}: ${v}`).join("; ");
          _inserirRegra(`${sel} { ${decl}; }`, true);
        }
      }
    }

    function inserirVariaveisCSS(tema) {
      if (!tema) return;
      const vars = [];
      if (tema.cores)
        Object.entries(tema.cores).forEach(([n, v]) =>
          vars.push(`--breeze-${n}: ${v}`),
        );
      if (tema.espacamento)
        Object.entries(tema.espacamento).forEach(([n, v]) =>
          vars.push(`--breeze-spacing-${n}: ${v}`),
        );
      if (tema.fontes)
        Object.entries(tema.fontes).forEach(([n, v]) =>
          vars.push(`--breeze-font-${n}: ${v}`),
        );
      if (vars.length > 0) _inserirRegra(`:root { ${vars.join("; ")}; }`, true);
      _inserirKeyframes();
    }

    function _inserirKeyframes() {
      const keyframes = [
        `@keyframes breeze-spin { to { transform: rotate(360deg); } }`,
        `@keyframes breeze-ping { 75%, 100% { transform: scale(2); opacity: 0; } }`,
        `@keyframes breeze-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`,
        `@keyframes breeze-bounce { 0%, 100% { transform: translateY(-25%); animation-timing-function: cubic-bezier(0.8,0,1,1); } 50% { transform: translateY(0); animation-timing-function: cubic-bezier(0,0,0.2,1); } }`,
        `@keyframes breeze-fade-in { from { opacity: 0; } to { opacity: 1; } }`,
        `@keyframes breeze-slide-in { from { transform: translateY(-10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`,
      ];
      keyframes.forEach((kf) => {
        if (!Cache.temRegra(kf)) {
          Cache.registarRegra(kf);
          if (!_modoOffline) {
            try {
              _obterSheet().insertRule(kf, _globaisLive++);
            } catch (e) {
              /* ignorar */
            }
          } else {
            _regrasOffline.splice(_globaisOffline++, 0, kf);
          }
        }
      });
    }

    function gerarCSSEstatico(minificar = false) {
      const regras = _ordenarOffline();
      return minificar ? regras.join("") : regras.join("\n");
    }

    // ─────────────────────────────────────────────────────────────────
    // obterRegrasDOMAtual
    // Lê as cssRules da <style> tag ao vivo e reconstrói CSS utilizável.
    // Usa rule.style para extrair declarações (evita bug do browser que
    // serializa cssText com blocos vazios em seletores escapados).
    // ─────────────────────────────────────────────────────────────────
    function obterRegrasDOMAtual() {
      if (!_sheet) return [];
      const linhas = [];
      const rules = Array.from(_sheet.cssRules || []);

      function _serializarEstilo(style) {
        // Lê cada propriedade declarada e reconstrói "prop: valor".
        // getPropertyValue pode devolver "" para "0" em alguns engines —
        // usamos acesso camelCase como fallback.
        const decls = [];
        for (let i = 0; i < style.length; i++) {
          const prop = style[i];
          let val = style.getPropertyValue(prop);
          const prio = style.getPropertyPriority(prop);
          if (val === "" || val === undefined) {
            const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
            val = style[camel] != null ? String(style[camel]) : "";
          }
          if (val !== "" && val !== undefined) {
            decls.push(`  ${prop}: ${val}${prio ? " !" + prio : ""};`);
          }
        }
        return decls.join("\n");
      }

      function _serializarRegra(rule, indent) {
        const pad = indent || "";

        // CSSStyleRule (regra normal com seletor)
        if (rule.type === 1 && rule.style) {
          const decls = _serializarEstilo(rule.style);
          // Seletor: preferir selectorText que o browser normaliza
          const sel = rule.selectorText || "";
          if (!decls) return null; // regra vazia — ignorar
          return `${pad}${sel} {\n${decls}\n${pad}}`;
        }

        // CSSMediaRule (@media)
        if (rule.type === 4 && rule.cssRules) {
          const cond = rule.conditionText || rule.media?.mediaText || "";
          const inner = Array.from(rule.cssRules)
            .map((r) => _serializarRegra(r, pad + "  "))
            .filter(Boolean)
            .join("\n");
          if (!inner) return null;
          return `${pad}@media ${cond} {\n${inner}\n${pad}}`;
        }

        // CSSKeyframesRule (@keyframes)
        if (rule.type === 7 && rule.cssRules) {
          const nome = rule.name || "";
          const inner = Array.from(rule.cssRules)
            .map((r) => {
              const decls = _serializarEstilo(r.style);
              return decls
                ? `  ${r.keyText} {\n${decls.replace(/^/gm, "  ")}\n  }`
                : null;
            })
            .filter(Boolean)
            .join("\n");
          if (!inner) return null;
          return `${pad}@keyframes ${nome} {\n${inner}\n${pad}}`;
        }

        // Fallback para outros tipos (@font-face, etc.) — usar cssText
        if (rule.cssText) return pad + rule.cssText;
        return null;
      }

      for (const rule of rules) {
        const linha = _serializarRegra(rule, "");
        if (linha) linhas.push(linha);
      }

      return linhas;
    }

    // Remove da folha as regras de classes que já não estão no DOM (vivas =
    // Set de classes em uso). Devolve quantas regras removeu. Regras globais,
    // de plugins, de safelist e transforms por elemento nunca são tocadas.
    function coletarInativas(vivas) {
      if (_modoOffline || !_sheet) return 0;
      const removidas = new Set();
      let n = 0;
      for (let i = _entradasLive.length - 1; i >= 0; i--) {
        const e = _entradasLive[i];
        if (!e.classe || vivas.has(e.classe)) continue;
        try {
          _sheet.deleteRule(_globaisLive + i);
        } catch (err) {
          continue;
        }
        e.removida = true;
        n++;
        if (e.chave) {
          _transformLive.delete(e.chave);
          Cache.apagarTransform(e.chave);
        } else {
          Cache.removerRegra(e.regra);
        }
        removidas.add(e.classe);
      }
      if (n) _entradasLive = _entradasLive.filter((e) => !e.removida);
      removidas.forEach((c) => Cache.esquecerClasse(c));
      return n;
    }
    function tamanhoLive() {
      return _entradasLive.length;
    }

    function limpar() {
      if (_tagEstilo) {
        _tagEstilo.remove();
        _tagEstilo = null;
        _sheet = null;
      }
      _globaisLive = 0;
      _entradasLive = [];
      _transformLive.clear();
    }

    return {
      inicializar,
      renderizar,
      limparTransforms,
      inserirRegrasGlobais,
      inserirVariaveisCSS,
      ativarModoOffline,
      desativarModoOffline,
      obterRegrasOffline,
      gerarCSSEstatico,
      obterRegrasDOMAtual,
      coletarInativas,
      tamanhoLive,
      limpar,
    };
  })();

  // ═══════════════════════════════════════════════════════════════════════
  // BORDER SHORTHAND PARSER
  // ═══════════════════════════════════════════════════════════════════════
  const ESTILOS_BORDA = new Set([
    "none",
    "hidden",
    "dotted",
    "dashed",
    "solid",
    "double",
    "groove",
    "ridge",
    "inset",
    "outset",
    "initial",
    "inherit",
    "unset",
  ]);

  const REGEX_LARGURA_BORDA =
    /^(\d+(\.\d+)?(px|em|rem|%|vw|vh|pt|cm|mm)|thin|medium|thick)$/i;

  function _parece_cor(v) {
    return (
      /^#[0-9a-fA-F]{3,8}$/.test(v) ||
      /^rgba?\(/.test(v) ||
      /^hsla?\(/.test(v) ||
      /^var\(/.test(v) ||
      /^(transparent|currentColor|black|white|red|green|blue|yellow|orange|purple|pink|gray|grey|inherit|initial|unset)$/i.test(
        v,
      )
    );
  }

  function parsearBorderShorthand(valorBruto, lado = "", resolverCor = (v) => v) {
    const valor = valorBruto.replace(/_/g, " ");
    const partes = _splitRespeitandoParenteses(valor);

    const resultado = [];
    const propStyle = `border${lado}-style`;
    const propWidth = `border${lado}-width`;
    const propColor = `border${lado}-color`;

    let temStyle = false,
      temWidth = false,
      temColor = false;

    for (const parte of partes) {
      const corResolvida = resolverCor(parte);
      if (!temStyle && ESTILOS_BORDA.has(parte.toLowerCase())) {
        resultado.push({ prop: propStyle, val: parte });
        temStyle = true;
      } else if (!temWidth && REGEX_LARGURA_BORDA.test(parte)) {
        resultado.push({ prop: propWidth, val: parte });
        temWidth = true;
      } else if (!temColor && _parece_cor(corResolvida)) {
        resultado.push({ prop: propColor, val: corResolvida });
        temColor = true;
      } else {
        Logger.aviso(
          `border shorthand: parte não reconhecida "${parte}", usando como largura`,
        );
        if (!temWidth) {
          resultado.push({ prop: propWidth, val: parte });
          temWidth = true;
        }
      }
    }

    return resultado;
  }

  function _splitRespeitandoParenteses(str) {
    const partes = [];
    let atual = "",
      profundidade = 0;
    for (const c of str) {
      if (c === "(") {
        profundidade++;
        atual += c;
      } else if (c === ")") {
        profundidade--;
        atual += c;
      } else if (c === " " && profundidade === 0) {
        if (atual) {
          partes.push(atual);
          atual = "";
        }
      } else {
        atual += c;
      }
    }
    if (atual) partes.push(atual);
    return partes;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PARSER
  // ═══════════════════════════════════════════════════════════════════════
  function valorSeguro(valor) {
  if (/<\/style/i.test(valor)) return false;
  let aspas = null, pilha = [];
  for (let i = 0; i < valor.length; i++) {
    const c = valor[i];
    if (c === "\\") { if (++i >= valor.length) return false; continue; }
    if (aspas) { if (c === aspas) aspas = null; continue; }
    if (c === '"' || c === "'") { aspas = c; continue; }
    if (c === '(') { pilha.push(/url$/i.test(valor.slice(0,i))); continue; }
    if (c === ')') { if (!pilha.length) return false; pilha.pop(); continue; }
    if (pilha.includes(true)) continue;
    if (c === '/' && valor[i+1] === '*') {
      const fim = valor.indexOf('*/', i+2); if (fim < 0) return false;
      i = fim+1; continue;
    }
    if (c === '{' || c === '}' || (c === ';' && !pilha.length)) return false;
  }
  return !aspas && !pilha.length;
}

  const Parser = (() => {
    let _config = null;
    const REGEX_ARBITRARIO =
      /^(?<prefixo>[a-zA-Z-]+(?:-[a-zA-Z-]+)*)\[(?<valor>[^\]]+)\]$/;

    const BORDER_SHORTHAND_PREFIXOS = new Set([
      "border",
      "border-t",
      "border-r",
      "border-b",
      "border-l",
    ]);

    const BORDER_LADO_MAP = {
      border: "",
      "border-t": "-top",
      "border-r": "-right",
      "border-b": "-bottom",
      "border-l": "-left",
    };

    function inicializar(config) {
      _config = config;
    }

    function interpretarClasse(classeOriginal) {
      if (!_config) return null;
      if (Cache.temClasse(classeOriginal))
        return Cache.obterClasse(classeOriginal);

      // Componente com sufixo ! → btn! expande como btn mas com importante: true
      const classeParaComponente = classeOriginal.endsWith("!")
        ? classeOriginal.slice(0, -1)
        : classeOriginal;
      const importanteComponente =
        classeOriginal.endsWith("!") && classeOriginal !== classeParaComponente;

      if (Cache.temComponente(classeParaComponente)) {
        const cls = Cache.obterComponente(classeParaComponente);
        const res = cls
          .map((c) => interpretarClasse(c))
          .flat()
          .filter(Boolean)
          .map((r) => (importanteComponente ? { ...r, importante: true } : r));
        Cache.registarClasse(classeOriginal, res);
        return res;
      }

      let resultado = _parsearClasse(classeOriginal);
      if (resultado && typeof CSS !== "undefined" && typeof CSS.supports === "function") {
        resultado = resultado.filter(r => {
          if (r.tipo !== "arbitrario") return true;
          const props = r.eTransform ? ["transform"] : r.propriedade.split(";").map(p => p.trim()).filter(Boolean);
          const valido = props.some(p => suportaValorCSS(p, r.valor));
          if (!valido) Logger.erro(`Valor CSS inválido: ${classeOriginal} (${props.join(", ")}: ${r.valor})`);
          return valido;
        });
      }
      Cache.registarClasse(classeOriginal, resultado);
      return resultado;
    }

    function _parsearClasse(classe) {
      if (/<\/style/i.test(classe)) return null;
      const partes = _separarQualificadores(classe);
      if (!partes) return null;
      const { breakpoint, medias, variantes, classeBase } = partes;
      return (
        _resolverClasseFixa(classeBase, breakpoint, variantes, medias) ||
        _resolverClasseArbitraria(classeBase, breakpoint, variantes, medias)
      );
    }

    function _separarQualificadores(classe) {
      if (!classe.includes(":") && !classe.includes("[")) {
        return { breakpoint: null, medias: [], variantes: [], classeBase: classe };
      }
      const segmentos = [];
      let atual = "",
        dentroColchetes = false;
      for (let i = 0; i < classe.length; i++) {
        const c = classe[i];
        if (c === "[") dentroColchetes = true;
        if (c === "]") dentroColchetes = false;
        if (c === ":" && !dentroColchetes) {
          segmentos.push(atual);
          atual = "";
        } else atual += c;
      }
      segmentos.push(atual);
      if (segmentos.length > 33) return null;
      const classeBase = segmentos.pop();
      let breakpoint = null;
      const variantes = [];
      const medias = [];
      for (const seg of segmentos) {
        if (_config.breakpoints[seg] !== undefined) breakpoint = seg;
        else if (seg === "print" || seg === "motion-reduce" || seg === "motion-safe" ||
                 (seg.startsWith("max-") && _config.breakpoints[seg.slice(4)] !== undefined)) medias.push(seg);
        else if (_config.variantes[seg] !== undefined) variantes.push(seg);
        else {
          Logger.aviso(`Qualificador desconhecido: "${seg}" em "${classe}"`);
          return null;
        }
      }
      return { breakpoint, medias, variantes, classeBase };
    }

    function _resolverClasseFixa(classeBase, breakpoint, variantes, medias) {
      let importante = false;
      if (classeBase.endsWith("!")) {
        importante = true;
        classeBase = classeBase.slice(0, -1);
      }
      const estiloFixo = _config.classesFixas[classeBase];
      if (!estiloFixo) return null;
      return estiloFixo
        .split(";")
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => {
          const idx = d.indexOf(":");
          if (idx === -1) return null;
          return {
            tipo: "fixo",
            classeBase,
            breakpoint,
            variantes: variantes || [],
            medias: medias || [],
            propriedade: d.slice(0, idx).trim(),
            valor: d.slice(idx + 1).trim(),
            importante,
            eTransform: false,
          };
        })
        .filter(Boolean);
    }

    function _resolverClasseArbitraria(classeBase, breakpoint, variantes, medias) {
      const match = classeBase.match(REGEX_ARBITRARIO);
      if (!match) return null;
      let { prefixo, valor } = match.groups;
      if (!valorSeguro(valor)) return null;

      let importante = false;
      if (valor.endsWith("!")) {
        importante = true;
        valor = valor.slice(0, -1);
      }

      if (BORDER_SHORTHAND_PREFIXOS.has(prefixo)) {
        const valorComEspacos = valor.replace(/_/g, " ");
        const partes = _splitRespeitandoParenteses(valorComEspacos);
        const temEstilo = partes.some((p) =>
          ESTILOS_BORDA.has(p.toLowerCase()),
        );
        const temCor = partes.some((p) => _parece_cor(p));
        if (partes.length > 1 || temEstilo || temCor) {
          const lado = BORDER_LADO_MAP[prefixo];
          const declaracoes = parsearBorderShorthand(valor, lado, _resolverValorTema);
          if (declaracoes.length > 0) {
            return declaracoes.map(({ prop, val }) => ({
              tipo: "arbitrario",
              classeBase,
              breakpoint,
              variantes: variantes || [],
            medias: medias || [],
              prefixo,
              propriedade: prop,
              valor: val,
              importante,
              eTransform: false,
              tipoTransform: null,
            }));
          }
        }
      }

      valor = _resolverValorTema(valor);
      valor = normalizarMatematica(_substituirUnderscoreFora(valor));
      if (!valorSeguro(valor)) return null;
      const propriedade = _config.mapaPropriedades[prefixo];
      if (!propriedade) {
        Logger.aviso(`Prefixo desconhecido: "${prefixo}"`);
        return null;
      }
      const eTransform = _config.transformPrefixos?.includes(prefixo) ?? false;
      let valorProcessado = valor,
        tipoTransform = null;
      if (eTransform) {
        const r = _processarTransform(prefixo, valor);
        valorProcessado = r.valorCss;
        tipoTransform = r.tipo;
      } else if (_config.processadoresEspeciais[prefixo]) {
        valorProcessado = _config.processadoresEspeciais[prefixo](valor);
      }
      return [
        {
          tipo: "arbitrario",
          classeBase,
          breakpoint,
          variantes: variantes || [],
          medias: medias || [],
          prefixo,
          propriedade,
          valor: valorProcessado,
          importante,
          eTransform,
          tipoTransform,
        },
      ];
    }

    // Substitui _ por espaço em todo o valor, EXCEPTO dentro de funções cujo
    // conteúdo é literal (url, var, env, attr, src), onde o _ faz parte do valor
    // real (caminhos, nomes de variáveis). Assim funcionam:
    //   calc(100%_-_20px), clamp(1rem,_4vw_+_1rem,_3rem),
    //   radial-gradient(circle_at_top,#000_60%,transparent), rgb(0_0_0/_50%)
    const FUNCOES_LITERAIS = new Set(["url", "var", "env", "attr", "src"]);

    function _substituirUnderscoreFora(valor) {
      if (!valor.includes("_")) return valor;
      let resultado = "";
      const pilha = []; // true = literal (preservar _), false = converter
      let nomeFn = "";
      for (let i = 0; i < valor.length; i++) {
        const c = valor[i];
        if (c === "(") {
          const literal =
            FUNCOES_LITERAIS.has(nomeFn.toLowerCase()) ||
            (pilha.length > 0 && pilha[pilha.length - 1]);
          pilha.push(literal);
          nomeFn = "";
          resultado += c;
        } else if (c === ")") {
          pilha.pop();
          nomeFn = "";
          resultado += c;
        } else {
          if (/[a-zA-Z-]/.test(c)) nomeFn += c;
          else nomeFn = "";
          const preservar = pilha.length > 0 && pilha[pilha.length - 1];
          resultado += c === "_" && !preservar ? " " : c;
        }
      }
      return resultado;
    }

    function _resolverValorTema(valor) {
      const t = _config.tema;
      if (!t) return valor;
      if (t.cores?.[valor]) return t.cores[valor];
      if (t.espacamento?.[valor]) return t.espacamento[valor];
      if (t.fontes?.[valor]) return t.fontes[valor];
      return valor;
    }

    function _processarTransform(prefixo, valor) {
      const mapa = {
        rotate: { tipo: "rotate", fn: (v) => `rotate(${v})` },
        scale: { tipo: "scale", fn: (v) => `scale(${v})` },
        "scale-x": { tipo: "scaleX", fn: (v) => `scaleX(${v})` },
        "scale-y": { tipo: "scaleY", fn: (v) => `scaleY(${v})` },
        "translate-x": { tipo: "translateX", fn: (v) => `translateX(${v})` },
        "translate-y": { tipo: "translateY", fn: (v) => `translateY(${v})` },
        "skew-x": { tipo: "skewX", fn: (v) => `skewX(${v})` },
        "skew-y": { tipo: "skewY", fn: (v) => `skewY(${v})` },
      };
      const nome = _config.prefix && prefixo.startsWith(_config.prefix)
        ? prefixo.slice(_config.prefix.length) : prefixo;
      const cfg = mapa[nome];
      if (!cfg) return { tipo: prefixo, valorCss: valor };
      return { tipo: cfg.tipo, valorCss: cfg.fn(valor) };
    }

    function extrairClassesRelevantes(elemento) {
      return Array.from(elemento.classList).filter((classe) => {
        // Normalizar sufixo ! para lookup em classesFixas e componentes
        const classeNorm = classe.endsWith("!") ? classe.slice(0, -1) : classe;

        if (_config.classesFixas[classeNorm]) return true;
        if (Cache.temComponente(classeNorm)) return true;
        if (!classe.includes(":") && !classe.includes("[")) return false;

        const partes = _separarQualificadoresRapido(classe);
        if (!partes) return false;
        const { classeBase } = partes;

        // classeBase também pode ter sufixo !
        const classeBaseNorm = classeBase.endsWith("!")
          ? classeBase.slice(0, -1)
          : classeBase;

        if (_config.classesFixas[classeBaseNorm]) return true;
        if (Cache.temComponente(classeBaseNorm)) return true;

        const matchArb = classeBaseNorm.match(REGEX_ARBITRARIO);
        if (matchArb) {
          const p = matchArb.groups.prefixo;
          return (
            _config.mapaPropriedades[p] !== undefined ||
            BORDER_SHORTHAND_PREFIXOS.has(p)
          );
        }

        return false;
      });
    }

    function _separarQualificadoresRapido(classe) {
      if (!classe.includes(":")) return { classeBase: classe };
      const segmentos = [];
      let atual = "",
        dentroColchetes = false;
      for (let i = 0; i < classe.length; i++) {
        const c = classe[i];
        if (c === "[") dentroColchetes = true;
        if (c === "]") dentroColchetes = false;
        if (c === ":" && !dentroColchetes) {
          segmentos.push(atual);
          atual = "";
        } else atual += c;
      }
      segmentos.push(atual);
      if (segmentos.length > 33) return null;
      const classeBase = segmentos.pop();
      for (const seg of segmentos) {
        if (
          _config.breakpoints[seg] === undefined &&
          _config.variantes[seg] === undefined &&
          seg !== "print" && seg !== "motion-reduce" && seg !== "motion-safe" &&
          !(seg.startsWith("max-") && _config.breakpoints[seg.slice(4)] !== undefined)
        )
          return null;
      }
      return { classeBase };
    }

    return { inicializar, interpretarClasse, extrairClassesRelevantes };
  })();

  // ═══════════════════════════════════════════════════════════════════════
  // OBSERVER
  // ═══════════════════════════════════════════════════════════════════════
  const Observer = (() => {
    let _observer = null;
    let _callback = null;

    // ── Debounce via requestAnimationFrame ──────────────────────────────
    // Todas as mutações ocorridas no mesmo frame são agrupadas numa única
    // chamada ao callback, evitando processamento repetido em páginas
    // dinâmicas que inserem muitos elementos de seguida.
    const _fila = new Set();
    let _agendado = false;

    function _agendarProcessamento(elementos) {
      elementos.forEach((el) => _fila.add(el));
      if (_agendado) return;
      _agendado = true;
      requestAnimationFrame(() => {
        _agendado = false;
        const lista = Array.from(_fila);
        _fila.clear();
        Logger.debug(`Observer (rAF): ${lista.length} elemento(s)`);
        _callback(lista);
      });
    }

    function iniciar(callback) {
      if (_observer) {
        Logger.aviso("Observer já activo");
        return;
      }
      _callback = callback;
      _observer = new MutationObserver(_aoMutar);
      _observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
      Logger.debug("MutationObserver iniciado (com debounce rAF)");
    }

    function parar() {
      if (_observer) {
        _observer.disconnect();
        _observer = null;
        Logger.debug("Observer parado");
      }
    }

    function _aoMutar(mutations) {
      const elementos = new Set();
      for (const m of mutations) {
        if (m.type === "childList") {
          [...m.addedNodes, ...(m.removedNodes || [])].forEach((no) => {
            if (no.nodeType === Node.ELEMENT_NODE) {
              elementos.add(no);
              no.querySelectorAll("*").forEach((el) => elementos.add(el));
            }
          });
        } else if (
          m.type === "attributes" &&
          m.target.nodeType === Node.ELEMENT_NODE
        ) {
          elementos.add(m.target);
        }
      }
      if (elementos.size > 0) _agendarProcessamento(Array.from(elementos));
    }

    function coletarInicialmente() {
      return Array.from(document.querySelectorAll("*"));
    }

    return { iniciar, parar, coletarInicialmente };
  })();

  // ═══════════════════════════════════════════════════════════════════════
  // BLEND MODES
  // ═══════════════════════════════════════════════════════════════════════
  const MODOS_BLEND = [
    "normal",
    "multiply",
    "screen",
    "overlay",
    "darken",
    "lighten",
    "color-dodge",
    "color-burn",
    "hard-light",
    "soft-light",
    "difference",
    "exclusion",
    "hue",
    "saturation",
    "color",
    "luminosity",
    "plus-lighter",
    "plus-darker",
  ];

  // mix-blend-*  → mix-blend-mode
  // bg-blend-*   → background-blend-mode
  const BLEND_FIXAS = {};
  MODOS_BLEND.forEach((m) => {
    BLEND_FIXAS["mix-blend-" + m] = `mix-blend-mode: ${m}`;
    BLEND_FIXAS["bg-blend-" + m] = `background-blend-mode: ${m}`;
  });

  // ═══════════════════════════════════════════════════════════════════════
  // MASK
  // Cada declaração é emitida com e sem prefixo -webkit- (Safari < 15.4 e
  // Chromium < 120 só reconhecem a versão prefixada).
  // ═══════════════════════════════════════════════════════════════════════
  const _mk = (prop, val) => `${prop}: ${val}; -webkit-${prop}: ${val}`;
  const _fade = (dir) =>
    _mk("mask-image", `linear-gradient(to ${dir}, #000 60%, transparent)`);

  const MASK_FIXAS = {
    "mask-none": _mk("mask-image", "none"),

    // repeat
    "mask-repeat": _mk("mask-repeat", "repeat"),
    "mask-no-repeat": _mk("mask-repeat", "no-repeat"),
    "mask-repeat-x": _mk("mask-repeat", "repeat-x"),
    "mask-repeat-y": _mk("mask-repeat", "repeat-y"),
    "mask-repeat-round": _mk("mask-repeat", "round"),
    "mask-repeat-space": _mk("mask-repeat", "space"),

    // size
    "mask-auto": _mk("mask-size", "auto"),
    "mask-contain": _mk("mask-size", "contain"),
    "mask-cover": _mk("mask-size", "cover"),

    // position
    "mask-center": _mk("mask-position", "center"),
    "mask-top": _mk("mask-position", "top"),
    "mask-bottom": _mk("mask-position", "bottom"),
    "mask-left": _mk("mask-position", "left"),
    "mask-right": _mk("mask-position", "right"),

    // mode
    "mask-alpha": _mk("mask-mode", "alpha"),
    "mask-luminance": _mk("mask-mode", "luminance"),
    "mask-match-source": _mk("mask-mode", "match-source"),

    // composite (valores standard ↔ valores -webkit- equivalentes)
    "mask-add": "mask-composite: add; -webkit-mask-composite: source-over",
    "mask-subtract": "mask-composite: subtract; -webkit-mask-composite: source-out",
    "mask-intersect": "mask-composite: intersect; -webkit-mask-composite: source-in",
    "mask-exclude": "mask-composite: exclude; -webkit-mask-composite: xor",

    // clip
    "mask-clip-border": _mk("mask-clip", "border-box"),
    "mask-clip-padding": _mk("mask-clip", "padding-box"),
    "mask-clip-content": _mk("mask-clip", "content-box"),
    "mask-clip-none": _mk("mask-clip", "no-clip"),

    // origin
    "mask-origin-border": _mk("mask-origin", "border-box"),
    "mask-origin-padding": _mk("mask-origin", "padding-box"),
    "mask-origin-content": _mk("mask-origin", "content-box"),

    // type (máscaras SVG)
    "mask-type-alpha": "mask-type: alpha",
    "mask-type-luminance": "mask-type: luminance",

    // presets de fade (esbatimento nas bordas)
    "mask-fade-t": _fade("top"),
    "mask-fade-r": _fade("right"),
    "mask-fade-b": _fade("bottom"),
    "mask-fade-l": _fade("left"),
  };

  // ═══════════════════════════════════════════════════════════════════════
  // ENGINE
  // ═══════════════════════════════════════════════════════════════════════
  // Breeze Functions: parser local, carregado apenas quando necessário.
  let breezeParser;
  function scanBreeze(source) {
    if (!/use breeze/.test(source) || source.startsWith("/*! Breeze bundle")) return [];
    if (!breezeParser) {
      const module = {exports: {}}; const exports = module.exports;
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.acorn = {}));
})(this, (function (exports) { 'use strict';

  // This file was generated. Do not modify manually!
  var astralIdentifierCodes = [509, 0, 227, 0, 150, 4, 294, 9, 1368, 2, 2, 1, 6, 3, 41, 2, 5, 0, 166, 1, 574, 3, 9, 9, 7, 9, 32, 4, 318, 1, 80, 3, 71, 10, 50, 3, 123, 2, 54, 14, 32, 10, 3, 1, 11, 3, 46, 10, 8, 0, 46, 9, 7, 2, 37, 13, 2, 9, 6, 1, 45, 0, 13, 2, 49, 13, 9, 3, 2, 11, 83, 11, 7, 0, 3, 0, 158, 11, 6, 9, 7, 3, 56, 1, 2, 6, 3, 1, 3, 2, 10, 0, 11, 1, 3, 6, 4, 4, 68, 8, 2, 0, 3, 0, 2, 3, 2, 4, 2, 0, 15, 1, 83, 17, 10, 9, 5, 0, 82, 19, 13, 9, 214, 6, 3, 8, 28, 1, 83, 16, 16, 9, 82, 12, 9, 9, 7, 19, 58, 14, 5, 9, 243, 14, 166, 9, 71, 5, 2, 1, 3, 3, 2, 0, 2, 1, 13, 9, 120, 6, 3, 6, 4, 0, 29, 9, 41, 6, 2, 3, 9, 0, 10, 10, 47, 15, 343, 9, 54, 7, 2, 7, 17, 9, 57, 21, 2, 13, 123, 5, 4, 0, 2, 1, 2, 6, 2, 0, 9, 9, 49, 4, 2, 1, 2, 4, 9, 9, 330, 3, 10, 1, 2, 0, 49, 6, 4, 4, 14, 10, 5350, 0, 7, 14, 11465, 27, 2343, 9, 87, 9, 39, 4, 60, 6, 26, 9, 535, 9, 470, 0, 2, 54, 8, 3, 82, 0, 12, 1, 19628, 1, 4178, 9, 519, 45, 3, 22, 543, 4, 4, 5, 9, 7, 3, 6, 31, 3, 149, 2, 1418, 49, 513, 54, 5, 49, 9, 0, 15, 0, 23, 4, 2, 14, 1361, 6, 2, 16, 3, 6, 2, 1, 2, 4, 101, 0, 161, 6, 10, 9, 357, 0, 62, 13, 499, 13, 245, 1, 2, 9, 726, 6, 110, 6, 6, 9, 4759, 9, 787719, 239];

  // This file was generated. Do not modify manually!
  var astralIdentifierStartCodes = [0, 11, 2, 25, 2, 18, 2, 1, 2, 14, 3, 13, 35, 122, 70, 52, 268, 28, 4, 48, 48, 31, 14, 29, 6, 37, 11, 29, 3, 35, 5, 7, 2, 4, 43, 157, 19, 35, 5, 35, 5, 39, 9, 51, 13, 10, 2, 14, 2, 6, 2, 1, 2, 10, 2, 14, 2, 6, 2, 1, 4, 51, 13, 310, 10, 21, 11, 7, 25, 5, 2, 41, 2, 8, 70, 5, 3, 0, 2, 43, 2, 1, 4, 0, 3, 22, 11, 22, 10, 30, 66, 18, 2, 1, 11, 21, 11, 25, 71, 55, 7, 1, 65, 0, 16, 3, 2, 2, 2, 28, 43, 28, 4, 28, 36, 7, 2, 27, 28, 53, 11, 21, 11, 18, 14, 17, 111, 72, 56, 50, 14, 50, 14, 35, 39, 27, 10, 22, 251, 41, 7, 1, 17, 2, 60, 28, 11, 0, 9, 21, 43, 17, 47, 20, 28, 22, 13, 52, 58, 1, 3, 0, 14, 44, 33, 24, 27, 35, 30, 0, 3, 0, 9, 34, 4, 0, 13, 47, 15, 3, 22, 0, 2, 0, 36, 17, 2, 24, 20, 1, 64, 6, 2, 0, 2, 3, 2, 14, 2, 9, 8, 46, 39, 7, 3, 1, 3, 21, 2, 6, 2, 1, 2, 4, 4, 0, 19, 0, 13, 4, 31, 9, 2, 0, 3, 0, 2, 37, 2, 0, 26, 0, 2, 0, 45, 52, 19, 3, 21, 2, 31, 47, 21, 1, 2, 0, 185, 46, 42, 3, 37, 47, 21, 0, 60, 42, 14, 0, 72, 26, 38, 6, 186, 43, 117, 63, 32, 7, 3, 0, 3, 7, 2, 1, 2, 23, 16, 0, 2, 0, 95, 7, 3, 38, 17, 0, 2, 0, 29, 0, 11, 39, 8, 0, 22, 0, 12, 45, 20, 0, 19, 72, 200, 32, 32, 8, 2, 36, 18, 0, 50, 29, 113, 6, 2, 1, 2, 37, 22, 0, 26, 5, 2, 1, 2, 31, 15, 0, 328, 18, 16, 0, 2, 12, 2, 33, 125, 0, 80, 921, 103, 110, 18, 195, 2637, 96, 16, 1071, 18, 5, 26, 3994, 6, 582, 6842, 29, 1763, 568, 8, 30, 18, 78, 18, 29, 19, 47, 17, 3, 32, 20, 6, 18, 433, 44, 212, 63, 129, 74, 6, 0, 67, 12, 65, 1, 2, 0, 29, 6135, 9, 1237, 42, 9, 8936, 3, 2, 6, 2, 1, 2, 290, 16, 0, 30, 2, 3, 0, 15, 3, 9, 395, 2309, 106, 6, 12, 4, 8, 8, 9, 5991, 84, 2, 70, 2, 1, 3, 0, 3, 1, 3, 3, 2, 11, 2, 0, 2, 6, 2, 64, 2, 3, 3, 7, 2, 6, 2, 27, 2, 3, 2, 4, 2, 0, 4, 6, 2, 339, 3, 24, 2, 24, 2, 30, 2, 24, 2, 30, 2, 24, 2, 30, 2, 24, 2, 30, 2, 24, 2, 7, 1845, 30, 7, 5, 262, 61, 147, 44, 11, 6, 17, 0, 322, 29, 19, 43, 485, 27, 229, 29, 3, 0, 496, 6, 2, 3, 2, 1, 2, 14, 2, 196, 60, 67, 8, 0, 1205, 3, 2, 26, 2, 1, 2, 0, 3, 0, 2, 9, 2, 3, 2, 0, 2, 0, 7, 0, 5, 0, 2, 0, 2, 0, 2, 2, 2, 1, 2, 0, 3, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 1, 2, 0, 3, 3, 2, 6, 2, 3, 2, 3, 2, 0, 2, 9, 2, 16, 6, 2, 2, 4, 2, 16, 4421, 42719, 33, 4153, 7, 221, 3, 5761, 15, 7472, 16, 621, 2467, 541, 1507, 4938, 6, 4191];

  // This file was generated. Do not modify manually!
  var nonASCIIidentifierChars = "\u200c\u200d\xb7\u0300-\u036f\u0387\u0483-\u0487\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u0610-\u061a\u064b-\u0669\u0670\u06d6-\u06dc\u06df-\u06e4\u06e7\u06e8\u06ea-\u06ed\u06f0-\u06f9\u0711\u0730-\u074a\u07a6-\u07b0\u07c0-\u07c9\u07eb-\u07f3\u07fd\u0816-\u0819\u081b-\u0823\u0825-\u0827\u0829-\u082d\u0859-\u085b\u0897-\u089f\u08ca-\u08e1\u08e3-\u0903\u093a-\u093c\u093e-\u094f\u0951-\u0957\u0962\u0963\u0966-\u096f\u0981-\u0983\u09bc\u09be-\u09c4\u09c7\u09c8\u09cb-\u09cd\u09d7\u09e2\u09e3\u09e6-\u09ef\u09fe\u0a01-\u0a03\u0a3c\u0a3e-\u0a42\u0a47\u0a48\u0a4b-\u0a4d\u0a51\u0a66-\u0a71\u0a75\u0a81-\u0a83\u0abc\u0abe-\u0ac5\u0ac7-\u0ac9\u0acb-\u0acd\u0ae2\u0ae3\u0ae6-\u0aef\u0afa-\u0aff\u0b01-\u0b03\u0b3c\u0b3e-\u0b44\u0b47\u0b48\u0b4b-\u0b4d\u0b55-\u0b57\u0b62\u0b63\u0b66-\u0b6f\u0b82\u0bbe-\u0bc2\u0bc6-\u0bc8\u0bca-\u0bcd\u0bd7\u0be6-\u0bef\u0c00-\u0c04\u0c3c\u0c3e-\u0c44\u0c46-\u0c48\u0c4a-\u0c4d\u0c55\u0c56\u0c62\u0c63\u0c66-\u0c6f\u0c81-\u0c83\u0cbc\u0cbe-\u0cc4\u0cc6-\u0cc8\u0cca-\u0ccd\u0cd5\u0cd6\u0ce2\u0ce3\u0ce6-\u0cef\u0cf3\u0d00-\u0d03\u0d3b\u0d3c\u0d3e-\u0d44\u0d46-\u0d48\u0d4a-\u0d4d\u0d57\u0d62\u0d63\u0d66-\u0d6f\u0d81-\u0d83\u0dca\u0dcf-\u0dd4\u0dd6\u0dd8-\u0ddf\u0de6-\u0def\u0df2\u0df3\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\u0e50-\u0e59\u0eb1\u0eb4-\u0ebc\u0ec8-\u0ece\u0ed0-\u0ed9\u0f18\u0f19\u0f20-\u0f29\u0f35\u0f37\u0f39\u0f3e\u0f3f\u0f71-\u0f84\u0f86\u0f87\u0f8d-\u0f97\u0f99-\u0fbc\u0fc6\u102b-\u103e\u1040-\u1049\u1056-\u1059\u105e-\u1060\u1062-\u1064\u1067-\u106d\u1071-\u1074\u1082-\u108d\u108f-\u109d\u135d-\u135f\u1369-\u1371\u1712-\u1715\u1732-\u1734\u1752\u1753\u1772\u1773\u17b4-\u17d3\u17dd\u17e0-\u17e9\u180b-\u180d\u180f-\u1819\u18a9\u1920-\u192b\u1930-\u193b\u1946-\u194f\u19d0-\u19da\u1a17-\u1a1b\u1a55-\u1a5e\u1a60-\u1a7c\u1a7f-\u1a89\u1a90-\u1a99\u1ab0-\u1abd\u1abf-\u1ace\u1b00-\u1b04\u1b34-\u1b44\u1b50-\u1b59\u1b6b-\u1b73\u1b80-\u1b82\u1ba1-\u1bad\u1bb0-\u1bb9\u1be6-\u1bf3\u1c24-\u1c37\u1c40-\u1c49\u1c50-\u1c59\u1cd0-\u1cd2\u1cd4-\u1ce8\u1ced\u1cf4\u1cf7-\u1cf9\u1dc0-\u1dff\u200c\u200d\u203f\u2040\u2054\u20d0-\u20dc\u20e1\u20e5-\u20f0\u2cef-\u2cf1\u2d7f\u2de0-\u2dff\u302a-\u302f\u3099\u309a\u30fb\ua620-\ua629\ua66f\ua674-\ua67d\ua69e\ua69f\ua6f0\ua6f1\ua802\ua806\ua80b\ua823-\ua827\ua82c\ua880\ua881\ua8b4-\ua8c5\ua8d0-\ua8d9\ua8e0-\ua8f1\ua8ff-\ua909\ua926-\ua92d\ua947-\ua953\ua980-\ua983\ua9b3-\ua9c0\ua9d0-\ua9d9\ua9e5\ua9f0-\ua9f9\uaa29-\uaa36\uaa43\uaa4c\uaa4d\uaa50-\uaa59\uaa7b-\uaa7d\uaab0\uaab2-\uaab4\uaab7\uaab8\uaabe\uaabf\uaac1\uaaeb-\uaaef\uaaf5\uaaf6\uabe3-\uabea\uabec\uabed\uabf0-\uabf9\ufb1e\ufe00-\ufe0f\ufe20-\ufe2f\ufe33\ufe34\ufe4d-\ufe4f\uff10-\uff19\uff3f\uff65";

  // This file was generated. Do not modify manually!
  var nonASCIIidentifierStartChars = "\xaa\xb5\xba\xc0-\xd6\xd8-\xf6\xf8-\u02c1\u02c6-\u02d1\u02e0-\u02e4\u02ec\u02ee\u0370-\u0374\u0376\u0377\u037a-\u037d\u037f\u0386\u0388-\u038a\u038c\u038e-\u03a1\u03a3-\u03f5\u03f7-\u0481\u048a-\u052f\u0531-\u0556\u0559\u0560-\u0588\u05d0-\u05ea\u05ef-\u05f2\u0620-\u064a\u066e\u066f\u0671-\u06d3\u06d5\u06e5\u06e6\u06ee\u06ef\u06fa-\u06fc\u06ff\u0710\u0712-\u072f\u074d-\u07a5\u07b1\u07ca-\u07ea\u07f4\u07f5\u07fa\u0800-\u0815\u081a\u0824\u0828\u0840-\u0858\u0860-\u086a\u0870-\u0887\u0889-\u088e\u08a0-\u08c9\u0904-\u0939\u093d\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098c\u098f\u0990\u0993-\u09a8\u09aa-\u09b0\u09b2\u09b6-\u09b9\u09bd\u09ce\u09dc\u09dd\u09df-\u09e1\u09f0\u09f1\u09fc\u0a05-\u0a0a\u0a0f\u0a10\u0a13-\u0a28\u0a2a-\u0a30\u0a32\u0a33\u0a35\u0a36\u0a38\u0a39\u0a59-\u0a5c\u0a5e\u0a72-\u0a74\u0a85-\u0a8d\u0a8f-\u0a91\u0a93-\u0aa8\u0aaa-\u0ab0\u0ab2\u0ab3\u0ab5-\u0ab9\u0abd\u0ad0\u0ae0\u0ae1\u0af9\u0b05-\u0b0c\u0b0f\u0b10\u0b13-\u0b28\u0b2a-\u0b30\u0b32\u0b33\u0b35-\u0b39\u0b3d\u0b5c\u0b5d\u0b5f-\u0b61\u0b71\u0b83\u0b85-\u0b8a\u0b8e-\u0b90\u0b92-\u0b95\u0b99\u0b9a\u0b9c\u0b9e\u0b9f\u0ba3\u0ba4\u0ba8-\u0baa\u0bae-\u0bb9\u0bd0\u0c05-\u0c0c\u0c0e-\u0c10\u0c12-\u0c28\u0c2a-\u0c39\u0c3d\u0c58-\u0c5a\u0c5d\u0c60\u0c61\u0c80\u0c85-\u0c8c\u0c8e-\u0c90\u0c92-\u0ca8\u0caa-\u0cb3\u0cb5-\u0cb9\u0cbd\u0cdd\u0cde\u0ce0\u0ce1\u0cf1\u0cf2\u0d04-\u0d0c\u0d0e-\u0d10\u0d12-\u0d3a\u0d3d\u0d4e\u0d54-\u0d56\u0d5f-\u0d61\u0d7a-\u0d7f\u0d85-\u0d96\u0d9a-\u0db1\u0db3-\u0dbb\u0dbd\u0dc0-\u0dc6\u0e01-\u0e30\u0e32\u0e33\u0e40-\u0e46\u0e81\u0e82\u0e84\u0e86-\u0e8a\u0e8c-\u0ea3\u0ea5\u0ea7-\u0eb0\u0eb2\u0eb3\u0ebd\u0ec0-\u0ec4\u0ec6\u0edc-\u0edf\u0f00\u0f40-\u0f47\u0f49-\u0f6c\u0f88-\u0f8c\u1000-\u102a\u103f\u1050-\u1055\u105a-\u105d\u1061\u1065\u1066\u106e-\u1070\u1075-\u1081\u108e\u10a0-\u10c5\u10c7\u10cd\u10d0-\u10fa\u10fc-\u1248\u124a-\u124d\u1250-\u1256\u1258\u125a-\u125d\u1260-\u1288\u128a-\u128d\u1290-\u12b0\u12b2-\u12b5\u12b8-\u12be\u12c0\u12c2-\u12c5\u12c8-\u12d6\u12d8-\u1310\u1312-\u1315\u1318-\u135a\u1380-\u138f\u13a0-\u13f5\u13f8-\u13fd\u1401-\u166c\u166f-\u167f\u1681-\u169a\u16a0-\u16ea\u16ee-\u16f8\u1700-\u1711\u171f-\u1731\u1740-\u1751\u1760-\u176c\u176e-\u1770\u1780-\u17b3\u17d7\u17dc\u1820-\u1878\u1880-\u18a8\u18aa\u18b0-\u18f5\u1900-\u191e\u1950-\u196d\u1970-\u1974\u1980-\u19ab\u19b0-\u19c9\u1a00-\u1a16\u1a20-\u1a54\u1aa7\u1b05-\u1b33\u1b45-\u1b4c\u1b83-\u1ba0\u1bae\u1baf\u1bba-\u1be5\u1c00-\u1c23\u1c4d-\u1c4f\u1c5a-\u1c7d\u1c80-\u1c8a\u1c90-\u1cba\u1cbd-\u1cbf\u1ce9-\u1cec\u1cee-\u1cf3\u1cf5\u1cf6\u1cfa\u1d00-\u1dbf\u1e00-\u1f15\u1f18-\u1f1d\u1f20-\u1f45\u1f48-\u1f4d\u1f50-\u1f57\u1f59\u1f5b\u1f5d\u1f5f-\u1f7d\u1f80-\u1fb4\u1fb6-\u1fbc\u1fbe\u1fc2-\u1fc4\u1fc6-\u1fcc\u1fd0-\u1fd3\u1fd6-\u1fdb\u1fe0-\u1fec\u1ff2-\u1ff4\u1ff6-\u1ffc\u2071\u207f\u2090-\u209c\u2102\u2107\u210a-\u2113\u2115\u2118-\u211d\u2124\u2126\u2128\u212a-\u2139\u213c-\u213f\u2145-\u2149\u214e\u2160-\u2188\u2c00-\u2ce4\u2ceb-\u2cee\u2cf2\u2cf3\u2d00-\u2d25\u2d27\u2d2d\u2d30-\u2d67\u2d6f\u2d80-\u2d96\u2da0-\u2da6\u2da8-\u2dae\u2db0-\u2db6\u2db8-\u2dbe\u2dc0-\u2dc6\u2dc8-\u2dce\u2dd0-\u2dd6\u2dd8-\u2dde\u3005-\u3007\u3021-\u3029\u3031-\u3035\u3038-\u303c\u3041-\u3096\u309b-\u309f\u30a1-\u30fa\u30fc-\u30ff\u3105-\u312f\u3131-\u318e\u31a0-\u31bf\u31f0-\u31ff\u3400-\u4dbf\u4e00-\ua48c\ua4d0-\ua4fd\ua500-\ua60c\ua610-\ua61f\ua62a\ua62b\ua640-\ua66e\ua67f-\ua69d\ua6a0-\ua6ef\ua717-\ua71f\ua722-\ua788\ua78b-\ua7cd\ua7d0\ua7d1\ua7d3\ua7d5-\ua7dc\ua7f2-\ua801\ua803-\ua805\ua807-\ua80a\ua80c-\ua822\ua840-\ua873\ua882-\ua8b3\ua8f2-\ua8f7\ua8fb\ua8fd\ua8fe\ua90a-\ua925\ua930-\ua946\ua960-\ua97c\ua984-\ua9b2\ua9cf\ua9e0-\ua9e4\ua9e6-\ua9ef\ua9fa-\ua9fe\uaa00-\uaa28\uaa40-\uaa42\uaa44-\uaa4b\uaa60-\uaa76\uaa7a\uaa7e-\uaaaf\uaab1\uaab5\uaab6\uaab9-\uaabd\uaac0\uaac2\uaadb-\uaadd\uaae0-\uaaea\uaaf2-\uaaf4\uab01-\uab06\uab09-\uab0e\uab11-\uab16\uab20-\uab26\uab28-\uab2e\uab30-\uab5a\uab5c-\uab69\uab70-\uabe2\uac00-\ud7a3\ud7b0-\ud7c6\ud7cb-\ud7fb\uf900-\ufa6d\ufa70-\ufad9\ufb00-\ufb06\ufb13-\ufb17\ufb1d\ufb1f-\ufb28\ufb2a-\ufb36\ufb38-\ufb3c\ufb3e\ufb40\ufb41\ufb43\ufb44\ufb46-\ufbb1\ufbd3-\ufd3d\ufd50-\ufd8f\ufd92-\ufdc7\ufdf0-\ufdfb\ufe70-\ufe74\ufe76-\ufefc\uff21-\uff3a\uff41-\uff5a\uff66-\uffbe\uffc2-\uffc7\uffca-\uffcf\uffd2-\uffd7\uffda-\uffdc";

  // These are a run-length and offset encoded representation of the
  // >0xffff code points that are a valid part of identifiers. The
  // offset starts at 0x10000, and each pair of numbers represents an
  // offset to the next range, and then a size of the range.

  // Reserved word lists for various dialects of the language

  var reservedWords = {
    3: "abstract boolean byte char class double enum export extends final float goto implements import int interface long native package private protected public short static super synchronized throws transient volatile",
    5: "class enum extends super const export import",
    6: "enum",
    strict: "implements interface let package private protected public static yield",
    strictBind: "eval arguments"
  };

  // And the keywords

  var ecma5AndLessKeywords = "break case catch continue debugger default do else finally for function if return switch throw try var while with null true false instanceof typeof void delete new in this";

  var keywords$1 = {
    5: ecma5AndLessKeywords,
    "5module": ecma5AndLessKeywords + " export import",
    6: ecma5AndLessKeywords + " const class extends export import super"
  };

  var keywordRelationalOperator = /^in(stanceof)?$/;

  // ## Character categories

  var nonASCIIidentifierStart = new RegExp("[" + nonASCIIidentifierStartChars + "]");
  var nonASCIIidentifier = new RegExp("[" + nonASCIIidentifierStartChars + nonASCIIidentifierChars + "]");

  // This has a complexity linear to the value of the code. The
  // assumption is that looking up astral identifier characters is
  // rare.
  function isInAstralSet(code, set) {
    var pos = 0x10000;
    for (var i = 0; i < set.length; i += 2) {
      pos += set[i];
      if (pos > code) { return false }
      pos += set[i + 1];
      if (pos >= code) { return true }
    }
    return false
  }

  // Test whether a given character code starts an identifier.

  function isIdentifierStart(code, astral) {
    if (code < 65) { return code === 36 }
    if (code < 91) { return true }
    if (code < 97) { return code === 95 }
    if (code < 123) { return true }
    if (code <= 0xffff) { return code >= 0xaa && nonASCIIidentifierStart.test(String.fromCharCode(code)) }
    if (astral === false) { return false }
    return isInAstralSet(code, astralIdentifierStartCodes)
  }

  // Test whether a given character is part of an identifier.

  function isIdentifierChar(code, astral) {
    if (code < 48) { return code === 36 }
    if (code < 58) { return true }
    if (code < 65) { return false }
    if (code < 91) { return true }
    if (code < 97) { return code === 95 }
    if (code < 123) { return true }
    if (code <= 0xffff) { return code >= 0xaa && nonASCIIidentifier.test(String.fromCharCode(code)) }
    if (astral === false) { return false }
    return isInAstralSet(code, astralIdentifierStartCodes) || isInAstralSet(code, astralIdentifierCodes)
  }

  // ## Token types

  // The assignment of fine-grained, information-carrying type objects
  // allows the tokenizer to store the information it has about a
  // token in a way that is very cheap for the parser to look up.

  // All token type variables start with an underscore, to make them
  // easy to recognize.

  // The `beforeExpr` property is used to disambiguate between regular
  // expressions and divisions. It is set on all token types that can
  // be followed by an expression (thus, a slash after them would be a
  // regular expression).
  //
  // The `startsExpr` property is used to check if the token ends a
  // `yield` expression. It is set on all token types that either can
  // directly start an expression (like a quotation mark) or can
  // continue an expression (like the body of a string).
  //
  // `isLoop` marks a keyword as starting a loop, which is important
  // to know when parsing a label, in order to allow or disallow
  // continue jumps to that label.

  var TokenType = function TokenType(label, conf) {
    if ( conf === void 0 ) conf = {};

    this.label = label;
    this.keyword = conf.keyword;
    this.beforeExpr = !!conf.beforeExpr;
    this.startsExpr = !!conf.startsExpr;
    this.isLoop = !!conf.isLoop;
    this.isAssign = !!conf.isAssign;
    this.prefix = !!conf.prefix;
    this.postfix = !!conf.postfix;
    this.binop = conf.binop || null;
    this.updateContext = null;
  };

  function binop(name, prec) {
    return new TokenType(name, {beforeExpr: true, binop: prec})
  }
  var beforeExpr = {beforeExpr: true}, startsExpr = {startsExpr: true};

  // Map keyword names to token types.

  var keywords = {};

  // Succinct definitions of keyword token types
  function kw(name, options) {
    if ( options === void 0 ) options = {};

    options.keyword = name;
    return keywords[name] = new TokenType(name, options)
  }

  var types$1 = {
    num: new TokenType("num", startsExpr),
    regexp: new TokenType("regexp", startsExpr),
    string: new TokenType("string", startsExpr),
    name: new TokenType("name", startsExpr),
    privateId: new TokenType("privateId", startsExpr),
    eof: new TokenType("eof"),

    // Punctuation token types.
    bracketL: new TokenType("[", {beforeExpr: true, startsExpr: true}),
    bracketR: new TokenType("]"),
    braceL: new TokenType("{", {beforeExpr: true, startsExpr: true}),
    braceR: new TokenType("}"),
    parenL: new TokenType("(", {beforeExpr: true, startsExpr: true}),
    parenR: new TokenType(")"),
    comma: new TokenType(",", beforeExpr),
    semi: new TokenType(";", beforeExpr),
    colon: new TokenType(":", beforeExpr),
    dot: new TokenType("."),
    question: new TokenType("?", beforeExpr),
    questionDot: new TokenType("?."),
    arrow: new TokenType("=>", beforeExpr),
    template: new TokenType("template"),
    invalidTemplate: new TokenType("invalidTemplate"),
    ellipsis: new TokenType("...", beforeExpr),
    backQuote: new TokenType("`", startsExpr),
    dollarBraceL: new TokenType("${", {beforeExpr: true, startsExpr: true}),

    // Operators. These carry several kinds of properties to help the
    // parser use them properly (the presence of these properties is
    // what categorizes them as operators).
    //
    // `binop`, when present, specifies that this operator is a binary
    // operator, and will refer to its precedence.
    //
    // `prefix` and `postfix` mark the operator as a prefix or postfix
    // unary operator.
    //
    // `isAssign` marks all of `=`, `+=`, `-=` etcetera, which act as
    // binary operators with a very low precedence, that should result
    // in AssignmentExpression nodes.

    eq: new TokenType("=", {beforeExpr: true, isAssign: true}),
    assign: new TokenType("_=", {beforeExpr: true, isAssign: true}),
    incDec: new TokenType("++/--", {prefix: true, postfix: true, startsExpr: true}),
    prefix: new TokenType("!/~", {beforeExpr: true, prefix: true, startsExpr: true}),
    logicalOR: binop("||", 1),
    logicalAND: binop("&&", 2),
    bitwiseOR: binop("|", 3),
    bitwiseXOR: binop("^", 4),
    bitwiseAND: binop("&", 5),
    equality: binop("==/!=/===/!==", 6),
    relational: binop("</>/<=/>=", 7),
    bitShift: binop("<</>>/>>>", 8),
    plusMin: new TokenType("+/-", {beforeExpr: true, binop: 9, prefix: true, startsExpr: true}),
    modulo: binop("%", 10),
    star: binop("*", 10),
    slash: binop("/", 10),
    starstar: new TokenType("**", {beforeExpr: true}),
    coalesce: binop("??", 1),

    // Keyword token types.
    _break: kw("break"),
    _case: kw("case", beforeExpr),
    _catch: kw("catch"),
    _continue: kw("continue"),
    _debugger: kw("debugger"),
    _default: kw("default", beforeExpr),
    _do: kw("do", {isLoop: true, beforeExpr: true}),
    _else: kw("else", beforeExpr),
    _finally: kw("finally"),
    _for: kw("for", {isLoop: true}),
    _function: kw("function", startsExpr),
    _if: kw("if"),
    _return: kw("return", beforeExpr),
    _switch: kw("switch"),
    _throw: kw("throw", beforeExpr),
    _try: kw("try"),
    _var: kw("var"),
    _const: kw("const"),
    _while: kw("while", {isLoop: true}),
    _with: kw("with"),
    _new: kw("new", {beforeExpr: true, startsExpr: true}),
    _this: kw("this", startsExpr),
    _super: kw("super", startsExpr),
    _class: kw("class", startsExpr),
    _extends: kw("extends", beforeExpr),
    _export: kw("export"),
    _import: kw("import", startsExpr),
    _null: kw("null", startsExpr),
    _true: kw("true", startsExpr),
    _false: kw("false", startsExpr),
    _in: kw("in", {beforeExpr: true, binop: 7}),
    _instanceof: kw("instanceof", {beforeExpr: true, binop: 7}),
    _typeof: kw("typeof", {beforeExpr: true, prefix: true, startsExpr: true}),
    _void: kw("void", {beforeExpr: true, prefix: true, startsExpr: true}),
    _delete: kw("delete", {beforeExpr: true, prefix: true, startsExpr: true})
  };

  // Matches a whole line break (where CRLF is considered a single
  // line break). Used to count lines.

  var lineBreak = /\r\n?|\n|\u2028|\u2029/;
  var lineBreakG = new RegExp(lineBreak.source, "g");

  function isNewLine(code) {
    return code === 10 || code === 13 || code === 0x2028 || code === 0x2029
  }

  function nextLineBreak(code, from, end) {
    if ( end === void 0 ) end = code.length;

    for (var i = from; i < end; i++) {
      var next = code.charCodeAt(i);
      if (isNewLine(next))
        { return i < end - 1 && next === 13 && code.charCodeAt(i + 1) === 10 ? i + 2 : i + 1 }
    }
    return -1
  }

  var nonASCIIwhitespace = /[\u1680\u2000-\u200a\u202f\u205f\u3000\ufeff]/;

  var skipWhiteSpace = /(?:\s|\/\/.*|\/\*[^]*?\*\/)*/g;

  var ref = Object.prototype;
  var hasOwnProperty = ref.hasOwnProperty;
  var toString = ref.toString;

  var hasOwn = Object.hasOwn || (function (obj, propName) { return (
    hasOwnProperty.call(obj, propName)
  ); });

  var isArray = Array.isArray || (function (obj) { return (
    toString.call(obj) === "[object Array]"
  ); });

  var regexpCache = Object.create(null);

  function wordsRegexp(words) {
    return regexpCache[words] || (regexpCache[words] = new RegExp("^(?:" + words.replace(/ /g, "|") + ")$"))
  }

  function codePointToString(code) {
    // UTF-16 Decoding
    if (code <= 0xFFFF) { return String.fromCharCode(code) }
    code -= 0x10000;
    return String.fromCharCode((code >> 10) + 0xD800, (code & 1023) + 0xDC00)
  }

  var loneSurrogate = /(?:[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF])/;

  // These are used when `options.locations` is on, for the
  // `startLoc` and `endLoc` properties.

  var Position = function Position(line, col) {
    this.line = line;
    this.column = col;
  };

  Position.prototype.offset = function offset (n) {
    return new Position(this.line, this.column + n)
  };

  var SourceLocation = function SourceLocation(p, start, end) {
    this.start = start;
    this.end = end;
    if (p.sourceFile !== null) { this.source = p.sourceFile; }
  };

  // The `getLineInfo` function is mostly useful when the
  // `locations` option is off (for performance reasons) and you
  // want to find the line/column position for a given character
  // offset. `input` should be the code string that the offset refers
  // into.

  function getLineInfo(input, offset) {
    for (var line = 1, cur = 0;;) {
      var nextBreak = nextLineBreak(input, cur, offset);
      if (nextBreak < 0) { return new Position(line, offset - cur) }
      ++line;
      cur = nextBreak;
    }
  }

  // A second argument must be given to configure the parser process.
  // These options are recognized (only `ecmaVersion` is required):

  var defaultOptions = {
    // `ecmaVersion` indicates the ECMAScript version to parse. Must be
    // either 3, 5, 6 (or 2015), 7 (2016), 8 (2017), 9 (2018), 10
    // (2019), 11 (2020), 12 (2021), 13 (2022), 14 (2023), or `"latest"`
    // (the latest version the library supports). This influences
    // support for strict mode, the set of reserved words, and support
    // for new syntax features.
    ecmaVersion: null,
    // `sourceType` indicates the mode the code should be parsed in.
    // Can be either `"script"` or `"module"`. This influences global
    // strict mode and parsing of `import` and `export` declarations.
    sourceType: "script",
    // `onInsertedSemicolon` can be a callback that will be called when
    // a semicolon is automatically inserted. It will be passed the
    // position of the inserted semicolon as an offset, and if
    // `locations` is enabled, it is given the location as a `{line,
    // column}` object as second argument.
    onInsertedSemicolon: null,
    // `onTrailingComma` is similar to `onInsertedSemicolon`, but for
    // trailing commas.
    onTrailingComma: null,
    // By default, reserved words are only enforced if ecmaVersion >= 5.
    // Set `allowReserved` to a boolean value to explicitly turn this on
    // an off. When this option has the value "never", reserved words
    // and keywords can also not be used as property names.
    allowReserved: null,
    // When enabled, a return at the top level is not considered an
    // error.
    allowReturnOutsideFunction: false,
    // When enabled, import/export statements are not constrained to
    // appearing at the top of the program, and an import.meta expression
    // in a script isn't considered an error.
    allowImportExportEverywhere: false,
    // By default, await identifiers are allowed to appear at the top-level scope only if ecmaVersion >= 2022.
    // When enabled, await identifiers are allowed to appear at the top-level scope,
    // but they are still not allowed in non-async functions.
    allowAwaitOutsideFunction: null,
    // When enabled, super identifiers are not constrained to
    // appearing in methods and do not raise an error when they appear elsewhere.
    allowSuperOutsideMethod: null,
    // When enabled, hashbang directive in the beginning of file is
    // allowed and treated as a line comment. Enabled by default when
    // `ecmaVersion` >= 2023.
    allowHashBang: false,
    // By default, the parser will verify that private properties are
    // only used in places where they are valid and have been declared.
    // Set this to false to turn such checks off.
    checkPrivateFields: true,
    // When `locations` is on, `loc` properties holding objects with
    // `start` and `end` properties in `{line, column}` form (with
    // line being 1-based and column 0-based) will be attached to the
    // nodes.
    locations: false,
    // A function can be passed as `onToken` option, which will
    // cause Acorn to call that function with object in the same
    // format as tokens returned from `tokenizer().getToken()`. Note
    // that you are not allowed to call the parser from the
    // callback—that will corrupt its internal state.
    onToken: null,
    // A function can be passed as `onComment` option, which will
    // cause Acorn to call that function with `(block, text, start,
    // end)` parameters whenever a comment is skipped. `block` is a
    // boolean indicating whether this is a block (`/* */`) comment,
    // `text` is the content of the comment, and `start` and `end` are
    // character offsets that denote the start and end of the comment.
    // When the `locations` option is on, two more parameters are
    // passed, the full `{line, column}` locations of the start and
    // end of the comments. Note that you are not allowed to call the
    // parser from the callback—that will corrupt its internal state.
    // When this option has an array as value, objects representing the
    // comments are pushed to it.
    onComment: null,
    // Nodes have their start and end characters offsets recorded in
    // `start` and `end` properties (directly on the node, rather than
    // the `loc` object, which holds line/column data. To also add a
    // [semi-standardized][range] `range` property holding a `[start,
    // end]` array with the same numbers, set the `ranges` option to
    // `true`.
    //
    // [range]: https://bugzilla.mozilla.org/show_bug.cgi?id=745678
    ranges: false,
    // It is possible to parse multiple files into a single AST by
    // passing the tree produced by parsing the first file as
    // `program` option in subsequent parses. This will add the
    // toplevel forms of the parsed file to the `Program` (top) node
    // of an existing parse tree.
    program: null,
    // When `locations` is on, you can pass this to record the source
    // file in every node's `loc` object.
    sourceFile: null,
    // This value, if given, is stored in every node, whether
    // `locations` is on or off.
    directSourceFile: null,
    // When enabled, parenthesized expressions are represented by
    // (non-standard) ParenthesizedExpression nodes
    preserveParens: false
  };

  // Interpret and default an options object

  var warnedAboutEcmaVersion = false;

  function getOptions(opts) {
    var options = {};

    for (var opt in defaultOptions)
      { options[opt] = opts && hasOwn(opts, opt) ? opts[opt] : defaultOptions[opt]; }

    if (options.ecmaVersion === "latest") {
      options.ecmaVersion = 1e8;
    } else if (options.ecmaVersion == null) {
      if (!warnedAboutEcmaVersion && typeof console === "object" && console.warn) {
        warnedAboutEcmaVersion = true;
        console.warn("Since Acorn 8.0.0, options.ecmaVersion is required.\nDefaulting to 2020, but this will stop working in the future.");
      }
      options.ecmaVersion = 11;
    } else if (options.ecmaVersion >= 2015) {
      options.ecmaVersion -= 2009;
    }

    if (options.allowReserved == null)
      { options.allowReserved = options.ecmaVersion < 5; }

    if (!opts || opts.allowHashBang == null)
      { options.allowHashBang = options.ecmaVersion >= 14; }

    if (isArray(options.onToken)) {
      var tokens = options.onToken;
      options.onToken = function (token) { return tokens.push(token); };
    }
    if (isArray(options.onComment))
      { options.onComment = pushComment(options, options.onComment); }

    return options
  }

  function pushComment(options, array) {
    return function(block, text, start, end, startLoc, endLoc) {
      var comment = {
        type: block ? "Block" : "Line",
        value: text,
        start: start,
        end: end
      };
      if (options.locations)
        { comment.loc = new SourceLocation(this, startLoc, endLoc); }
      if (options.ranges)
        { comment.range = [start, end]; }
      array.push(comment);
    }
  }

  // Each scope gets a bitset that may contain these flags
  var
      SCOPE_TOP = 1,
      SCOPE_FUNCTION = 2,
      SCOPE_ASYNC = 4,
      SCOPE_GENERATOR = 8,
      SCOPE_ARROW = 16,
      SCOPE_SIMPLE_CATCH = 32,
      SCOPE_SUPER = 64,
      SCOPE_DIRECT_SUPER = 128,
      SCOPE_CLASS_STATIC_BLOCK = 256,
      SCOPE_CLASS_FIELD_INIT = 512,
      SCOPE_VAR = SCOPE_TOP | SCOPE_FUNCTION | SCOPE_CLASS_STATIC_BLOCK;

  function functionFlags(async, generator) {
    return SCOPE_FUNCTION | (async ? SCOPE_ASYNC : 0) | (generator ? SCOPE_GENERATOR : 0)
  }

  // Used in checkLVal* and declareName to determine the type of a binding
  var
      BIND_NONE = 0, // Not a binding
      BIND_VAR = 1, // Var-style binding
      BIND_LEXICAL = 2, // Let- or const-style binding
      BIND_FUNCTION = 3, // Function declaration
      BIND_SIMPLE_CATCH = 4, // Simple (identifier pattern) catch binding
      BIND_OUTSIDE = 5; // Special case for function names as bound inside the function

  var Parser = function Parser(options, input, startPos) {
    this.options = options = getOptions(options);
    this.sourceFile = options.sourceFile;
    this.keywords = wordsRegexp(keywords$1[options.ecmaVersion >= 6 ? 6 : options.sourceType === "module" ? "5module" : 5]);
    var reserved = "";
    if (options.allowReserved !== true) {
      reserved = reservedWords[options.ecmaVersion >= 6 ? 6 : options.ecmaVersion === 5 ? 5 : 3];
      if (options.sourceType === "module") { reserved += " await"; }
    }
    this.reservedWords = wordsRegexp(reserved);
    var reservedStrict = (reserved ? reserved + " " : "") + reservedWords.strict;
    this.reservedWordsStrict = wordsRegexp(reservedStrict);
    this.reservedWordsStrictBind = wordsRegexp(reservedStrict + " " + reservedWords.strictBind);
    this.input = String(input);

    // Used to signal to callers of `readWord1` whether the word
    // contained any escape sequences. This is needed because words with
    // escape sequences must not be interpreted as keywords.
    this.containsEsc = false;

    // Set up token state

    // The current position of the tokenizer in the input.
    if (startPos) {
      this.pos = startPos;
      this.lineStart = this.input.lastIndexOf("\n", startPos - 1) + 1;
      this.curLine = this.input.slice(0, this.lineStart).split(lineBreak).length;
    } else {
      this.pos = this.lineStart = 0;
      this.curLine = 1;
    }

    // Properties of the current token:
    // Its type
    this.type = types$1.eof;
    // For tokens that include more information than their type, the value
    this.value = null;
    // Its start and end offset
    this.start = this.end = this.pos;
    // And, if locations are used, the {line, column} object
    // corresponding to those offsets
    this.startLoc = this.endLoc = this.curPosition();

    // Position information for the previous token
    this.lastTokEndLoc = this.lastTokStartLoc = null;
    this.lastTokStart = this.lastTokEnd = this.pos;

    // The context stack is used to superficially track syntactic
    // context to predict whether a regular expression is allowed in a
    // given position.
    this.context = this.initialContext();
    this.exprAllowed = true;

    // Figure out if it's a module code.
    this.inModule = options.sourceType === "module";
    this.strict = this.inModule || this.strictDirective(this.pos);

    // Used to signify the start of a potential arrow function
    this.potentialArrowAt = -1;
    this.potentialArrowInForAwait = false;

    // Positions to delayed-check that yield/await does not exist in default parameters.
    this.yieldPos = this.awaitPos = this.awaitIdentPos = 0;
    // Labels in scope.
    this.labels = [];
    // Thus-far undefined exports.
    this.undefinedExports = Object.create(null);

    // If enabled, skip leading hashbang line.
    if (this.pos === 0 && options.allowHashBang && this.input.slice(0, 2) === "#!")
      { this.skipLineComment(2); }

    // Scope tracking for duplicate variable names (see scope.js)
    this.scopeStack = [];
    this.enterScope(SCOPE_TOP);

    // For RegExp validation
    this.regexpState = null;

    // The stack of private names.
    // Each element has two properties: 'declared' and 'used'.
    // When it exited from the outermost class definition, all used private names must be declared.
    this.privateNameStack = [];
  };

  var prototypeAccessors = { inFunction: { configurable: true },inGenerator: { configurable: true },inAsync: { configurable: true },canAwait: { configurable: true },allowSuper: { configurable: true },allowDirectSuper: { configurable: true },treatFunctionsAsVar: { configurable: true },allowNewDotTarget: { configurable: true },inClassStaticBlock: { configurable: true } };

  Parser.prototype.parse = function parse () {
    var node = this.options.program || this.startNode();
    this.nextToken();
    return this.parseTopLevel(node)
  };

  prototypeAccessors.inFunction.get = function () { return (this.currentVarScope().flags & SCOPE_FUNCTION) > 0 };

  prototypeAccessors.inGenerator.get = function () { return (this.currentVarScope().flags & SCOPE_GENERATOR) > 0 };

  prototypeAccessors.inAsync.get = function () { return (this.currentVarScope().flags & SCOPE_ASYNC) > 0 };

  prototypeAccessors.canAwait.get = function () {
    for (var i = this.scopeStack.length - 1; i >= 0; i--) {
      var ref = this.scopeStack[i];
        var flags = ref.flags;
      if (flags & (SCOPE_CLASS_STATIC_BLOCK | SCOPE_CLASS_FIELD_INIT)) { return false }
      if (flags & SCOPE_FUNCTION) { return (flags & SCOPE_ASYNC) > 0 }
    }
    return (this.inModule && this.options.ecmaVersion >= 13) || this.options.allowAwaitOutsideFunction
  };

  prototypeAccessors.allowSuper.get = function () {
    var ref = this.currentThisScope();
      var flags = ref.flags;
    return (flags & SCOPE_SUPER) > 0 || this.options.allowSuperOutsideMethod
  };

  prototypeAccessors.allowDirectSuper.get = function () { return (this.currentThisScope().flags & SCOPE_DIRECT_SUPER) > 0 };

  prototypeAccessors.treatFunctionsAsVar.get = function () { return this.treatFunctionsAsVarInScope(this.currentScope()) };

  prototypeAccessors.allowNewDotTarget.get = function () {
    for (var i = this.scopeStack.length - 1; i >= 0; i--) {
      var ref = this.scopeStack[i];
        var flags = ref.flags;
      if (flags & (SCOPE_CLASS_STATIC_BLOCK | SCOPE_CLASS_FIELD_INIT) ||
          ((flags & SCOPE_FUNCTION) && !(flags & SCOPE_ARROW))) { return true }
    }
    return false
  };

  prototypeAccessors.inClassStaticBlock.get = function () {
    return (this.currentVarScope().flags & SCOPE_CLASS_STATIC_BLOCK) > 0
  };

  Parser.extend = function extend () {
      var plugins = [], len = arguments.length;
      while ( len-- ) plugins[ len ] = arguments[ len ];

    var cls = this;
    for (var i = 0; i < plugins.length; i++) { cls = plugins[i](cls); }
    return cls
  };

  Parser.parse = function parse (input, options) {
    return new this(options, input).parse()
  };

  Parser.parseExpressionAt = function parseExpressionAt (input, pos, options) {
    var parser = new this(options, input, pos);
    parser.nextToken();
    return parser.parseExpression()
  };

  Parser.tokenizer = function tokenizer (input, options) {
    return new this(options, input)
  };

  Object.defineProperties( Parser.prototype, prototypeAccessors );

  var pp$9 = Parser.prototype;

  // ## Parser utilities

  var literal = /^(?:'((?:\\[^]|[^'\\])*?)'|"((?:\\[^]|[^"\\])*?)")/;
  pp$9.strictDirective = function(start) {
    if (this.options.ecmaVersion < 5) { return false }
    for (;;) {
      // Try to find string literal.
      skipWhiteSpace.lastIndex = start;
      start += skipWhiteSpace.exec(this.input)[0].length;
      var match = literal.exec(this.input.slice(start));
      if (!match) { return false }
      if ((match[1] || match[2]) === "use strict") {
        skipWhiteSpace.lastIndex = start + match[0].length;
        var spaceAfter = skipWhiteSpace.exec(this.input), end = spaceAfter.index + spaceAfter[0].length;
        var next = this.input.charAt(end);
        return next === ";" || next === "}" ||
          (lineBreak.test(spaceAfter[0]) &&
           !(/[(`.[+\-/*%<>=,?^&]/.test(next) || next === "!" && this.input.charAt(end + 1) === "="))
      }
      start += match[0].length;

      // Skip semicolon, if any.
      skipWhiteSpace.lastIndex = start;
      start += skipWhiteSpace.exec(this.input)[0].length;
      if (this.input[start] === ";")
        { start++; }
    }
  };

  // Predicate that tests whether the next token is of the given
  // type, and if yes, consumes it as a side effect.

  pp$9.eat = function(type) {
    if (this.type === type) {
      this.next();
      return true
    } else {
      return false
    }
  };

  // Tests whether parsed token is a contextual keyword.

  pp$9.isContextual = function(name) {
    return this.type === types$1.name && this.value === name && !this.containsEsc
  };

  // Consumes contextual keyword if possible.

  pp$9.eatContextual = function(name) {
    if (!this.isContextual(name)) { return false }
    this.next();
    return true
  };

  // Asserts that following token is given contextual keyword.

  pp$9.expectContextual = function(name) {
    if (!this.eatContextual(name)) { this.unexpected(); }
  };

  // Test whether a semicolon can be inserted at the current position.

  pp$9.canInsertSemicolon = function() {
    return this.type === types$1.eof ||
      this.type === types$1.braceR ||
      lineBreak.test(this.input.slice(this.lastTokEnd, this.start))
  };

  pp$9.insertSemicolon = function() {
    if (this.canInsertSemicolon()) {
      if (this.options.onInsertedSemicolon)
        { this.options.onInsertedSemicolon(this.lastTokEnd, this.lastTokEndLoc); }
      return true
    }
  };

  // Consume a semicolon, or, failing that, see if we are allowed to
  // pretend that there is a semicolon at this position.

  pp$9.semicolon = function() {
    if (!this.eat(types$1.semi) && !this.insertSemicolon()) { this.unexpected(); }
  };

  pp$9.afterTrailingComma = function(tokType, notNext) {
    if (this.type === tokType) {
      if (this.options.onTrailingComma)
        { this.options.onTrailingComma(this.lastTokStart, this.lastTokStartLoc); }
      if (!notNext)
        { this.next(); }
      return true
    }
  };

  // Expect a token of a given type. If found, consume it, otherwise,
  // raise an unexpected token error.

  pp$9.expect = function(type) {
    this.eat(type) || this.unexpected();
  };

  // Raise an unexpected token error.

  pp$9.unexpected = function(pos) {
    this.raise(pos != null ? pos : this.start, "Unexpected token");
  };

  var DestructuringErrors = function DestructuringErrors() {
    this.shorthandAssign =
    this.trailingComma =
    this.parenthesizedAssign =
    this.parenthesizedBind =
    this.doubleProto =
      -1;
  };

  pp$9.checkPatternErrors = function(refDestructuringErrors, isAssign) {
    if (!refDestructuringErrors) { return }
    if (refDestructuringErrors.trailingComma > -1)
      { this.raiseRecoverable(refDestructuringErrors.trailingComma, "Comma is not permitted after the rest element"); }
    var parens = isAssign ? refDestructuringErrors.parenthesizedAssign : refDestructuringErrors.parenthesizedBind;
    if (parens > -1) { this.raiseRecoverable(parens, isAssign ? "Assigning to rvalue" : "Parenthesized pattern"); }
  };

  pp$9.checkExpressionErrors = function(refDestructuringErrors, andThrow) {
    if (!refDestructuringErrors) { return false }
    var shorthandAssign = refDestructuringErrors.shorthandAssign;
    var doubleProto = refDestructuringErrors.doubleProto;
    if (!andThrow) { return shorthandAssign >= 0 || doubleProto >= 0 }
    if (shorthandAssign >= 0)
      { this.raise(shorthandAssign, "Shorthand property assignments are valid only in destructuring patterns"); }
    if (doubleProto >= 0)
      { this.raiseRecoverable(doubleProto, "Redefinition of __proto__ property"); }
  };

  pp$9.checkYieldAwaitInDefaultParams = function() {
    if (this.yieldPos && (!this.awaitPos || this.yieldPos < this.awaitPos))
      { this.raise(this.yieldPos, "Yield expression cannot be a default value"); }
    if (this.awaitPos)
      { this.raise(this.awaitPos, "Await expression cannot be a default value"); }
  };

  pp$9.isSimpleAssignTarget = function(expr) {
    if (expr.type === "ParenthesizedExpression")
      { return this.isSimpleAssignTarget(expr.expression) }
    return expr.type === "Identifier" || expr.type === "MemberExpression"
  };

  var pp$8 = Parser.prototype;

  // ### Statement parsing

  // Parse a program. Initializes the parser, reads any number of
  // statements, and wraps them in a Program node.  Optionally takes a
  // `program` argument.  If present, the statements will be appended
  // to its body instead of creating a new node.

  pp$8.parseTopLevel = function(node) {
    var exports = Object.create(null);
    if (!node.body) { node.body = []; }
    while (this.type !== types$1.eof) {
      var stmt = this.parseStatement(null, true, exports);
      node.body.push(stmt);
    }
    if (this.inModule)
      { for (var i = 0, list = Object.keys(this.undefinedExports); i < list.length; i += 1)
        {
          var name = list[i];

          this.raiseRecoverable(this.undefinedExports[name].start, ("Export '" + name + "' is not defined"));
        } }
    this.adaptDirectivePrologue(node.body);
    this.next();
    node.sourceType = this.options.sourceType;
    return this.finishNode(node, "Program")
  };

  var loopLabel = {kind: "loop"}, switchLabel = {kind: "switch"};

  pp$8.isLet = function(context) {
    if (this.options.ecmaVersion < 6 || !this.isContextual("let")) { return false }
    skipWhiteSpace.lastIndex = this.pos;
    var skip = skipWhiteSpace.exec(this.input);
    var next = this.pos + skip[0].length, nextCh = this.input.charCodeAt(next);
    // For ambiguous cases, determine if a LexicalDeclaration (or only a
    // Statement) is allowed here. If context is not empty then only a Statement
    // is allowed. However, `let [` is an explicit negative lookahead for
    // ExpressionStatement, so special-case it first.
    if (nextCh === 91 || nextCh === 92) { return true } // '[', '\'
    if (context) { return false }

    if (nextCh === 123 || nextCh > 0xd7ff && nextCh < 0xdc00) { return true } // '{', astral
    if (isIdentifierStart(nextCh, true)) {
      var pos = next + 1;
      while (isIdentifierChar(nextCh = this.input.charCodeAt(pos), true)) { ++pos; }
      if (nextCh === 92 || nextCh > 0xd7ff && nextCh < 0xdc00) { return true }
      var ident = this.input.slice(next, pos);
      if (!keywordRelationalOperator.test(ident)) { return true }
    }
    return false
  };

  // check 'async [no LineTerminator here] function'
  // - 'async /*foo*/ function' is OK.
  // - 'async /*\n*/ function' is invalid.
  pp$8.isAsyncFunction = function() {
    if (this.options.ecmaVersion < 8 || !this.isContextual("async"))
      { return false }

    skipWhiteSpace.lastIndex = this.pos;
    var skip = skipWhiteSpace.exec(this.input);
    var next = this.pos + skip[0].length, after;
    return !lineBreak.test(this.input.slice(this.pos, next)) &&
      this.input.slice(next, next + 8) === "function" &&
      (next + 8 === this.input.length ||
       !(isIdentifierChar(after = this.input.charCodeAt(next + 8)) || after > 0xd7ff && after < 0xdc00))
  };

  pp$8.isUsingKeyword = function(isAwaitUsing, isFor) {
    if (this.options.ecmaVersion < 17 || !this.isContextual(isAwaitUsing ? "await" : "using"))
      { return false }

    skipWhiteSpace.lastIndex = this.pos;
    var skip = skipWhiteSpace.exec(this.input);
    var next = this.pos + skip[0].length;

    if (lineBreak.test(this.input.slice(this.pos, next))) { return false }

    if (isAwaitUsing) {
      var awaitEndPos = next + 5 /* await */, after;
      if (this.input.slice(next, awaitEndPos) !== "using" ||
        awaitEndPos === this.input.length ||
        isIdentifierChar(after = this.input.charCodeAt(awaitEndPos)) ||
        (after > 0xd7ff && after < 0xdc00)
      ) { return false }

      skipWhiteSpace.lastIndex = awaitEndPos;
      var skipAfterUsing = skipWhiteSpace.exec(this.input);
      if (skipAfterUsing && lineBreak.test(this.input.slice(awaitEndPos, awaitEndPos + skipAfterUsing[0].length))) { return false }
    }

    if (isFor) {
      var ofEndPos = next + 2 /* of */, after$1;
      if (this.input.slice(next, ofEndPos) === "of") {
        if (ofEndPos === this.input.length ||
          (!isIdentifierChar(after$1 = this.input.charCodeAt(ofEndPos)) && !(after$1 > 0xd7ff && after$1 < 0xdc00))) { return false }
      }
    }

    var ch = this.input.charCodeAt(next);
    return isIdentifierStart(ch, true) || ch === 92 // '\'
  };

  pp$8.isAwaitUsing = function(isFor) {
    return this.isUsingKeyword(true, isFor)
  };

  pp$8.isUsing = function(isFor) {
    return this.isUsingKeyword(false, isFor)
  };

  // Parse a single statement.
  //
  // If expecting a statement and finding a slash operator, parse a
  // regular expression literal. This is to handle cases like
  // `if (foo) /blah/.exec(foo)`, where looking at the previous token
  // does not help.

  pp$8.parseStatement = function(context, topLevel, exports) {
    var starttype = this.type, node = this.startNode(), kind;

    if (this.isLet(context)) {
      starttype = types$1._var;
      kind = "let";
    }

    // Most types of statements are recognized by the keyword they
    // start with. Many are trivial to parse, some require a bit of
    // complexity.

    switch (starttype) {
    case types$1._break: case types$1._continue: return this.parseBreakContinueStatement(node, starttype.keyword)
    case types$1._debugger: return this.parseDebuggerStatement(node)
    case types$1._do: return this.parseDoStatement(node)
    case types$1._for: return this.parseForStatement(node)
    case types$1._function:
      // Function as sole body of either an if statement or a labeled statement
      // works, but not when it is part of a labeled statement that is the sole
      // body of an if statement.
      if ((context && (this.strict || context !== "if" && context !== "label")) && this.options.ecmaVersion >= 6) { this.unexpected(); }
      return this.parseFunctionStatement(node, false, !context)
    case types$1._class:
      if (context) { this.unexpected(); }
      return this.parseClass(node, true)
    case types$1._if: return this.parseIfStatement(node)
    case types$1._return: return this.parseReturnStatement(node)
    case types$1._switch: return this.parseSwitchStatement(node)
    case types$1._throw: return this.parseThrowStatement(node)
    case types$1._try: return this.parseTryStatement(node)
    case types$1._const: case types$1._var:
      kind = kind || this.value;
      if (context && kind !== "var") { this.unexpected(); }
      return this.parseVarStatement(node, kind)
    case types$1._while: return this.parseWhileStatement(node)
    case types$1._with: return this.parseWithStatement(node)
    case types$1.braceL: return this.parseBlock(true, node)
    case types$1.semi: return this.parseEmptyStatement(node)
    case types$1._export:
    case types$1._import:
      if (this.options.ecmaVersion > 10 && starttype === types$1._import) {
        skipWhiteSpace.lastIndex = this.pos;
        var skip = skipWhiteSpace.exec(this.input);
        var next = this.pos + skip[0].length, nextCh = this.input.charCodeAt(next);
        if (nextCh === 40 || nextCh === 46) // '(' or '.'
          { return this.parseExpressionStatement(node, this.parseExpression()) }
      }

      if (!this.options.allowImportExportEverywhere) {
        if (!topLevel)
          { this.raise(this.start, "'import' and 'export' may only appear at the top level"); }
        if (!this.inModule)
          { this.raise(this.start, "'import' and 'export' may appear only with 'sourceType: module'"); }
      }
      return starttype === types$1._import ? this.parseImport(node) : this.parseExport(node, exports)

      // If the statement does not start with a statement keyword or a
      // brace, it's an ExpressionStatement or LabeledStatement. We
      // simply start parsing an expression, and afterwards, if the
      // next token is a colon and the expression was a simple
      // Identifier node, we switch to interpreting it as a label.
    default:
      if (this.isAsyncFunction()) {
        if (context) { this.unexpected(); }
        this.next();
        return this.parseFunctionStatement(node, true, !context)
      }

      var usingKind = this.isAwaitUsing(false) ? "await using" : this.isUsing(false) ? "using" : null;
      if (usingKind) {
        if (topLevel && this.options.sourceType === "script") {
          this.raise(this.start, "Using declaration cannot appear in the top level when source type is `script`");
        }
        if (usingKind === "await using") {
          if (!this.canAwait) {
            this.raise(this.start, "Await using cannot appear outside of async function");
          }
          this.next();
        }
        this.next();
        this.parseVar(node, false, usingKind);
        this.semicolon();
        return this.finishNode(node, "VariableDeclaration")
      }

      var maybeName = this.value, expr = this.parseExpression();
      if (starttype === types$1.name && expr.type === "Identifier" && this.eat(types$1.colon))
        { return this.parseLabeledStatement(node, maybeName, expr, context) }
      else { return this.parseExpressionStatement(node, expr) }
    }
  };

  pp$8.parseBreakContinueStatement = function(node, keyword) {
    var isBreak = keyword === "break";
    this.next();
    if (this.eat(types$1.semi) || this.insertSemicolon()) { node.label = null; }
    else if (this.type !== types$1.name) { this.unexpected(); }
    else {
      node.label = this.parseIdent();
      this.semicolon();
    }

    // Verify that there is an actual destination to break or
    // continue to.
    var i = 0;
    for (; i < this.labels.length; ++i) {
      var lab = this.labels[i];
      if (node.label == null || lab.name === node.label.name) {
        if (lab.kind != null && (isBreak || lab.kind === "loop")) { break }
        if (node.label && isBreak) { break }
      }
    }
    if (i === this.labels.length) { this.raise(node.start, "Unsyntactic " + keyword); }
    return this.finishNode(node, isBreak ? "BreakStatement" : "ContinueStatement")
  };

  pp$8.parseDebuggerStatement = function(node) {
    this.next();
    this.semicolon();
    return this.finishNode(node, "DebuggerStatement")
  };

  pp$8.parseDoStatement = function(node) {
    this.next();
    this.labels.push(loopLabel);
    node.body = this.parseStatement("do");
    this.labels.pop();
    this.expect(types$1._while);
    node.test = this.parseParenExpression();
    if (this.options.ecmaVersion >= 6)
      { this.eat(types$1.semi); }
    else
      { this.semicolon(); }
    return this.finishNode(node, "DoWhileStatement")
  };

  // Disambiguating between a `for` and a `for`/`in` or `for`/`of`
  // loop is non-trivial. Basically, we have to parse the init `var`
  // statement or expression, disallowing the `in` operator (see
  // the second parameter to `parseExpression`), and then check
  // whether the next token is `in` or `of`. When there is no init
  // part (semicolon immediately after the opening parenthesis), it
  // is a regular `for` loop.

  pp$8.parseForStatement = function(node) {
    this.next();
    var awaitAt = (this.options.ecmaVersion >= 9 && this.canAwait && this.eatContextual("await")) ? this.lastTokStart : -1;
    this.labels.push(loopLabel);
    this.enterScope(0);
    this.expect(types$1.parenL);
    if (this.type === types$1.semi) {
      if (awaitAt > -1) { this.unexpected(awaitAt); }
      return this.parseFor(node, null)
    }
    var isLet = this.isLet();
    if (this.type === types$1._var || this.type === types$1._const || isLet) {
      var init$1 = this.startNode(), kind = isLet ? "let" : this.value;
      this.next();
      this.parseVar(init$1, true, kind);
      this.finishNode(init$1, "VariableDeclaration");
      return this.parseForAfterInit(node, init$1, awaitAt)
    }
    var startsWithLet = this.isContextual("let"), isForOf = false;

    var usingKind = this.isUsing(true) ? "using" : this.isAwaitUsing(true) ? "await using" : null;
    if (usingKind) {
      var init$2 = this.startNode();
      this.next();
      if (usingKind === "await using") { this.next(); }
      this.parseVar(init$2, true, usingKind);
      this.finishNode(init$2, "VariableDeclaration");
      return this.parseForAfterInit(node, init$2, awaitAt)
    }
    var containsEsc = this.containsEsc;
    var refDestructuringErrors = new DestructuringErrors;
    var initPos = this.start;
    var init = awaitAt > -1
      ? this.parseExprSubscripts(refDestructuringErrors, "await")
      : this.parseExpression(true, refDestructuringErrors);
    if (this.type === types$1._in || (isForOf = this.options.ecmaVersion >= 6 && this.isContextual("of"))) {
      if (awaitAt > -1) { // implies `ecmaVersion >= 9` (see declaration of awaitAt)
        if (this.type === types$1._in) { this.unexpected(awaitAt); }
        node.await = true;
      } else if (isForOf && this.options.ecmaVersion >= 8) {
        if (init.start === initPos && !containsEsc && init.type === "Identifier" && init.name === "async") { this.unexpected(); }
        else if (this.options.ecmaVersion >= 9) { node.await = false; }
      }
      if (startsWithLet && isForOf) { this.raise(init.start, "The left-hand side of a for-of loop may not start with 'let'."); }
      this.toAssignable(init, false, refDestructuringErrors);
      this.checkLValPattern(init);
      return this.parseForIn(node, init)
    } else {
      this.checkExpressionErrors(refDestructuringErrors, true);
    }
    if (awaitAt > -1) { this.unexpected(awaitAt); }
    return this.parseFor(node, init)
  };

  // Helper method to parse for loop after variable initialization
  pp$8.parseForAfterInit = function(node, init, awaitAt) {
    if ((this.type === types$1._in || (this.options.ecmaVersion >= 6 && this.isContextual("of"))) && init.declarations.length === 1) {
      if (this.options.ecmaVersion >= 9) {
        if (this.type === types$1._in) {
          if (awaitAt > -1) { this.unexpected(awaitAt); }
        } else { node.await = awaitAt > -1; }
      }
      return this.parseForIn(node, init)
    }
    if (awaitAt > -1) { this.unexpected(awaitAt); }
    return this.parseFor(node, init)
  };

  pp$8.parseFunctionStatement = function(node, isAsync, declarationPosition) {
    this.next();
    return this.parseFunction(node, FUNC_STATEMENT | (declarationPosition ? 0 : FUNC_HANGING_STATEMENT), false, isAsync)
  };

  pp$8.parseIfStatement = function(node) {
    this.next();
    node.test = this.parseParenExpression();
    // allow function declarations in branches, but only in non-strict mode
    node.consequent = this.parseStatement("if");
    node.alternate = this.eat(types$1._else) ? this.parseStatement("if") : null;
    return this.finishNode(node, "IfStatement")
  };

  pp$8.parseReturnStatement = function(node) {
    if (!this.inFunction && !this.options.allowReturnOutsideFunction)
      { this.raise(this.start, "'return' outside of function"); }
    this.next();

    // In `return` (and `break`/`continue`), the keywords with
    // optional arguments, we eagerly look for a semicolon or the
    // possibility to insert one.

    if (this.eat(types$1.semi) || this.insertSemicolon()) { node.argument = null; }
    else { node.argument = this.parseExpression(); this.semicolon(); }
    return this.finishNode(node, "ReturnStatement")
  };

  pp$8.parseSwitchStatement = function(node) {
    this.next();
    node.discriminant = this.parseParenExpression();
    node.cases = [];
    this.expect(types$1.braceL);
    this.labels.push(switchLabel);
    this.enterScope(0);

    // Statements under must be grouped (by label) in SwitchCase
    // nodes. `cur` is used to keep the node that we are currently
    // adding statements to.

    var cur;
    for (var sawDefault = false; this.type !== types$1.braceR;) {
      if (this.type === types$1._case || this.type === types$1._default) {
        var isCase = this.type === types$1._case;
        if (cur) { this.finishNode(cur, "SwitchCase"); }
        node.cases.push(cur = this.startNode());
        cur.consequent = [];
        this.next();
        if (isCase) {
          cur.test = this.parseExpression();
        } else {
          if (sawDefault) { this.raiseRecoverable(this.lastTokStart, "Multiple default clauses"); }
          sawDefault = true;
          cur.test = null;
        }
        this.expect(types$1.colon);
      } else {
        if (!cur) { this.unexpected(); }
        cur.consequent.push(this.parseStatement(null));
      }
    }
    this.exitScope();
    if (cur) { this.finishNode(cur, "SwitchCase"); }
    this.next(); // Closing brace
    this.labels.pop();
    return this.finishNode(node, "SwitchStatement")
  };

  pp$8.parseThrowStatement = function(node) {
    this.next();
    if (lineBreak.test(this.input.slice(this.lastTokEnd, this.start)))
      { this.raise(this.lastTokEnd, "Illegal newline after throw"); }
    node.argument = this.parseExpression();
    this.semicolon();
    return this.finishNode(node, "ThrowStatement")
  };

  // Reused empty array added for node fields that are always empty.

  var empty$1 = [];

  pp$8.parseCatchClauseParam = function() {
    var param = this.parseBindingAtom();
    var simple = param.type === "Identifier";
    this.enterScope(simple ? SCOPE_SIMPLE_CATCH : 0);
    this.checkLValPattern(param, simple ? BIND_SIMPLE_CATCH : BIND_LEXICAL);
    this.expect(types$1.parenR);

    return param
  };

  pp$8.parseTryStatement = function(node) {
    this.next();
    node.block = this.parseBlock();
    node.handler = null;
    if (this.type === types$1._catch) {
      var clause = this.startNode();
      this.next();
      if (this.eat(types$1.parenL)) {
        clause.param = this.parseCatchClauseParam();
      } else {
        if (this.options.ecmaVersion < 10) { this.unexpected(); }
        clause.param = null;
        this.enterScope(0);
      }
      clause.body = this.parseBlock(false);
      this.exitScope();
      node.handler = this.finishNode(clause, "CatchClause");
    }
    node.finalizer = this.eat(types$1._finally) ? this.parseBlock() : null;
    if (!node.handler && !node.finalizer)
      { this.raise(node.start, "Missing catch or finally clause"); }
    return this.finishNode(node, "TryStatement")
  };

  pp$8.parseVarStatement = function(node, kind, allowMissingInitializer) {
    this.next();
    this.parseVar(node, false, kind, allowMissingInitializer);
    this.semicolon();
    return this.finishNode(node, "VariableDeclaration")
  };

  pp$8.parseWhileStatement = function(node) {
    this.next();
    node.test = this.parseParenExpression();
    this.labels.push(loopLabel);
    node.body = this.parseStatement("while");
    this.labels.pop();
    return this.finishNode(node, "WhileStatement")
  };

  pp$8.parseWithStatement = function(node) {
    if (this.strict) { this.raise(this.start, "'with' in strict mode"); }
    this.next();
    node.object = this.parseParenExpression();
    node.body = this.parseStatement("with");
    return this.finishNode(node, "WithStatement")
  };

  pp$8.parseEmptyStatement = function(node) {
    this.next();
    return this.finishNode(node, "EmptyStatement")
  };

  pp$8.parseLabeledStatement = function(node, maybeName, expr, context) {
    for (var i$1 = 0, list = this.labels; i$1 < list.length; i$1 += 1)
      {
      var label = list[i$1];

      if (label.name === maybeName)
        { this.raise(expr.start, "Label '" + maybeName + "' is already declared");
    } }
    var kind = this.type.isLoop ? "loop" : this.type === types$1._switch ? "switch" : null;
    for (var i = this.labels.length - 1; i >= 0; i--) {
      var label$1 = this.labels[i];
      if (label$1.statementStart === node.start) {
        // Update information about previous labels on this node
        label$1.statementStart = this.start;
        label$1.kind = kind;
      } else { break }
    }
    this.labels.push({name: maybeName, kind: kind, statementStart: this.start});
    node.body = this.parseStatement(context ? context.indexOf("label") === -1 ? context + "label" : context : "label");
    this.labels.pop();
    node.label = expr;
    return this.finishNode(node, "LabeledStatement")
  };

  pp$8.parseExpressionStatement = function(node, expr) {
    node.expression = expr;
    this.semicolon();
    return this.finishNode(node, "ExpressionStatement")
  };

  // Parse a semicolon-enclosed block of statements, handling `"use
  // strict"` declarations when `allowStrict` is true (used for
  // function bodies).

  pp$8.parseBlock = function(createNewLexicalScope, node, exitStrict) {
    if ( createNewLexicalScope === void 0 ) createNewLexicalScope = true;
    if ( node === void 0 ) node = this.startNode();

    node.body = [];
    this.expect(types$1.braceL);
    if (createNewLexicalScope) { this.enterScope(0); }
    while (this.type !== types$1.braceR) {
      var stmt = this.parseStatement(null);
      node.body.push(stmt);
    }
    if (exitStrict) { this.strict = false; }
    this.next();
    if (createNewLexicalScope) { this.exitScope(); }
    return this.finishNode(node, "BlockStatement")
  };

  // Parse a regular `for` loop. The disambiguation code in
  // `parseStatement` will already have parsed the init statement or
  // expression.

  pp$8.parseFor = function(node, init) {
    node.init = init;
    this.expect(types$1.semi);
    node.test = this.type === types$1.semi ? null : this.parseExpression();
    this.expect(types$1.semi);
    node.update = this.type === types$1.parenR ? null : this.parseExpression();
    this.expect(types$1.parenR);
    node.body = this.parseStatement("for");
    this.exitScope();
    this.labels.pop();
    return this.finishNode(node, "ForStatement")
  };

  // Parse a `for`/`in` and `for`/`of` loop, which are almost
  // same from parser's perspective.

  pp$8.parseForIn = function(node, init) {
    var isForIn = this.type === types$1._in;
    this.next();

    if (
      init.type === "VariableDeclaration" &&
      init.declarations[0].init != null &&
      (
        !isForIn ||
        this.options.ecmaVersion < 8 ||
        this.strict ||
        init.kind !== "var" ||
        init.declarations[0].id.type !== "Identifier"
      )
    ) {
      this.raise(
        init.start,
        ((isForIn ? "for-in" : "for-of") + " loop variable declaration may not have an initializer")
      );
    }
    node.left = init;
    node.right = isForIn ? this.parseExpression() : this.parseMaybeAssign();
    this.expect(types$1.parenR);
    node.body = this.parseStatement("for");
    this.exitScope();
    this.labels.pop();
    return this.finishNode(node, isForIn ? "ForInStatement" : "ForOfStatement")
  };

  // Parse a list of variable declarations.

  pp$8.parseVar = function(node, isFor, kind, allowMissingInitializer) {
    node.declarations = [];
    node.kind = kind;
    for (;;) {
      var decl = this.startNode();
      this.parseVarId(decl, kind);
      if (this.eat(types$1.eq)) {
        decl.init = this.parseMaybeAssign(isFor);
      } else if (!allowMissingInitializer && kind === "const" && !(this.type === types$1._in || (this.options.ecmaVersion >= 6 && this.isContextual("of")))) {
        this.unexpected();
      } else if (!allowMissingInitializer && (kind === "using" || kind === "await using") && this.options.ecmaVersion >= 17 && this.type !== types$1._in && !this.isContextual("of")) {
        this.raise(this.lastTokEnd, ("Missing initializer in " + kind + " declaration"));
      } else if (!allowMissingInitializer && decl.id.type !== "Identifier" && !(isFor && (this.type === types$1._in || this.isContextual("of")))) {
        this.raise(this.lastTokEnd, "Complex binding patterns require an initialization value");
      } else {
        decl.init = null;
      }
      node.declarations.push(this.finishNode(decl, "VariableDeclarator"));
      if (!this.eat(types$1.comma)) { break }
    }
    return node
  };

  pp$8.parseVarId = function(decl, kind) {
    decl.id = kind === "using" || kind === "await using"
      ? this.parseIdent()
      : this.parseBindingAtom();

    this.checkLValPattern(decl.id, kind === "var" ? BIND_VAR : BIND_LEXICAL, false);
  };

  var FUNC_STATEMENT = 1, FUNC_HANGING_STATEMENT = 2, FUNC_NULLABLE_ID = 4;

  // Parse a function declaration or literal (depending on the
  // `statement & FUNC_STATEMENT`).

  // Remove `allowExpressionBody` for 7.0.0, as it is only called with false
  pp$8.parseFunction = function(node, statement, allowExpressionBody, isAsync, forInit) {
    this.initFunction(node);
    if (this.options.ecmaVersion >= 9 || this.options.ecmaVersion >= 6 && !isAsync) {
      if (this.type === types$1.star && (statement & FUNC_HANGING_STATEMENT))
        { this.unexpected(); }
      node.generator = this.eat(types$1.star);
    }
    if (this.options.ecmaVersion >= 8)
      { node.async = !!isAsync; }

    if (statement & FUNC_STATEMENT) {
      node.id = (statement & FUNC_NULLABLE_ID) && this.type !== types$1.name ? null : this.parseIdent();
      if (node.id && !(statement & FUNC_HANGING_STATEMENT))
        // If it is a regular function declaration in sloppy mode, then it is
        // subject to Annex B semantics (BIND_FUNCTION). Otherwise, the binding
        // mode depends on properties of the current scope (see
        // treatFunctionsAsVar).
        { this.checkLValSimple(node.id, (this.strict || node.generator || node.async) ? this.treatFunctionsAsVar ? BIND_VAR : BIND_LEXICAL : BIND_FUNCTION); }
    }

    var oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;
    this.yieldPos = 0;
    this.awaitPos = 0;
    this.awaitIdentPos = 0;
    this.enterScope(functionFlags(node.async, node.generator));

    if (!(statement & FUNC_STATEMENT))
      { node.id = this.type === types$1.name ? this.parseIdent() : null; }

    this.parseFunctionParams(node);
    this.parseFunctionBody(node, allowExpressionBody, false, forInit);

    this.yieldPos = oldYieldPos;
    this.awaitPos = oldAwaitPos;
    this.awaitIdentPos = oldAwaitIdentPos;
    return this.finishNode(node, (statement & FUNC_STATEMENT) ? "FunctionDeclaration" : "FunctionExpression")
  };

  pp$8.parseFunctionParams = function(node) {
    this.expect(types$1.parenL);
    node.params = this.parseBindingList(types$1.parenR, false, this.options.ecmaVersion >= 8);
    this.checkYieldAwaitInDefaultParams();
  };

  // Parse a class declaration or literal (depending on the
  // `isStatement` parameter).

  pp$8.parseClass = function(node, isStatement) {
    this.next();

    // ecma-262 14.6 Class Definitions
    // A class definition is always strict mode code.
    var oldStrict = this.strict;
    this.strict = true;

    this.parseClassId(node, isStatement);
    this.parseClassSuper(node);
    var privateNameMap = this.enterClassBody();
    var classBody = this.startNode();
    var hadConstructor = false;
    classBody.body = [];
    this.expect(types$1.braceL);
    while (this.type !== types$1.braceR) {
      var element = this.parseClassElement(node.superClass !== null);
      if (element) {
        classBody.body.push(element);
        if (element.type === "MethodDefinition" && element.kind === "constructor") {
          if (hadConstructor) { this.raiseRecoverable(element.start, "Duplicate constructor in the same class"); }
          hadConstructor = true;
        } else if (element.key && element.key.type === "PrivateIdentifier" && isPrivateNameConflicted(privateNameMap, element)) {
          this.raiseRecoverable(element.key.start, ("Identifier '#" + (element.key.name) + "' has already been declared"));
        }
      }
    }
    this.strict = oldStrict;
    this.next();
    node.body = this.finishNode(classBody, "ClassBody");
    this.exitClassBody();
    return this.finishNode(node, isStatement ? "ClassDeclaration" : "ClassExpression")
  };

  pp$8.parseClassElement = function(constructorAllowsSuper) {
    if (this.eat(types$1.semi)) { return null }

    var ecmaVersion = this.options.ecmaVersion;
    var node = this.startNode();
    var keyName = "";
    var isGenerator = false;
    var isAsync = false;
    var kind = "method";
    var isStatic = false;

    if (this.eatContextual("static")) {
      // Parse static init block
      if (ecmaVersion >= 13 && this.eat(types$1.braceL)) {
        this.parseClassStaticBlock(node);
        return node
      }
      if (this.isClassElementNameStart() || this.type === types$1.star) {
        isStatic = true;
      } else {
        keyName = "static";
      }
    }
    node.static = isStatic;
    if (!keyName && ecmaVersion >= 8 && this.eatContextual("async")) {
      if ((this.isClassElementNameStart() || this.type === types$1.star) && !this.canInsertSemicolon()) {
        isAsync = true;
      } else {
        keyName = "async";
      }
    }
    if (!keyName && (ecmaVersion >= 9 || !isAsync) && this.eat(types$1.star)) {
      isGenerator = true;
    }
    if (!keyName && !isAsync && !isGenerator) {
      var lastValue = this.value;
      if (this.eatContextual("get") || this.eatContextual("set")) {
        if (this.isClassElementNameStart()) {
          kind = lastValue;
        } else {
          keyName = lastValue;
        }
      }
    }

    // Parse element name
    if (keyName) {
      // 'async', 'get', 'set', or 'static' were not a keyword contextually.
      // The last token is any of those. Make it the element name.
      node.computed = false;
      node.key = this.startNodeAt(this.lastTokStart, this.lastTokStartLoc);
      node.key.name = keyName;
      this.finishNode(node.key, "Identifier");
    } else {
      this.parseClassElementName(node);
    }

    // Parse element value
    if (ecmaVersion < 13 || this.type === types$1.parenL || kind !== "method" || isGenerator || isAsync) {
      var isConstructor = !node.static && checkKeyName(node, "constructor");
      var allowsDirectSuper = isConstructor && constructorAllowsSuper;
      // Couldn't move this check into the 'parseClassMethod' method for backward compatibility.
      if (isConstructor && kind !== "method") { this.raise(node.key.start, "Constructor can't have get/set modifier"); }
      node.kind = isConstructor ? "constructor" : kind;
      this.parseClassMethod(node, isGenerator, isAsync, allowsDirectSuper);
    } else {
      this.parseClassField(node);
    }

    return node
  };

  pp$8.isClassElementNameStart = function() {
    return (
      this.type === types$1.name ||
      this.type === types$1.privateId ||
      this.type === types$1.num ||
      this.type === types$1.string ||
      this.type === types$1.bracketL ||
      this.type.keyword
    )
  };

  pp$8.parseClassElementName = function(element) {
    if (this.type === types$1.privateId) {
      if (this.value === "constructor") {
        this.raise(this.start, "Classes can't have an element named '#constructor'");
      }
      element.computed = false;
      element.key = this.parsePrivateIdent();
    } else {
      this.parsePropertyName(element);
    }
  };

  pp$8.parseClassMethod = function(method, isGenerator, isAsync, allowsDirectSuper) {
    // Check key and flags
    var key = method.key;
    if (method.kind === "constructor") {
      if (isGenerator) { this.raise(key.start, "Constructor can't be a generator"); }
      if (isAsync) { this.raise(key.start, "Constructor can't be an async method"); }
    } else if (method.static && checkKeyName(method, "prototype")) {
      this.raise(key.start, "Classes may not have a static property named prototype");
    }

    // Parse value
    var value = method.value = this.parseMethod(isGenerator, isAsync, allowsDirectSuper);

    // Check value
    if (method.kind === "get" && value.params.length !== 0)
      { this.raiseRecoverable(value.start, "getter should have no params"); }
    if (method.kind === "set" && value.params.length !== 1)
      { this.raiseRecoverable(value.start, "setter should have exactly one param"); }
    if (method.kind === "set" && value.params[0].type === "RestElement")
      { this.raiseRecoverable(value.params[0].start, "Setter cannot use rest params"); }

    return this.finishNode(method, "MethodDefinition")
  };

  pp$8.parseClassField = function(field) {
    if (checkKeyName(field, "constructor")) {
      this.raise(field.key.start, "Classes can't have a field named 'constructor'");
    } else if (field.static && checkKeyName(field, "prototype")) {
      this.raise(field.key.start, "Classes can't have a static field named 'prototype'");
    }

    if (this.eat(types$1.eq)) {
      // To raise SyntaxError if 'arguments' exists in the initializer.
      this.enterScope(SCOPE_CLASS_FIELD_INIT | SCOPE_SUPER);
      field.value = this.parseMaybeAssign();
      this.exitScope();
    } else {
      field.value = null;
    }
    this.semicolon();

    return this.finishNode(field, "PropertyDefinition")
  };

  pp$8.parseClassStaticBlock = function(node) {
    node.body = [];

    var oldLabels = this.labels;
    this.labels = [];
    this.enterScope(SCOPE_CLASS_STATIC_BLOCK | SCOPE_SUPER);
    while (this.type !== types$1.braceR) {
      var stmt = this.parseStatement(null);
      node.body.push(stmt);
    }
    this.next();
    this.exitScope();
    this.labels = oldLabels;

    return this.finishNode(node, "StaticBlock")
  };

  pp$8.parseClassId = function(node, isStatement) {
    if (this.type === types$1.name) {
      node.id = this.parseIdent();
      if (isStatement)
        { this.checkLValSimple(node.id, BIND_LEXICAL, false); }
    } else {
      if (isStatement === true)
        { this.unexpected(); }
      node.id = null;
    }
  };

  pp$8.parseClassSuper = function(node) {
    node.superClass = this.eat(types$1._extends) ? this.parseExprSubscripts(null, false) : null;
  };

  pp$8.enterClassBody = function() {
    var element = {declared: Object.create(null), used: []};
    this.privateNameStack.push(element);
    return element.declared
  };

  pp$8.exitClassBody = function() {
    var ref = this.privateNameStack.pop();
    var declared = ref.declared;
    var used = ref.used;
    if (!this.options.checkPrivateFields) { return }
    var len = this.privateNameStack.length;
    var parent = len === 0 ? null : this.privateNameStack[len - 1];
    for (var i = 0; i < used.length; ++i) {
      var id = used[i];
      if (!hasOwn(declared, id.name)) {
        if (parent) {
          parent.used.push(id);
        } else {
          this.raiseRecoverable(id.start, ("Private field '#" + (id.name) + "' must be declared in an enclosing class"));
        }
      }
    }
  };

  function isPrivateNameConflicted(privateNameMap, element) {
    var name = element.key.name;
    var curr = privateNameMap[name];

    var next = "true";
    if (element.type === "MethodDefinition" && (element.kind === "get" || element.kind === "set")) {
      next = (element.static ? "s" : "i") + element.kind;
    }

    // `class { get #a(){}; static set #a(_){} }` is also conflict.
    if (
      curr === "iget" && next === "iset" ||
      curr === "iset" && next === "iget" ||
      curr === "sget" && next === "sset" ||
      curr === "sset" && next === "sget"
    ) {
      privateNameMap[name] = "true";
      return false
    } else if (!curr) {
      privateNameMap[name] = next;
      return false
    } else {
      return true
    }
  }

  function checkKeyName(node, name) {
    var computed = node.computed;
    var key = node.key;
    return !computed && (
      key.type === "Identifier" && key.name === name ||
      key.type === "Literal" && key.value === name
    )
  }

  // Parses module export declaration.

  pp$8.parseExportAllDeclaration = function(node, exports) {
    if (this.options.ecmaVersion >= 11) {
      if (this.eatContextual("as")) {
        node.exported = this.parseModuleExportName();
        this.checkExport(exports, node.exported, this.lastTokStart);
      } else {
        node.exported = null;
      }
    }
    this.expectContextual("from");
    if (this.type !== types$1.string) { this.unexpected(); }
    node.source = this.parseExprAtom();
    if (this.options.ecmaVersion >= 16)
      { node.attributes = this.parseWithClause(); }
    this.semicolon();
    return this.finishNode(node, "ExportAllDeclaration")
  };

  pp$8.parseExport = function(node, exports) {
    this.next();
    // export * from '...'
    if (this.eat(types$1.star)) {
      return this.parseExportAllDeclaration(node, exports)
    }
    if (this.eat(types$1._default)) { // export default ...
      this.checkExport(exports, "default", this.lastTokStart);
      node.declaration = this.parseExportDefaultDeclaration();
      return this.finishNode(node, "ExportDefaultDeclaration")
    }
    // export var|const|let|function|class ...
    if (this.shouldParseExportStatement()) {
      node.declaration = this.parseExportDeclaration(node);
      if (node.declaration.type === "VariableDeclaration")
        { this.checkVariableExport(exports, node.declaration.declarations); }
      else
        { this.checkExport(exports, node.declaration.id, node.declaration.id.start); }
      node.specifiers = [];
      node.source = null;
      if (this.options.ecmaVersion >= 16)
        { node.attributes = []; }
    } else { // export { x, y as z } [from '...']
      node.declaration = null;
      node.specifiers = this.parseExportSpecifiers(exports);
      if (this.eatContextual("from")) {
        if (this.type !== types$1.string) { this.unexpected(); }
        node.source = this.parseExprAtom();
        if (this.options.ecmaVersion >= 16)
          { node.attributes = this.parseWithClause(); }
      } else {
        for (var i = 0, list = node.specifiers; i < list.length; i += 1) {
          // check for keywords used as local names
          var spec = list[i];

          this.checkUnreserved(spec.local);
          // check if export is defined
          this.checkLocalExport(spec.local);

          if (spec.local.type === "Literal") {
            this.raise(spec.local.start, "A string literal cannot be used as an exported binding without `from`.");
          }
        }

        node.source = null;
        if (this.options.ecmaVersion >= 16)
          { node.attributes = []; }
      }
      this.semicolon();
    }
    return this.finishNode(node, "ExportNamedDeclaration")
  };

  pp$8.parseExportDeclaration = function(node) {
    return this.parseStatement(null)
  };

  pp$8.parseExportDefaultDeclaration = function() {
    var isAsync;
    if (this.type === types$1._function || (isAsync = this.isAsyncFunction())) {
      var fNode = this.startNode();
      this.next();
      if (isAsync) { this.next(); }
      return this.parseFunction(fNode, FUNC_STATEMENT | FUNC_NULLABLE_ID, false, isAsync)
    } else if (this.type === types$1._class) {
      var cNode = this.startNode();
      return this.parseClass(cNode, "nullableID")
    } else {
      var declaration = this.parseMaybeAssign();
      this.semicolon();
      return declaration
    }
  };

  pp$8.checkExport = function(exports, name, pos) {
    if (!exports) { return }
    if (typeof name !== "string")
      { name = name.type === "Identifier" ? name.name : name.value; }
    if (hasOwn(exports, name))
      { this.raiseRecoverable(pos, "Duplicate export '" + name + "'"); }
    exports[name] = true;
  };

  pp$8.checkPatternExport = function(exports, pat) {
    var type = pat.type;
    if (type === "Identifier")
      { this.checkExport(exports, pat, pat.start); }
    else if (type === "ObjectPattern")
      { for (var i = 0, list = pat.properties; i < list.length; i += 1)
        {
          var prop = list[i];

          this.checkPatternExport(exports, prop);
        } }
    else if (type === "ArrayPattern")
      { for (var i$1 = 0, list$1 = pat.elements; i$1 < list$1.length; i$1 += 1) {
        var elt = list$1[i$1];

          if (elt) { this.checkPatternExport(exports, elt); }
      } }
    else if (type === "Property")
      { this.checkPatternExport(exports, pat.value); }
    else if (type === "AssignmentPattern")
      { this.checkPatternExport(exports, pat.left); }
    else if (type === "RestElement")
      { this.checkPatternExport(exports, pat.argument); }
  };

  pp$8.checkVariableExport = function(exports, decls) {
    if (!exports) { return }
    for (var i = 0, list = decls; i < list.length; i += 1)
      {
      var decl = list[i];

      this.checkPatternExport(exports, decl.id);
    }
  };

  pp$8.shouldParseExportStatement = function() {
    return this.type.keyword === "var" ||
      this.type.keyword === "const" ||
      this.type.keyword === "class" ||
      this.type.keyword === "function" ||
      this.isLet() ||
      this.isAsyncFunction()
  };

  // Parses a comma-separated list of module exports.

  pp$8.parseExportSpecifier = function(exports) {
    var node = this.startNode();
    node.local = this.parseModuleExportName();

    node.exported = this.eatContextual("as") ? this.parseModuleExportName() : node.local;
    this.checkExport(
      exports,
      node.exported,
      node.exported.start
    );

    return this.finishNode(node, "ExportSpecifier")
  };

  pp$8.parseExportSpecifiers = function(exports) {
    var nodes = [], first = true;
    // export { x, y as z } [from '...']
    this.expect(types$1.braceL);
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      nodes.push(this.parseExportSpecifier(exports));
    }
    return nodes
  };

  // Parses import declaration.

  pp$8.parseImport = function(node) {
    this.next();

    // import '...'
    if (this.type === types$1.string) {
      node.specifiers = empty$1;
      node.source = this.parseExprAtom();
    } else {
      node.specifiers = this.parseImportSpecifiers();
      this.expectContextual("from");
      node.source = this.type === types$1.string ? this.parseExprAtom() : this.unexpected();
    }
    if (this.options.ecmaVersion >= 16)
      { node.attributes = this.parseWithClause(); }
    this.semicolon();
    return this.finishNode(node, "ImportDeclaration")
  };

  // Parses a comma-separated list of module imports.

  pp$8.parseImportSpecifier = function() {
    var node = this.startNode();
    node.imported = this.parseModuleExportName();

    if (this.eatContextual("as")) {
      node.local = this.parseIdent();
    } else {
      this.checkUnreserved(node.imported);
      node.local = node.imported;
    }
    this.checkLValSimple(node.local, BIND_LEXICAL);

    return this.finishNode(node, "ImportSpecifier")
  };

  pp$8.parseImportDefaultSpecifier = function() {
    // import defaultObj, { x, y as z } from '...'
    var node = this.startNode();
    node.local = this.parseIdent();
    this.checkLValSimple(node.local, BIND_LEXICAL);
    return this.finishNode(node, "ImportDefaultSpecifier")
  };

  pp$8.parseImportNamespaceSpecifier = function() {
    var node = this.startNode();
    this.next();
    this.expectContextual("as");
    node.local = this.parseIdent();
    this.checkLValSimple(node.local, BIND_LEXICAL);
    return this.finishNode(node, "ImportNamespaceSpecifier")
  };

  pp$8.parseImportSpecifiers = function() {
    var nodes = [], first = true;
    if (this.type === types$1.name) {
      nodes.push(this.parseImportDefaultSpecifier());
      if (!this.eat(types$1.comma)) { return nodes }
    }
    if (this.type === types$1.star) {
      nodes.push(this.parseImportNamespaceSpecifier());
      return nodes
    }
    this.expect(types$1.braceL);
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      nodes.push(this.parseImportSpecifier());
    }
    return nodes
  };

  pp$8.parseWithClause = function() {
    var nodes = [];
    if (!this.eat(types$1._with)) {
      return nodes
    }
    this.expect(types$1.braceL);
    var attributeKeys = {};
    var first = true;
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      var attr = this.parseImportAttribute();
      var keyName = attr.key.type === "Identifier" ? attr.key.name : attr.key.value;
      if (hasOwn(attributeKeys, keyName))
        { this.raiseRecoverable(attr.key.start, "Duplicate attribute key '" + keyName + "'"); }
      attributeKeys[keyName] = true;
      nodes.push(attr);
    }
    return nodes
  };

  pp$8.parseImportAttribute = function() {
    var node = this.startNode();
    node.key = this.type === types$1.string ? this.parseExprAtom() : this.parseIdent(this.options.allowReserved !== "never");
    this.expect(types$1.colon);
    if (this.type !== types$1.string) {
      this.unexpected();
    }
    node.value = this.parseExprAtom();
    return this.finishNode(node, "ImportAttribute")
  };

  pp$8.parseModuleExportName = function() {
    if (this.options.ecmaVersion >= 13 && this.type === types$1.string) {
      var stringLiteral = this.parseLiteral(this.value);
      if (loneSurrogate.test(stringLiteral.value)) {
        this.raise(stringLiteral.start, "An export name cannot include a lone surrogate.");
      }
      return stringLiteral
    }
    return this.parseIdent(true)
  };

  // Set `ExpressionStatement#directive` property for directive prologues.
  pp$8.adaptDirectivePrologue = function(statements) {
    for (var i = 0; i < statements.length && this.isDirectiveCandidate(statements[i]); ++i) {
      statements[i].directive = statements[i].expression.raw.slice(1, -1);
    }
  };
  pp$8.isDirectiveCandidate = function(statement) {
    return (
      this.options.ecmaVersion >= 5 &&
      statement.type === "ExpressionStatement" &&
      statement.expression.type === "Literal" &&
      typeof statement.expression.value === "string" &&
      // Reject parenthesized strings.
      (this.input[statement.start] === "\"" || this.input[statement.start] === "'")
    )
  };

  var pp$7 = Parser.prototype;

  // Convert existing expression atom to assignable pattern
  // if possible.

  pp$7.toAssignable = function(node, isBinding, refDestructuringErrors) {
    if (this.options.ecmaVersion >= 6 && node) {
      switch (node.type) {
      case "Identifier":
        if (this.inAsync && node.name === "await")
          { this.raise(node.start, "Cannot use 'await' as identifier inside an async function"); }
        break

      case "ObjectPattern":
      case "ArrayPattern":
      case "AssignmentPattern":
      case "RestElement":
        break

      case "ObjectExpression":
        node.type = "ObjectPattern";
        if (refDestructuringErrors) { this.checkPatternErrors(refDestructuringErrors, true); }
        for (var i = 0, list = node.properties; i < list.length; i += 1) {
          var prop = list[i];

        this.toAssignable(prop, isBinding);
          // Early error:
          //   AssignmentRestProperty[Yield, Await] :
          //     `...` DestructuringAssignmentTarget[Yield, Await]
          //
          //   It is a Syntax Error if |DestructuringAssignmentTarget| is an |ArrayLiteral| or an |ObjectLiteral|.
          if (
            prop.type === "RestElement" &&
            (prop.argument.type === "ArrayPattern" || prop.argument.type === "ObjectPattern")
          ) {
            this.raise(prop.argument.start, "Unexpected token");
          }
        }
        break

      case "Property":
        // AssignmentProperty has type === "Property"
        if (node.kind !== "init") { this.raise(node.key.start, "Object pattern can't contain getter or setter"); }
        this.toAssignable(node.value, isBinding);
        break

      case "ArrayExpression":
        node.type = "ArrayPattern";
        if (refDestructuringErrors) { this.checkPatternErrors(refDestructuringErrors, true); }
        this.toAssignableList(node.elements, isBinding);
        break

      case "SpreadElement":
        node.type = "RestElement";
        this.toAssignable(node.argument, isBinding);
        if (node.argument.type === "AssignmentPattern")
          { this.raise(node.argument.start, "Rest elements cannot have a default value"); }
        break

      case "AssignmentExpression":
        if (node.operator !== "=") { this.raise(node.left.end, "Only '=' operator can be used for specifying default value."); }
        node.type = "AssignmentPattern";
        delete node.operator;
        this.toAssignable(node.left, isBinding);
        break

      case "ParenthesizedExpression":
        this.toAssignable(node.expression, isBinding, refDestructuringErrors);
        break

      case "ChainExpression":
        this.raiseRecoverable(node.start, "Optional chaining cannot appear in left-hand side");
        break

      case "MemberExpression":
        if (!isBinding) { break }

      default:
        this.raise(node.start, "Assigning to rvalue");
      }
    } else if (refDestructuringErrors) { this.checkPatternErrors(refDestructuringErrors, true); }
    return node
  };

  // Convert list of expression atoms to binding list.

  pp$7.toAssignableList = function(exprList, isBinding) {
    var end = exprList.length;
    for (var i = 0; i < end; i++) {
      var elt = exprList[i];
      if (elt) { this.toAssignable(elt, isBinding); }
    }
    if (end) {
      var last = exprList[end - 1];
      if (this.options.ecmaVersion === 6 && isBinding && last && last.type === "RestElement" && last.argument.type !== "Identifier")
        { this.unexpected(last.argument.start); }
    }
    return exprList
  };

  // Parses spread element.

  pp$7.parseSpread = function(refDestructuringErrors) {
    var node = this.startNode();
    this.next();
    node.argument = this.parseMaybeAssign(false, refDestructuringErrors);
    return this.finishNode(node, "SpreadElement")
  };

  pp$7.parseRestBinding = function() {
    var node = this.startNode();
    this.next();

    // RestElement inside of a function parameter must be an identifier
    if (this.options.ecmaVersion === 6 && this.type !== types$1.name)
      { this.unexpected(); }

    node.argument = this.parseBindingAtom();

    return this.finishNode(node, "RestElement")
  };

  // Parses lvalue (assignable) atom.

  pp$7.parseBindingAtom = function() {
    if (this.options.ecmaVersion >= 6) {
      switch (this.type) {
      case types$1.bracketL:
        var node = this.startNode();
        this.next();
        node.elements = this.parseBindingList(types$1.bracketR, true, true);
        return this.finishNode(node, "ArrayPattern")

      case types$1.braceL:
        return this.parseObj(true)
      }
    }
    return this.parseIdent()
  };

  pp$7.parseBindingList = function(close, allowEmpty, allowTrailingComma, allowModifiers) {
    var elts = [], first = true;
    while (!this.eat(close)) {
      if (first) { first = false; }
      else { this.expect(types$1.comma); }
      if (allowEmpty && this.type === types$1.comma) {
        elts.push(null);
      } else if (allowTrailingComma && this.afterTrailingComma(close)) {
        break
      } else if (this.type === types$1.ellipsis) {
        var rest = this.parseRestBinding();
        this.parseBindingListItem(rest);
        elts.push(rest);
        if (this.type === types$1.comma) { this.raiseRecoverable(this.start, "Comma is not permitted after the rest element"); }
        this.expect(close);
        break
      } else {
        elts.push(this.parseAssignableListItem(allowModifiers));
      }
    }
    return elts
  };

  pp$7.parseAssignableListItem = function(allowModifiers) {
    var elem = this.parseMaybeDefault(this.start, this.startLoc);
    this.parseBindingListItem(elem);
    return elem
  };

  pp$7.parseBindingListItem = function(param) {
    return param
  };

  // Parses assignment pattern around given atom if possible.

  pp$7.parseMaybeDefault = function(startPos, startLoc, left) {
    left = left || this.parseBindingAtom();
    if (this.options.ecmaVersion < 6 || !this.eat(types$1.eq)) { return left }
    var node = this.startNodeAt(startPos, startLoc);
    node.left = left;
    node.right = this.parseMaybeAssign();
    return this.finishNode(node, "AssignmentPattern")
  };

  // The following three functions all verify that a node is an lvalue —
  // something that can be bound, or assigned to. In order to do so, they perform
  // a variety of checks:
  //
  // - Check that none of the bound/assigned-to identifiers are reserved words.
  // - Record name declarations for bindings in the appropriate scope.
  // - Check duplicate argument names, if checkClashes is set.
  //
  // If a complex binding pattern is encountered (e.g., object and array
  // destructuring), the entire pattern is recursively checked.
  //
  // There are three versions of checkLVal*() appropriate for different
  // circumstances:
  //
  // - checkLValSimple() shall be used if the syntactic construct supports
  //   nothing other than identifiers and member expressions. Parenthesized
  //   expressions are also correctly handled. This is generally appropriate for
  //   constructs for which the spec says
  //
  //   > It is a Syntax Error if AssignmentTargetType of [the production] is not
  //   > simple.
  //
  //   It is also appropriate for checking if an identifier is valid and not
  //   defined elsewhere, like import declarations or function/class identifiers.
  //
  //   Examples where this is used include:
  //     a += …;
  //     import a from '…';
  //   where a is the node to be checked.
  //
  // - checkLValPattern() shall be used if the syntactic construct supports
  //   anything checkLValSimple() supports, as well as object and array
  //   destructuring patterns. This is generally appropriate for constructs for
  //   which the spec says
  //
  //   > It is a Syntax Error if [the production] is neither an ObjectLiteral nor
  //   > an ArrayLiteral and AssignmentTargetType of [the production] is not
  //   > simple.
  //
  //   Examples where this is used include:
  //     (a = …);
  //     const a = …;
  //     try { … } catch (a) { … }
  //   where a is the node to be checked.
  //
  // - checkLValInnerPattern() shall be used if the syntactic construct supports
  //   anything checkLValPattern() supports, as well as default assignment
  //   patterns, rest elements, and other constructs that may appear within an
  //   object or array destructuring pattern.
  //
  //   As a special case, function parameters also use checkLValInnerPattern(),
  //   as they also support defaults and rest constructs.
  //
  // These functions deliberately support both assignment and binding constructs,
  // as the logic for both is exceedingly similar. If the node is the target of
  // an assignment, then bindingType should be set to BIND_NONE. Otherwise, it
  // should be set to the appropriate BIND_* constant, like BIND_VAR or
  // BIND_LEXICAL.
  //
  // If the function is called with a non-BIND_NONE bindingType, then
  // additionally a checkClashes object may be specified to allow checking for
  // duplicate argument names. checkClashes is ignored if the provided construct
  // is an assignment (i.e., bindingType is BIND_NONE).

  pp$7.checkLValSimple = function(expr, bindingType, checkClashes) {
    if ( bindingType === void 0 ) bindingType = BIND_NONE;

    var isBind = bindingType !== BIND_NONE;

    switch (expr.type) {
    case "Identifier":
      if (this.strict && this.reservedWordsStrictBind.test(expr.name))
        { this.raiseRecoverable(expr.start, (isBind ? "Binding " : "Assigning to ") + expr.name + " in strict mode"); }
      if (isBind) {
        if (bindingType === BIND_LEXICAL && expr.name === "let")
          { this.raiseRecoverable(expr.start, "let is disallowed as a lexically bound name"); }
        if (checkClashes) {
          if (hasOwn(checkClashes, expr.name))
            { this.raiseRecoverable(expr.start, "Argument name clash"); }
          checkClashes[expr.name] = true;
        }
        if (bindingType !== BIND_OUTSIDE) { this.declareName(expr.name, bindingType, expr.start); }
      }
      break

    case "ChainExpression":
      this.raiseRecoverable(expr.start, "Optional chaining cannot appear in left-hand side");
      break

    case "MemberExpression":
      if (isBind) { this.raiseRecoverable(expr.start, "Binding member expression"); }
      break

    case "ParenthesizedExpression":
      if (isBind) { this.raiseRecoverable(expr.start, "Binding parenthesized expression"); }
      return this.checkLValSimple(expr.expression, bindingType, checkClashes)

    default:
      this.raise(expr.start, (isBind ? "Binding" : "Assigning to") + " rvalue");
    }
  };

  pp$7.checkLValPattern = function(expr, bindingType, checkClashes) {
    if ( bindingType === void 0 ) bindingType = BIND_NONE;

    switch (expr.type) {
    case "ObjectPattern":
      for (var i = 0, list = expr.properties; i < list.length; i += 1) {
        var prop = list[i];

      this.checkLValInnerPattern(prop, bindingType, checkClashes);
      }
      break

    case "ArrayPattern":
      for (var i$1 = 0, list$1 = expr.elements; i$1 < list$1.length; i$1 += 1) {
        var elem = list$1[i$1];

      if (elem) { this.checkLValInnerPattern(elem, bindingType, checkClashes); }
      }
      break

    default:
      this.checkLValSimple(expr, bindingType, checkClashes);
    }
  };

  pp$7.checkLValInnerPattern = function(expr, bindingType, checkClashes) {
    if ( bindingType === void 0 ) bindingType = BIND_NONE;

    switch (expr.type) {
    case "Property":
      // AssignmentProperty has type === "Property"
      this.checkLValInnerPattern(expr.value, bindingType, checkClashes);
      break

    case "AssignmentPattern":
      this.checkLValPattern(expr.left, bindingType, checkClashes);
      break

    case "RestElement":
      this.checkLValPattern(expr.argument, bindingType, checkClashes);
      break

    default:
      this.checkLValPattern(expr, bindingType, checkClashes);
    }
  };

  // The algorithm used to determine whether a regexp can appear at a
  // given point in the program is loosely based on sweet.js' approach.
  // See https://github.com/mozilla/sweet.js/wiki/design


  var TokContext = function TokContext(token, isExpr, preserveSpace, override, generator) {
    this.token = token;
    this.isExpr = !!isExpr;
    this.preserveSpace = !!preserveSpace;
    this.override = override;
    this.generator = !!generator;
  };

  var types = {
    b_stat: new TokContext("{", false),
    b_expr: new TokContext("{", true),
    b_tmpl: new TokContext("${", false),
    p_stat: new TokContext("(", false),
    p_expr: new TokContext("(", true),
    q_tmpl: new TokContext("`", true, true, function (p) { return p.tryReadTemplateToken(); }),
    f_stat: new TokContext("function", false),
    f_expr: new TokContext("function", true),
    f_expr_gen: new TokContext("function", true, false, null, true),
    f_gen: new TokContext("function", false, false, null, true)
  };

  var pp$6 = Parser.prototype;

  pp$6.initialContext = function() {
    return [types.b_stat]
  };

  pp$6.curContext = function() {
    return this.context[this.context.length - 1]
  };

  pp$6.braceIsBlock = function(prevType) {
    var parent = this.curContext();
    if (parent === types.f_expr || parent === types.f_stat)
      { return true }
    if (prevType === types$1.colon && (parent === types.b_stat || parent === types.b_expr))
      { return !parent.isExpr }

    // The check for `tt.name && exprAllowed` detects whether we are
    // after a `yield` or `of` construct. See the `updateContext` for
    // `tt.name`.
    if (prevType === types$1._return || prevType === types$1.name && this.exprAllowed)
      { return lineBreak.test(this.input.slice(this.lastTokEnd, this.start)) }
    if (prevType === types$1._else || prevType === types$1.semi || prevType === types$1.eof || prevType === types$1.parenR || prevType === types$1.arrow)
      { return true }
    if (prevType === types$1.braceL)
      { return parent === types.b_stat }
    if (prevType === types$1._var || prevType === types$1._const || prevType === types$1.name)
      { return false }
    return !this.exprAllowed
  };

  pp$6.inGeneratorContext = function() {
    for (var i = this.context.length - 1; i >= 1; i--) {
      var context = this.context[i];
      if (context.token === "function")
        { return context.generator }
    }
    return false
  };

  pp$6.updateContext = function(prevType) {
    var update, type = this.type;
    if (type.keyword && prevType === types$1.dot)
      { this.exprAllowed = false; }
    else if (update = type.updateContext)
      { update.call(this, prevType); }
    else
      { this.exprAllowed = type.beforeExpr; }
  };

  // Used to handle edge cases when token context could not be inferred correctly during tokenization phase

  pp$6.overrideContext = function(tokenCtx) {
    if (this.curContext() !== tokenCtx) {
      this.context[this.context.length - 1] = tokenCtx;
    }
  };

  // Token-specific context update code

  types$1.parenR.updateContext = types$1.braceR.updateContext = function() {
    if (this.context.length === 1) {
      this.exprAllowed = true;
      return
    }
    var out = this.context.pop();
    if (out === types.b_stat && this.curContext().token === "function") {
      out = this.context.pop();
    }
    this.exprAllowed = !out.isExpr;
  };

  types$1.braceL.updateContext = function(prevType) {
    this.context.push(this.braceIsBlock(prevType) ? types.b_stat : types.b_expr);
    this.exprAllowed = true;
  };

  types$1.dollarBraceL.updateContext = function() {
    this.context.push(types.b_tmpl);
    this.exprAllowed = true;
  };

  types$1.parenL.updateContext = function(prevType) {
    var statementParens = prevType === types$1._if || prevType === types$1._for || prevType === types$1._with || prevType === types$1._while;
    this.context.push(statementParens ? types.p_stat : types.p_expr);
    this.exprAllowed = true;
  };

  types$1.incDec.updateContext = function() {
    // tokExprAllowed stays unchanged
  };

  types$1._function.updateContext = types$1._class.updateContext = function(prevType) {
    if (prevType.beforeExpr && prevType !== types$1._else &&
        !(prevType === types$1.semi && this.curContext() !== types.p_stat) &&
        !(prevType === types$1._return && lineBreak.test(this.input.slice(this.lastTokEnd, this.start))) &&
        !((prevType === types$1.colon || prevType === types$1.braceL) && this.curContext() === types.b_stat))
      { this.context.push(types.f_expr); }
    else
      { this.context.push(types.f_stat); }
    this.exprAllowed = false;
  };

  types$1.colon.updateContext = function() {
    if (this.curContext().token === "function") { this.context.pop(); }
    this.exprAllowed = true;
  };

  types$1.backQuote.updateContext = function() {
    if (this.curContext() === types.q_tmpl)
      { this.context.pop(); }
    else
      { this.context.push(types.q_tmpl); }
    this.exprAllowed = false;
  };

  types$1.star.updateContext = function(prevType) {
    if (prevType === types$1._function) {
      var index = this.context.length - 1;
      if (this.context[index] === types.f_expr)
        { this.context[index] = types.f_expr_gen; }
      else
        { this.context[index] = types.f_gen; }
    }
    this.exprAllowed = true;
  };

  types$1.name.updateContext = function(prevType) {
    var allowed = false;
    if (this.options.ecmaVersion >= 6 && prevType !== types$1.dot) {
      if (this.value === "of" && !this.exprAllowed ||
          this.value === "yield" && this.inGeneratorContext())
        { allowed = true; }
    }
    this.exprAllowed = allowed;
  };

  // A recursive descent parser operates by defining functions for all
  // syntactic elements, and recursively calling those, each function
  // advancing the input stream and returning an AST node. Precedence
  // of constructs (for example, the fact that `!x[1]` means `!(x[1])`
  // instead of `(!x)[1]` is handled by the fact that the parser
  // function that parses unary prefix operators is called first, and
  // in turn calls the function that parses `[]` subscripts — that
  // way, it'll receive the node for `x[1]` already parsed, and wraps
  // *that* in the unary operator node.
  //
  // Acorn uses an [operator precedence parser][opp] to handle binary
  // operator precedence, because it is much more compact than using
  // the technique outlined above, which uses different, nesting
  // functions to specify precedence, for all of the ten binary
  // precedence levels that JavaScript defines.
  //
  // [opp]: http://en.wikipedia.org/wiki/Operator-precedence_parser


  var pp$5 = Parser.prototype;

  // Check if property name clashes with already added.
  // Object/class getters and setters are not allowed to clash —
  // either with each other or with an init property — and in
  // strict mode, init properties are also not allowed to be repeated.

  pp$5.checkPropClash = function(prop, propHash, refDestructuringErrors) {
    if (this.options.ecmaVersion >= 9 && prop.type === "SpreadElement")
      { return }
    if (this.options.ecmaVersion >= 6 && (prop.computed || prop.method || prop.shorthand))
      { return }
    var key = prop.key;
    var name;
    switch (key.type) {
    case "Identifier": name = key.name; break
    case "Literal": name = String(key.value); break
    default: return
    }
    var kind = prop.kind;
    if (this.options.ecmaVersion >= 6) {
      if (name === "__proto__" && kind === "init") {
        if (propHash.proto) {
          if (refDestructuringErrors) {
            if (refDestructuringErrors.doubleProto < 0) {
              refDestructuringErrors.doubleProto = key.start;
            }
          } else {
            this.raiseRecoverable(key.start, "Redefinition of __proto__ property");
          }
        }
        propHash.proto = true;
      }
      return
    }
    name = "$" + name;
    var other = propHash[name];
    if (other) {
      var redefinition;
      if (kind === "init") {
        redefinition = this.strict && other.init || other.get || other.set;
      } else {
        redefinition = other.init || other[kind];
      }
      if (redefinition)
        { this.raiseRecoverable(key.start, "Redefinition of property"); }
    } else {
      other = propHash[name] = {
        init: false,
        get: false,
        set: false
      };
    }
    other[kind] = true;
  };

  // ### Expression parsing

  // These nest, from the most general expression type at the top to
  // 'atomic', nondivisible expression types at the bottom. Most of
  // the functions will simply let the function(s) below them parse,
  // and, *if* the syntactic construct they handle is present, wrap
  // the AST node that the inner parser gave them in another node.

  // Parse a full expression. The optional arguments are used to
  // forbid the `in` operator (in for loops initalization expressions)
  // and provide reference for storing '=' operator inside shorthand
  // property assignment in contexts where both object expression
  // and object pattern might appear (so it's possible to raise
  // delayed syntax error at correct position).

  pp$5.parseExpression = function(forInit, refDestructuringErrors) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseMaybeAssign(forInit, refDestructuringErrors);
    if (this.type === types$1.comma) {
      var node = this.startNodeAt(startPos, startLoc);
      node.expressions = [expr];
      while (this.eat(types$1.comma)) { node.expressions.push(this.parseMaybeAssign(forInit, refDestructuringErrors)); }
      return this.finishNode(node, "SequenceExpression")
    }
    return expr
  };

  // Parse an assignment expression. This includes applications of
  // operators like `+=`.

  pp$5.parseMaybeAssign = function(forInit, refDestructuringErrors, afterLeftParse) {
    if (this.isContextual("yield")) {
      if (this.inGenerator) { return this.parseYield(forInit) }
      // The tokenizer will assume an expression is allowed after
      // `yield`, but this isn't that kind of yield
      else { this.exprAllowed = false; }
    }

    var ownDestructuringErrors = false, oldParenAssign = -1, oldTrailingComma = -1, oldDoubleProto = -1;
    if (refDestructuringErrors) {
      oldParenAssign = refDestructuringErrors.parenthesizedAssign;
      oldTrailingComma = refDestructuringErrors.trailingComma;
      oldDoubleProto = refDestructuringErrors.doubleProto;
      refDestructuringErrors.parenthesizedAssign = refDestructuringErrors.trailingComma = -1;
    } else {
      refDestructuringErrors = new DestructuringErrors;
      ownDestructuringErrors = true;
    }

    var startPos = this.start, startLoc = this.startLoc;
    if (this.type === types$1.parenL || this.type === types$1.name) {
      this.potentialArrowAt = this.start;
      this.potentialArrowInForAwait = forInit === "await";
    }
    var left = this.parseMaybeConditional(forInit, refDestructuringErrors);
    if (afterLeftParse) { left = afterLeftParse.call(this, left, startPos, startLoc); }
    if (this.type.isAssign) {
      var node = this.startNodeAt(startPos, startLoc);
      node.operator = this.value;
      if (this.type === types$1.eq)
        { left = this.toAssignable(left, false, refDestructuringErrors); }
      if (!ownDestructuringErrors) {
        refDestructuringErrors.parenthesizedAssign = refDestructuringErrors.trailingComma = refDestructuringErrors.doubleProto = -1;
      }
      if (refDestructuringErrors.shorthandAssign >= left.start)
        { refDestructuringErrors.shorthandAssign = -1; } // reset because shorthand default was used correctly
      if (this.type === types$1.eq)
        { this.checkLValPattern(left); }
      else
        { this.checkLValSimple(left); }
      node.left = left;
      this.next();
      node.right = this.parseMaybeAssign(forInit);
      if (oldDoubleProto > -1) { refDestructuringErrors.doubleProto = oldDoubleProto; }
      return this.finishNode(node, "AssignmentExpression")
    } else {
      if (ownDestructuringErrors) { this.checkExpressionErrors(refDestructuringErrors, true); }
    }
    if (oldParenAssign > -1) { refDestructuringErrors.parenthesizedAssign = oldParenAssign; }
    if (oldTrailingComma > -1) { refDestructuringErrors.trailingComma = oldTrailingComma; }
    return left
  };

  // Parse a ternary conditional (`?:`) operator.

  pp$5.parseMaybeConditional = function(forInit, refDestructuringErrors) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseExprOps(forInit, refDestructuringErrors);
    if (this.checkExpressionErrors(refDestructuringErrors)) { return expr }
    if (this.eat(types$1.question)) {
      var node = this.startNodeAt(startPos, startLoc);
      node.test = expr;
      node.consequent = this.parseMaybeAssign();
      this.expect(types$1.colon);
      node.alternate = this.parseMaybeAssign(forInit);
      return this.finishNode(node, "ConditionalExpression")
    }
    return expr
  };

  // Start the precedence parser.

  pp$5.parseExprOps = function(forInit, refDestructuringErrors) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseMaybeUnary(refDestructuringErrors, false, false, forInit);
    if (this.checkExpressionErrors(refDestructuringErrors)) { return expr }
    return expr.start === startPos && expr.type === "ArrowFunctionExpression" ? expr : this.parseExprOp(expr, startPos, startLoc, -1, forInit)
  };

  // Parse binary operators with the operator precedence parsing
  // algorithm. `left` is the left-hand side of the operator.
  // `minPrec` provides context that allows the function to stop and
  // defer further parser to one of its callers when it encounters an
  // operator that has a lower precedence than the set it is parsing.

  pp$5.parseExprOp = function(left, leftStartPos, leftStartLoc, minPrec, forInit) {
    var prec = this.type.binop;
    if (prec != null && (!forInit || this.type !== types$1._in)) {
      if (prec > minPrec) {
        var logical = this.type === types$1.logicalOR || this.type === types$1.logicalAND;
        var coalesce = this.type === types$1.coalesce;
        if (coalesce) {
          // Handle the precedence of `tt.coalesce` as equal to the range of logical expressions.
          // In other words, `node.right` shouldn't contain logical expressions in order to check the mixed error.
          prec = types$1.logicalAND.binop;
        }
        var op = this.value;
        this.next();
        var startPos = this.start, startLoc = this.startLoc;
        var right = this.parseExprOp(this.parseMaybeUnary(null, false, false, forInit), startPos, startLoc, prec, forInit);
        var node = this.buildBinary(leftStartPos, leftStartLoc, left, right, op, logical || coalesce);
        if ((logical && this.type === types$1.coalesce) || (coalesce && (this.type === types$1.logicalOR || this.type === types$1.logicalAND))) {
          this.raiseRecoverable(this.start, "Logical expressions and coalesce expressions cannot be mixed. Wrap either by parentheses");
        }
        return this.parseExprOp(node, leftStartPos, leftStartLoc, minPrec, forInit)
      }
    }
    return left
  };

  pp$5.buildBinary = function(startPos, startLoc, left, right, op, logical) {
    if (right.type === "PrivateIdentifier") { this.raise(right.start, "Private identifier can only be left side of binary expression"); }
    var node = this.startNodeAt(startPos, startLoc);
    node.left = left;
    node.operator = op;
    node.right = right;
    return this.finishNode(node, logical ? "LogicalExpression" : "BinaryExpression")
  };

  // Parse unary operators, both prefix and postfix.

  pp$5.parseMaybeUnary = function(refDestructuringErrors, sawUnary, incDec, forInit) {
    var startPos = this.start, startLoc = this.startLoc, expr;
    if (this.isContextual("await") && this.canAwait) {
      expr = this.parseAwait(forInit);
      sawUnary = true;
    } else if (this.type.prefix) {
      var node = this.startNode(), update = this.type === types$1.incDec;
      node.operator = this.value;
      node.prefix = true;
      this.next();
      node.argument = this.parseMaybeUnary(null, true, update, forInit);
      this.checkExpressionErrors(refDestructuringErrors, true);
      if (update) { this.checkLValSimple(node.argument); }
      else if (this.strict && node.operator === "delete" && isLocalVariableAccess(node.argument))
        { this.raiseRecoverable(node.start, "Deleting local variable in strict mode"); }
      else if (node.operator === "delete" && isPrivateFieldAccess(node.argument))
        { this.raiseRecoverable(node.start, "Private fields can not be deleted"); }
      else { sawUnary = true; }
      expr = this.finishNode(node, update ? "UpdateExpression" : "UnaryExpression");
    } else if (!sawUnary && this.type === types$1.privateId) {
      if ((forInit || this.privateNameStack.length === 0) && this.options.checkPrivateFields) { this.unexpected(); }
      expr = this.parsePrivateIdent();
      // only could be private fields in 'in', such as #x in obj
      if (this.type !== types$1._in) { this.unexpected(); }
    } else {
      expr = this.parseExprSubscripts(refDestructuringErrors, forInit);
      if (this.checkExpressionErrors(refDestructuringErrors)) { return expr }
      while (this.type.postfix && !this.canInsertSemicolon()) {
        var node$1 = this.startNodeAt(startPos, startLoc);
        node$1.operator = this.value;
        node$1.prefix = false;
        node$1.argument = expr;
        this.checkLValSimple(expr);
        this.next();
        expr = this.finishNode(node$1, "UpdateExpression");
      }
    }

    if (!incDec && this.eat(types$1.starstar)) {
      if (sawUnary)
        { this.unexpected(this.lastTokStart); }
      else
        { return this.buildBinary(startPos, startLoc, expr, this.parseMaybeUnary(null, false, false, forInit), "**", false) }
    } else {
      return expr
    }
  };

  function isLocalVariableAccess(node) {
    return (
      node.type === "Identifier" ||
      node.type === "ParenthesizedExpression" && isLocalVariableAccess(node.expression)
    )
  }

  function isPrivateFieldAccess(node) {
    return (
      node.type === "MemberExpression" && node.property.type === "PrivateIdentifier" ||
      node.type === "ChainExpression" && isPrivateFieldAccess(node.expression) ||
      node.type === "ParenthesizedExpression" && isPrivateFieldAccess(node.expression)
    )
  }

  // Parse call, dot, and `[]`-subscript expressions.

  pp$5.parseExprSubscripts = function(refDestructuringErrors, forInit) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseExprAtom(refDestructuringErrors, forInit);
    if (expr.type === "ArrowFunctionExpression" && this.input.slice(this.lastTokStart, this.lastTokEnd) !== ")")
      { return expr }
    var result = this.parseSubscripts(expr, startPos, startLoc, false, forInit);
    if (refDestructuringErrors && result.type === "MemberExpression") {
      if (refDestructuringErrors.parenthesizedAssign >= result.start) { refDestructuringErrors.parenthesizedAssign = -1; }
      if (refDestructuringErrors.parenthesizedBind >= result.start) { refDestructuringErrors.parenthesizedBind = -1; }
      if (refDestructuringErrors.trailingComma >= result.start) { refDestructuringErrors.trailingComma = -1; }
    }
    return result
  };

  pp$5.parseSubscripts = function(base, startPos, startLoc, noCalls, forInit) {
    var maybeAsyncArrow = this.options.ecmaVersion >= 8 && base.type === "Identifier" && base.name === "async" &&
        this.lastTokEnd === base.end && !this.canInsertSemicolon() && base.end - base.start === 5 &&
        this.potentialArrowAt === base.start;
    var optionalChained = false;

    while (true) {
      var element = this.parseSubscript(base, startPos, startLoc, noCalls, maybeAsyncArrow, optionalChained, forInit);

      if (element.optional) { optionalChained = true; }
      if (element === base || element.type === "ArrowFunctionExpression") {
        if (optionalChained) {
          var chainNode = this.startNodeAt(startPos, startLoc);
          chainNode.expression = element;
          element = this.finishNode(chainNode, "ChainExpression");
        }
        return element
      }

      base = element;
    }
  };

  pp$5.shouldParseAsyncArrow = function() {
    return !this.canInsertSemicolon() && this.eat(types$1.arrow)
  };

  pp$5.parseSubscriptAsyncArrow = function(startPos, startLoc, exprList, forInit) {
    return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), exprList, true, forInit)
  };

  pp$5.parseSubscript = function(base, startPos, startLoc, noCalls, maybeAsyncArrow, optionalChained, forInit) {
    var optionalSupported = this.options.ecmaVersion >= 11;
    var optional = optionalSupported && this.eat(types$1.questionDot);
    if (noCalls && optional) { this.raise(this.lastTokStart, "Optional chaining cannot appear in the callee of new expressions"); }

    var computed = this.eat(types$1.bracketL);
    if (computed || (optional && this.type !== types$1.parenL && this.type !== types$1.backQuote) || this.eat(types$1.dot)) {
      var node = this.startNodeAt(startPos, startLoc);
      node.object = base;
      if (computed) {
        node.property = this.parseExpression();
        this.expect(types$1.bracketR);
      } else if (this.type === types$1.privateId && base.type !== "Super") {
        node.property = this.parsePrivateIdent();
      } else {
        node.property = this.parseIdent(this.options.allowReserved !== "never");
      }
      node.computed = !!computed;
      if (optionalSupported) {
        node.optional = optional;
      }
      base = this.finishNode(node, "MemberExpression");
    } else if (!noCalls && this.eat(types$1.parenL)) {
      var refDestructuringErrors = new DestructuringErrors, oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;
      this.yieldPos = 0;
      this.awaitPos = 0;
      this.awaitIdentPos = 0;
      var exprList = this.parseExprList(types$1.parenR, this.options.ecmaVersion >= 8, false, refDestructuringErrors);
      if (maybeAsyncArrow && !optional && this.shouldParseAsyncArrow()) {
        this.checkPatternErrors(refDestructuringErrors, false);
        this.checkYieldAwaitInDefaultParams();
        if (this.awaitIdentPos > 0)
          { this.raise(this.awaitIdentPos, "Cannot use 'await' as identifier inside an async function"); }
        this.yieldPos = oldYieldPos;
        this.awaitPos = oldAwaitPos;
        this.awaitIdentPos = oldAwaitIdentPos;
        return this.parseSubscriptAsyncArrow(startPos, startLoc, exprList, forInit)
      }
      this.checkExpressionErrors(refDestructuringErrors, true);
      this.yieldPos = oldYieldPos || this.yieldPos;
      this.awaitPos = oldAwaitPos || this.awaitPos;
      this.awaitIdentPos = oldAwaitIdentPos || this.awaitIdentPos;
      var node$1 = this.startNodeAt(startPos, startLoc);
      node$1.callee = base;
      node$1.arguments = exprList;
      if (optionalSupported) {
        node$1.optional = optional;
      }
      base = this.finishNode(node$1, "CallExpression");
    } else if (this.type === types$1.backQuote) {
      if (optional || optionalChained) {
        this.raise(this.start, "Optional chaining cannot appear in the tag of tagged template expressions");
      }
      var node$2 = this.startNodeAt(startPos, startLoc);
      node$2.tag = base;
      node$2.quasi = this.parseTemplate({isTagged: true});
      base = this.finishNode(node$2, "TaggedTemplateExpression");
    }
    return base
  };

  // Parse an atomic expression — either a single token that is an
  // expression, an expression started by a keyword like `function` or
  // `new`, or an expression wrapped in punctuation like `()`, `[]`,
  // or `{}`.

  pp$5.parseExprAtom = function(refDestructuringErrors, forInit, forNew) {
    // If a division operator appears in an expression position, the
    // tokenizer got confused, and we force it to read a regexp instead.
    if (this.type === types$1.slash) { this.readRegexp(); }

    var node, canBeArrow = this.potentialArrowAt === this.start;
    switch (this.type) {
    case types$1._super:
      if (!this.allowSuper)
        { this.raise(this.start, "'super' keyword outside a method"); }
      node = this.startNode();
      this.next();
      if (this.type === types$1.parenL && !this.allowDirectSuper)
        { this.raise(node.start, "super() call outside constructor of a subclass"); }
      // The `super` keyword can appear at below:
      // SuperProperty:
      //     super [ Expression ]
      //     super . IdentifierName
      // SuperCall:
      //     super ( Arguments )
      if (this.type !== types$1.dot && this.type !== types$1.bracketL && this.type !== types$1.parenL)
        { this.unexpected(); }
      return this.finishNode(node, "Super")

    case types$1._this:
      node = this.startNode();
      this.next();
      return this.finishNode(node, "ThisExpression")

    case types$1.name:
      var startPos = this.start, startLoc = this.startLoc, containsEsc = this.containsEsc;
      var id = this.parseIdent(false);
      if (this.options.ecmaVersion >= 8 && !containsEsc && id.name === "async" && !this.canInsertSemicolon() && this.eat(types$1._function)) {
        this.overrideContext(types.f_expr);
        return this.parseFunction(this.startNodeAt(startPos, startLoc), 0, false, true, forInit)
      }
      if (canBeArrow && !this.canInsertSemicolon()) {
        if (this.eat(types$1.arrow))
          { return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), [id], false, forInit) }
        if (this.options.ecmaVersion >= 8 && id.name === "async" && this.type === types$1.name && !containsEsc &&
            (!this.potentialArrowInForAwait || this.value !== "of" || this.containsEsc)) {
          id = this.parseIdent(false);
          if (this.canInsertSemicolon() || !this.eat(types$1.arrow))
            { this.unexpected(); }
          return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), [id], true, forInit)
        }
      }
      return id

    case types$1.regexp:
      var value = this.value;
      node = this.parseLiteral(value.value);
      node.regex = {pattern: value.pattern, flags: value.flags};
      return node

    case types$1.num: case types$1.string:
      return this.parseLiteral(this.value)

    case types$1._null: case types$1._true: case types$1._false:
      node = this.startNode();
      node.value = this.type === types$1._null ? null : this.type === types$1._true;
      node.raw = this.type.keyword;
      this.next();
      return this.finishNode(node, "Literal")

    case types$1.parenL:
      var start = this.start, expr = this.parseParenAndDistinguishExpression(canBeArrow, forInit);
      if (refDestructuringErrors) {
        if (refDestructuringErrors.parenthesizedAssign < 0 && !this.isSimpleAssignTarget(expr))
          { refDestructuringErrors.parenthesizedAssign = start; }
        if (refDestructuringErrors.parenthesizedBind < 0)
          { refDestructuringErrors.parenthesizedBind = start; }
      }
      return expr

    case types$1.bracketL:
      node = this.startNode();
      this.next();
      node.elements = this.parseExprList(types$1.bracketR, true, true, refDestructuringErrors);
      return this.finishNode(node, "ArrayExpression")

    case types$1.braceL:
      this.overrideContext(types.b_expr);
      return this.parseObj(false, refDestructuringErrors)

    case types$1._function:
      node = this.startNode();
      this.next();
      return this.parseFunction(node, 0)

    case types$1._class:
      return this.parseClass(this.startNode(), false)

    case types$1._new:
      return this.parseNew()

    case types$1.backQuote:
      return this.parseTemplate()

    case types$1._import:
      if (this.options.ecmaVersion >= 11) {
        return this.parseExprImport(forNew)
      } else {
        return this.unexpected()
      }

    default:
      return this.parseExprAtomDefault()
    }
  };

  pp$5.parseExprAtomDefault = function() {
    this.unexpected();
  };

  pp$5.parseExprImport = function(forNew) {
    var node = this.startNode();

    // Consume `import` as an identifier for `import.meta`.
    // Because `this.parseIdent(true)` doesn't check escape sequences, it needs the check of `this.containsEsc`.
    if (this.containsEsc) { this.raiseRecoverable(this.start, "Escape sequence in keyword import"); }
    this.next();

    if (this.type === types$1.parenL && !forNew) {
      return this.parseDynamicImport(node)
    } else if (this.type === types$1.dot) {
      var meta = this.startNodeAt(node.start, node.loc && node.loc.start);
      meta.name = "import";
      node.meta = this.finishNode(meta, "Identifier");
      return this.parseImportMeta(node)
    } else {
      this.unexpected();
    }
  };

  pp$5.parseDynamicImport = function(node) {
    this.next(); // skip `(`

    // Parse node.source.
    node.source = this.parseMaybeAssign();

    if (this.options.ecmaVersion >= 16) {
      if (!this.eat(types$1.parenR)) {
        this.expect(types$1.comma);
        if (!this.afterTrailingComma(types$1.parenR)) {
          node.options = this.parseMaybeAssign();
          if (!this.eat(types$1.parenR)) {
            this.expect(types$1.comma);
            if (!this.afterTrailingComma(types$1.parenR)) {
              this.unexpected();
            }
          }
        } else {
          node.options = null;
        }
      } else {
        node.options = null;
      }
    } else {
      // Verify ending.
      if (!this.eat(types$1.parenR)) {
        var errorPos = this.start;
        if (this.eat(types$1.comma) && this.eat(types$1.parenR)) {
          this.raiseRecoverable(errorPos, "Trailing comma is not allowed in import()");
        } else {
          this.unexpected(errorPos);
        }
      }
    }

    return this.finishNode(node, "ImportExpression")
  };

  pp$5.parseImportMeta = function(node) {
    this.next(); // skip `.`

    var containsEsc = this.containsEsc;
    node.property = this.parseIdent(true);

    if (node.property.name !== "meta")
      { this.raiseRecoverable(node.property.start, "The only valid meta property for import is 'import.meta'"); }
    if (containsEsc)
      { this.raiseRecoverable(node.start, "'import.meta' must not contain escaped characters"); }
    if (this.options.sourceType !== "module" && !this.options.allowImportExportEverywhere)
      { this.raiseRecoverable(node.start, "Cannot use 'import.meta' outside a module"); }

    return this.finishNode(node, "MetaProperty")
  };

  pp$5.parseLiteral = function(value) {
    var node = this.startNode();
    node.value = value;
    node.raw = this.input.slice(this.start, this.end);
    if (node.raw.charCodeAt(node.raw.length - 1) === 110)
      { node.bigint = node.value != null ? node.value.toString() : node.raw.slice(0, -1).replace(/_/g, ""); }
    this.next();
    return this.finishNode(node, "Literal")
  };

  pp$5.parseParenExpression = function() {
    this.expect(types$1.parenL);
    var val = this.parseExpression();
    this.expect(types$1.parenR);
    return val
  };

  pp$5.shouldParseArrow = function(exprList) {
    return !this.canInsertSemicolon()
  };

  pp$5.parseParenAndDistinguishExpression = function(canBeArrow, forInit) {
    var startPos = this.start, startLoc = this.startLoc, val, allowTrailingComma = this.options.ecmaVersion >= 8;
    if (this.options.ecmaVersion >= 6) {
      this.next();

      var innerStartPos = this.start, innerStartLoc = this.startLoc;
      var exprList = [], first = true, lastIsComma = false;
      var refDestructuringErrors = new DestructuringErrors, oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, spreadStart;
      this.yieldPos = 0;
      this.awaitPos = 0;
      // Do not save awaitIdentPos to allow checking awaits nested in parameters
      while (this.type !== types$1.parenR) {
        first ? first = false : this.expect(types$1.comma);
        if (allowTrailingComma && this.afterTrailingComma(types$1.parenR, true)) {
          lastIsComma = true;
          break
        } else if (this.type === types$1.ellipsis) {
          spreadStart = this.start;
          exprList.push(this.parseParenItem(this.parseRestBinding()));
          if (this.type === types$1.comma) {
            this.raiseRecoverable(
              this.start,
              "Comma is not permitted after the rest element"
            );
          }
          break
        } else {
          exprList.push(this.parseMaybeAssign(false, refDestructuringErrors, this.parseParenItem));
        }
      }
      var innerEndPos = this.lastTokEnd, innerEndLoc = this.lastTokEndLoc;
      this.expect(types$1.parenR);

      if (canBeArrow && this.shouldParseArrow(exprList) && this.eat(types$1.arrow)) {
        this.checkPatternErrors(refDestructuringErrors, false);
        this.checkYieldAwaitInDefaultParams();
        this.yieldPos = oldYieldPos;
        this.awaitPos = oldAwaitPos;
        return this.parseParenArrowList(startPos, startLoc, exprList, forInit)
      }

      if (!exprList.length || lastIsComma) { this.unexpected(this.lastTokStart); }
      if (spreadStart) { this.unexpected(spreadStart); }
      this.checkExpressionErrors(refDestructuringErrors, true);
      this.yieldPos = oldYieldPos || this.yieldPos;
      this.awaitPos = oldAwaitPos || this.awaitPos;

      if (exprList.length > 1) {
        val = this.startNodeAt(innerStartPos, innerStartLoc);
        val.expressions = exprList;
        this.finishNodeAt(val, "SequenceExpression", innerEndPos, innerEndLoc);
      } else {
        val = exprList[0];
      }
    } else {
      val = this.parseParenExpression();
    }

    if (this.options.preserveParens) {
      var par = this.startNodeAt(startPos, startLoc);
      par.expression = val;
      return this.finishNode(par, "ParenthesizedExpression")
    } else {
      return val
    }
  };

  pp$5.parseParenItem = function(item) {
    return item
  };

  pp$5.parseParenArrowList = function(startPos, startLoc, exprList, forInit) {
    return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), exprList, false, forInit)
  };

  // New's precedence is slightly tricky. It must allow its argument to
  // be a `[]` or dot subscript expression, but not a call — at least,
  // not without wrapping it in parentheses. Thus, it uses the noCalls
  // argument to parseSubscripts to prevent it from consuming the
  // argument list.

  var empty = [];

  pp$5.parseNew = function() {
    if (this.containsEsc) { this.raiseRecoverable(this.start, "Escape sequence in keyword new"); }
    var node = this.startNode();
    this.next();
    if (this.options.ecmaVersion >= 6 && this.type === types$1.dot) {
      var meta = this.startNodeAt(node.start, node.loc && node.loc.start);
      meta.name = "new";
      node.meta = this.finishNode(meta, "Identifier");
      this.next();
      var containsEsc = this.containsEsc;
      node.property = this.parseIdent(true);
      if (node.property.name !== "target")
        { this.raiseRecoverable(node.property.start, "The only valid meta property for new is 'new.target'"); }
      if (containsEsc)
        { this.raiseRecoverable(node.start, "'new.target' must not contain escaped characters"); }
      if (!this.allowNewDotTarget)
        { this.raiseRecoverable(node.start, "'new.target' can only be used in functions and class static block"); }
      return this.finishNode(node, "MetaProperty")
    }
    var startPos = this.start, startLoc = this.startLoc;
    node.callee = this.parseSubscripts(this.parseExprAtom(null, false, true), startPos, startLoc, true, false);
    if (this.eat(types$1.parenL)) { node.arguments = this.parseExprList(types$1.parenR, this.options.ecmaVersion >= 8, false); }
    else { node.arguments = empty; }
    return this.finishNode(node, "NewExpression")
  };

  // Parse template expression.

  pp$5.parseTemplateElement = function(ref) {
    var isTagged = ref.isTagged;

    var elem = this.startNode();
    if (this.type === types$1.invalidTemplate) {
      if (!isTagged) {
        this.raiseRecoverable(this.start, "Bad escape sequence in untagged template literal");
      }
      elem.value = {
        raw: this.value.replace(/\r\n?/g, "\n"),
        cooked: null
      };
    } else {
      elem.value = {
        raw: this.input.slice(this.start, this.end).replace(/\r\n?/g, "\n"),
        cooked: this.value
      };
    }
    this.next();
    elem.tail = this.type === types$1.backQuote;
    return this.finishNode(elem, "TemplateElement")
  };

  pp$5.parseTemplate = function(ref) {
    if ( ref === void 0 ) ref = {};
    var isTagged = ref.isTagged; if ( isTagged === void 0 ) isTagged = false;

    var node = this.startNode();
    this.next();
    node.expressions = [];
    var curElt = this.parseTemplateElement({isTagged: isTagged});
    node.quasis = [curElt];
    while (!curElt.tail) {
      if (this.type === types$1.eof) { this.raise(this.pos, "Unterminated template literal"); }
      this.expect(types$1.dollarBraceL);
      node.expressions.push(this.parseExpression());
      this.expect(types$1.braceR);
      node.quasis.push(curElt = this.parseTemplateElement({isTagged: isTagged}));
    }
    this.next();
    return this.finishNode(node, "TemplateLiteral")
  };

  pp$5.isAsyncProp = function(prop) {
    return !prop.computed && prop.key.type === "Identifier" && prop.key.name === "async" &&
      (this.type === types$1.name || this.type === types$1.num || this.type === types$1.string || this.type === types$1.bracketL || this.type.keyword || (this.options.ecmaVersion >= 9 && this.type === types$1.star)) &&
      !lineBreak.test(this.input.slice(this.lastTokEnd, this.start))
  };

  // Parse an object literal or binding pattern.

  pp$5.parseObj = function(isPattern, refDestructuringErrors) {
    var node = this.startNode(), first = true, propHash = {};
    node.properties = [];
    this.next();
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.options.ecmaVersion >= 5 && this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      var prop = this.parseProperty(isPattern, refDestructuringErrors);
      if (!isPattern) { this.checkPropClash(prop, propHash, refDestructuringErrors); }
      node.properties.push(prop);
    }
    return this.finishNode(node, isPattern ? "ObjectPattern" : "ObjectExpression")
  };

  pp$5.parseProperty = function(isPattern, refDestructuringErrors) {
    var prop = this.startNode(), isGenerator, isAsync, startPos, startLoc;
    if (this.options.ecmaVersion >= 9 && this.eat(types$1.ellipsis)) {
      if (isPattern) {
        prop.argument = this.parseIdent(false);
        if (this.type === types$1.comma) {
          this.raiseRecoverable(this.start, "Comma is not permitted after the rest element");
        }
        return this.finishNode(prop, "RestElement")
      }
      // Parse argument.
      prop.argument = this.parseMaybeAssign(false, refDestructuringErrors);
      // To disallow trailing comma via `this.toAssignable()`.
      if (this.type === types$1.comma && refDestructuringErrors && refDestructuringErrors.trailingComma < 0) {
        refDestructuringErrors.trailingComma = this.start;
      }
      // Finish
      return this.finishNode(prop, "SpreadElement")
    }
    if (this.options.ecmaVersion >= 6) {
      prop.method = false;
      prop.shorthand = false;
      if (isPattern || refDestructuringErrors) {
        startPos = this.start;
        startLoc = this.startLoc;
      }
      if (!isPattern)
        { isGenerator = this.eat(types$1.star); }
    }
    var containsEsc = this.containsEsc;
    this.parsePropertyName(prop);
    if (!isPattern && !containsEsc && this.options.ecmaVersion >= 8 && !isGenerator && this.isAsyncProp(prop)) {
      isAsync = true;
      isGenerator = this.options.ecmaVersion >= 9 && this.eat(types$1.star);
      this.parsePropertyName(prop);
    } else {
      isAsync = false;
    }
    this.parsePropertyValue(prop, isPattern, isGenerator, isAsync, startPos, startLoc, refDestructuringErrors, containsEsc);
    return this.finishNode(prop, "Property")
  };

  pp$5.parseGetterSetter = function(prop) {
    var kind = prop.key.name;
    this.parsePropertyName(prop);
    prop.value = this.parseMethod(false);
    prop.kind = kind;
    var paramCount = prop.kind === "get" ? 0 : 1;
    if (prop.value.params.length !== paramCount) {
      var start = prop.value.start;
      if (prop.kind === "get")
        { this.raiseRecoverable(start, "getter should have no params"); }
      else
        { this.raiseRecoverable(start, "setter should have exactly one param"); }
    } else {
      if (prop.kind === "set" && prop.value.params[0].type === "RestElement")
        { this.raiseRecoverable(prop.value.params[0].start, "Setter cannot use rest params"); }
    }
  };

  pp$5.parsePropertyValue = function(prop, isPattern, isGenerator, isAsync, startPos, startLoc, refDestructuringErrors, containsEsc) {
    if ((isGenerator || isAsync) && this.type === types$1.colon)
      { this.unexpected(); }

    if (this.eat(types$1.colon)) {
      prop.value = isPattern ? this.parseMaybeDefault(this.start, this.startLoc) : this.parseMaybeAssign(false, refDestructuringErrors);
      prop.kind = "init";
    } else if (this.options.ecmaVersion >= 6 && this.type === types$1.parenL) {
      if (isPattern) { this.unexpected(); }
      prop.method = true;
      prop.value = this.parseMethod(isGenerator, isAsync);
      prop.kind = "init";
    } else if (!isPattern && !containsEsc &&
               this.options.ecmaVersion >= 5 && !prop.computed && prop.key.type === "Identifier" &&
               (prop.key.name === "get" || prop.key.name === "set") &&
               (this.type !== types$1.comma && this.type !== types$1.braceR && this.type !== types$1.eq)) {
      if (isGenerator || isAsync) { this.unexpected(); }
      this.parseGetterSetter(prop);
    } else if (this.options.ecmaVersion >= 6 && !prop.computed && prop.key.type === "Identifier") {
      if (isGenerator || isAsync) { this.unexpected(); }
      this.checkUnreserved(prop.key);
      if (prop.key.name === "await" && !this.awaitIdentPos)
        { this.awaitIdentPos = startPos; }
      if (isPattern) {
        prop.value = this.parseMaybeDefault(startPos, startLoc, this.copyNode(prop.key));
      } else if (this.type === types$1.eq && refDestructuringErrors) {
        if (refDestructuringErrors.shorthandAssign < 0)
          { refDestructuringErrors.shorthandAssign = this.start; }
        prop.value = this.parseMaybeDefault(startPos, startLoc, this.copyNode(prop.key));
      } else {
        prop.value = this.copyNode(prop.key);
      }
      prop.kind = "init";
      prop.shorthand = true;
    } else { this.unexpected(); }
  };

  pp$5.parsePropertyName = function(prop) {
    if (this.options.ecmaVersion >= 6) {
      if (this.eat(types$1.bracketL)) {
        prop.computed = true;
        prop.key = this.parseMaybeAssign();
        this.expect(types$1.bracketR);
        return prop.key
      } else {
        prop.computed = false;
      }
    }
    return prop.key = this.type === types$1.num || this.type === types$1.string ? this.parseExprAtom() : this.parseIdent(this.options.allowReserved !== "never")
  };

  // Initialize empty function node.

  pp$5.initFunction = function(node) {
    node.id = null;
    if (this.options.ecmaVersion >= 6) { node.generator = node.expression = false; }
    if (this.options.ecmaVersion >= 8) { node.async = false; }
  };

  // Parse object or class method.

  pp$5.parseMethod = function(isGenerator, isAsync, allowDirectSuper) {
    var node = this.startNode(), oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;

    this.initFunction(node);
    if (this.options.ecmaVersion >= 6)
      { node.generator = isGenerator; }
    if (this.options.ecmaVersion >= 8)
      { node.async = !!isAsync; }

    this.yieldPos = 0;
    this.awaitPos = 0;
    this.awaitIdentPos = 0;
    this.enterScope(functionFlags(isAsync, node.generator) | SCOPE_SUPER | (allowDirectSuper ? SCOPE_DIRECT_SUPER : 0));

    this.expect(types$1.parenL);
    node.params = this.parseBindingList(types$1.parenR, false, this.options.ecmaVersion >= 8);
    this.checkYieldAwaitInDefaultParams();
    this.parseFunctionBody(node, false, true, false);

    this.yieldPos = oldYieldPos;
    this.awaitPos = oldAwaitPos;
    this.awaitIdentPos = oldAwaitIdentPos;
    return this.finishNode(node, "FunctionExpression")
  };

  // Parse arrow function expression with given parameters.

  pp$5.parseArrowExpression = function(node, params, isAsync, forInit) {
    var oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;

    this.enterScope(functionFlags(isAsync, false) | SCOPE_ARROW);
    this.initFunction(node);
    if (this.options.ecmaVersion >= 8) { node.async = !!isAsync; }

    this.yieldPos = 0;
    this.awaitPos = 0;
    this.awaitIdentPos = 0;

    node.params = this.toAssignableList(params, true);
    this.parseFunctionBody(node, true, false, forInit);

    this.yieldPos = oldYieldPos;
    this.awaitPos = oldAwaitPos;
    this.awaitIdentPos = oldAwaitIdentPos;
    return this.finishNode(node, "ArrowFunctionExpression")
  };

  // Parse function body and check parameters.

  pp$5.parseFunctionBody = function(node, isArrowFunction, isMethod, forInit) {
    var isExpression = isArrowFunction && this.type !== types$1.braceL;
    var oldStrict = this.strict, useStrict = false;

    if (isExpression) {
      node.body = this.parseMaybeAssign(forInit);
      node.expression = true;
      this.checkParams(node, false);
    } else {
      var nonSimple = this.options.ecmaVersion >= 7 && !this.isSimpleParamList(node.params);
      if (!oldStrict || nonSimple) {
        useStrict = this.strictDirective(this.end);
        // If this is a strict mode function, verify that argument names
        // are not repeated, and it does not try to bind the words `eval`
        // or `arguments`.
        if (useStrict && nonSimple)
          { this.raiseRecoverable(node.start, "Illegal 'use strict' directive in function with non-simple parameter list"); }
      }
      // Start a new scope with regard to labels and the `inFunction`
      // flag (restore them to their old value afterwards).
      var oldLabels = this.labels;
      this.labels = [];
      if (useStrict) { this.strict = true; }

      // Add the params to varDeclaredNames to ensure that an error is thrown
      // if a let/const declaration in the function clashes with one of the params.
      this.checkParams(node, !oldStrict && !useStrict && !isArrowFunction && !isMethod && this.isSimpleParamList(node.params));
      // Ensure the function name isn't a forbidden identifier in strict mode, e.g. 'eval'
      if (this.strict && node.id) { this.checkLValSimple(node.id, BIND_OUTSIDE); }
      node.body = this.parseBlock(false, undefined, useStrict && !oldStrict);
      node.expression = false;
      this.adaptDirectivePrologue(node.body.body);
      this.labels = oldLabels;
    }
    this.exitScope();
  };

  pp$5.isSimpleParamList = function(params) {
    for (var i = 0, list = params; i < list.length; i += 1)
      {
      var param = list[i];

      if (param.type !== "Identifier") { return false
    } }
    return true
  };

  // Checks function params for various disallowed patterns such as using "eval"
  // or "arguments" and duplicate parameters.

  pp$5.checkParams = function(node, allowDuplicates) {
    var nameHash = Object.create(null);
    for (var i = 0, list = node.params; i < list.length; i += 1)
      {
      var param = list[i];

      this.checkLValInnerPattern(param, BIND_VAR, allowDuplicates ? null : nameHash);
    }
  };

  // Parses a comma-separated list of expressions, and returns them as
  // an array. `close` is the token type that ends the list, and
  // `allowEmpty` can be turned on to allow subsequent commas with
  // nothing in between them to be parsed as `null` (which is needed
  // for array literals).

  pp$5.parseExprList = function(close, allowTrailingComma, allowEmpty, refDestructuringErrors) {
    var elts = [], first = true;
    while (!this.eat(close)) {
      if (!first) {
        this.expect(types$1.comma);
        if (allowTrailingComma && this.afterTrailingComma(close)) { break }
      } else { first = false; }

      var elt = (void 0);
      if (allowEmpty && this.type === types$1.comma)
        { elt = null; }
      else if (this.type === types$1.ellipsis) {
        elt = this.parseSpread(refDestructuringErrors);
        if (refDestructuringErrors && this.type === types$1.comma && refDestructuringErrors.trailingComma < 0)
          { refDestructuringErrors.trailingComma = this.start; }
      } else {
        elt = this.parseMaybeAssign(false, refDestructuringErrors);
      }
      elts.push(elt);
    }
    return elts
  };

  pp$5.checkUnreserved = function(ref) {
    var start = ref.start;
    var end = ref.end;
    var name = ref.name;

    if (this.inGenerator && name === "yield")
      { this.raiseRecoverable(start, "Cannot use 'yield' as identifier inside a generator"); }
    if (this.inAsync && name === "await")
      { this.raiseRecoverable(start, "Cannot use 'await' as identifier inside an async function"); }
    if (!(this.currentThisScope().flags & SCOPE_VAR) && name === "arguments")
      { this.raiseRecoverable(start, "Cannot use 'arguments' in class field initializer"); }
    if (this.inClassStaticBlock && (name === "arguments" || name === "await"))
      { this.raise(start, ("Cannot use " + name + " in class static initialization block")); }
    if (this.keywords.test(name))
      { this.raise(start, ("Unexpected keyword '" + name + "'")); }
    if (this.options.ecmaVersion < 6 &&
      this.input.slice(start, end).indexOf("\\") !== -1) { return }
    var re = this.strict ? this.reservedWordsStrict : this.reservedWords;
    if (re.test(name)) {
      if (!this.inAsync && name === "await")
        { this.raiseRecoverable(start, "Cannot use keyword 'await' outside an async function"); }
      this.raiseRecoverable(start, ("The keyword '" + name + "' is reserved"));
    }
  };

  // Parse the next token as an identifier. If `liberal` is true (used
  // when parsing properties), it will also convert keywords into
  // identifiers.

  pp$5.parseIdent = function(liberal) {
    var node = this.parseIdentNode();
    this.next(!!liberal);
    this.finishNode(node, "Identifier");
    if (!liberal) {
      this.checkUnreserved(node);
      if (node.name === "await" && !this.awaitIdentPos)
        { this.awaitIdentPos = node.start; }
    }
    return node
  };

  pp$5.parseIdentNode = function() {
    var node = this.startNode();
    if (this.type === types$1.name) {
      node.name = this.value;
    } else if (this.type.keyword) {
      node.name = this.type.keyword;

      // To fix https://github.com/acornjs/acorn/issues/575
      // `class` and `function` keywords push new context into this.context.
      // But there is no chance to pop the context if the keyword is consumed as an identifier such as a property name.
      // If the previous token is a dot, this does not apply because the context-managing code already ignored the keyword
      if ((node.name === "class" || node.name === "function") &&
        (this.lastTokEnd !== this.lastTokStart + 1 || this.input.charCodeAt(this.lastTokStart) !== 46)) {
        this.context.pop();
      }
      this.type = types$1.name;
    } else {
      this.unexpected();
    }
    return node
  };

  pp$5.parsePrivateIdent = function() {
    var node = this.startNode();
    if (this.type === types$1.privateId) {
      node.name = this.value;
    } else {
      this.unexpected();
    }
    this.next();
    this.finishNode(node, "PrivateIdentifier");

    // For validating existence
    if (this.options.checkPrivateFields) {
      if (this.privateNameStack.length === 0) {
        this.raise(node.start, ("Private field '#" + (node.name) + "' must be declared in an enclosing class"));
      } else {
        this.privateNameStack[this.privateNameStack.length - 1].used.push(node);
      }
    }

    return node
  };

  // Parses yield expression inside generator.

  pp$5.parseYield = function(forInit) {
    if (!this.yieldPos) { this.yieldPos = this.start; }

    var node = this.startNode();
    this.next();
    if (this.type === types$1.semi || this.canInsertSemicolon() || (this.type !== types$1.star && !this.type.startsExpr)) {
      node.delegate = false;
      node.argument = null;
    } else {
      node.delegate = this.eat(types$1.star);
      node.argument = this.parseMaybeAssign(forInit);
    }
    return this.finishNode(node, "YieldExpression")
  };

  pp$5.parseAwait = function(forInit) {
    if (!this.awaitPos) { this.awaitPos = this.start; }

    var node = this.startNode();
    this.next();
    node.argument = this.parseMaybeUnary(null, true, false, forInit);
    return this.finishNode(node, "AwaitExpression")
  };

  var pp$4 = Parser.prototype;

  // This function is used to raise exceptions on parse errors. It
  // takes an offset integer (into the current `input`) to indicate
  // the location of the error, attaches the position to the end
  // of the error message, and then raises a `SyntaxError` with that
  // message.

  pp$4.raise = function(pos, message) {
    var loc = getLineInfo(this.input, pos);
    message += " (" + loc.line + ":" + loc.column + ")";
    if (this.sourceFile) {
      message += " in " + this.sourceFile;
    }
    var err = new SyntaxError(message);
    err.pos = pos; err.loc = loc; err.raisedAt = this.pos;
    throw err
  };

  pp$4.raiseRecoverable = pp$4.raise;

  pp$4.curPosition = function() {
    if (this.options.locations) {
      return new Position(this.curLine, this.pos - this.lineStart)
    }
  };

  var pp$3 = Parser.prototype;

  var Scope = function Scope(flags) {
    this.flags = flags;
    // A list of var-declared names in the current lexical scope
    this.var = [];
    // A list of lexically-declared names in the current lexical scope
    this.lexical = [];
    // A list of lexically-declared FunctionDeclaration names in the current lexical scope
    this.functions = [];
  };

  // The functions in this module keep track of declared variables in the current scope in order to detect duplicate variable names.

  pp$3.enterScope = function(flags) {
    this.scopeStack.push(new Scope(flags));
  };

  pp$3.exitScope = function() {
    this.scopeStack.pop();
  };

  // The spec says:
  // > At the top level of a function, or script, function declarations are
  // > treated like var declarations rather than like lexical declarations.
  pp$3.treatFunctionsAsVarInScope = function(scope) {
    return (scope.flags & SCOPE_FUNCTION) || !this.inModule && (scope.flags & SCOPE_TOP)
  };

  pp$3.declareName = function(name, bindingType, pos) {
    var redeclared = false;
    if (bindingType === BIND_LEXICAL) {
      var scope = this.currentScope();
      redeclared = scope.lexical.indexOf(name) > -1 || scope.functions.indexOf(name) > -1 || scope.var.indexOf(name) > -1;
      scope.lexical.push(name);
      if (this.inModule && (scope.flags & SCOPE_TOP))
        { delete this.undefinedExports[name]; }
    } else if (bindingType === BIND_SIMPLE_CATCH) {
      var scope$1 = this.currentScope();
      scope$1.lexical.push(name);
    } else if (bindingType === BIND_FUNCTION) {
      var scope$2 = this.currentScope();
      if (this.treatFunctionsAsVar)
        { redeclared = scope$2.lexical.indexOf(name) > -1; }
      else
        { redeclared = scope$2.lexical.indexOf(name) > -1 || scope$2.var.indexOf(name) > -1; }
      scope$2.functions.push(name);
    } else {
      for (var i = this.scopeStack.length - 1; i >= 0; --i) {
        var scope$3 = this.scopeStack[i];
        if (scope$3.lexical.indexOf(name) > -1 && !((scope$3.flags & SCOPE_SIMPLE_CATCH) && scope$3.lexical[0] === name) ||
            !this.treatFunctionsAsVarInScope(scope$3) && scope$3.functions.indexOf(name) > -1) {
          redeclared = true;
          break
        }
        scope$3.var.push(name);
        if (this.inModule && (scope$3.flags & SCOPE_TOP))
          { delete this.undefinedExports[name]; }
        if (scope$3.flags & SCOPE_VAR) { break }
      }
    }
    if (redeclared) { this.raiseRecoverable(pos, ("Identifier '" + name + "' has already been declared")); }
  };

  pp$3.checkLocalExport = function(id) {
    // scope.functions must be empty as Module code is always strict.
    if (this.scopeStack[0].lexical.indexOf(id.name) === -1 &&
        this.scopeStack[0].var.indexOf(id.name) === -1) {
      this.undefinedExports[id.name] = id;
    }
  };

  pp$3.currentScope = function() {
    return this.scopeStack[this.scopeStack.length - 1]
  };

  pp$3.currentVarScope = function() {
    for (var i = this.scopeStack.length - 1;; i--) {
      var scope = this.scopeStack[i];
      if (scope.flags & (SCOPE_VAR | SCOPE_CLASS_FIELD_INIT | SCOPE_CLASS_STATIC_BLOCK)) { return scope }
    }
  };

  // Could be useful for `this`, `new.target`, `super()`, `super.property`, and `super[property]`.
  pp$3.currentThisScope = function() {
    for (var i = this.scopeStack.length - 1;; i--) {
      var scope = this.scopeStack[i];
      if (scope.flags & (SCOPE_VAR | SCOPE_CLASS_FIELD_INIT | SCOPE_CLASS_STATIC_BLOCK) &&
          !(scope.flags & SCOPE_ARROW)) { return scope }
    }
  };

  var Node = function Node(parser, pos, loc) {
    this.type = "";
    this.start = pos;
    this.end = 0;
    if (parser.options.locations)
      { this.loc = new SourceLocation(parser, loc); }
    if (parser.options.directSourceFile)
      { this.sourceFile = parser.options.directSourceFile; }
    if (parser.options.ranges)
      { this.range = [pos, 0]; }
  };

  // Start an AST node, attaching a start offset.

  var pp$2 = Parser.prototype;

  pp$2.startNode = function() {
    return new Node(this, this.start, this.startLoc)
  };

  pp$2.startNodeAt = function(pos, loc) {
    return new Node(this, pos, loc)
  };

  // Finish an AST node, adding `type` and `end` properties.

  function finishNodeAt(node, type, pos, loc) {
    node.type = type;
    node.end = pos;
    if (this.options.locations)
      { node.loc.end = loc; }
    if (this.options.ranges)
      { node.range[1] = pos; }
    return node
  }

  pp$2.finishNode = function(node, type) {
    return finishNodeAt.call(this, node, type, this.lastTokEnd, this.lastTokEndLoc)
  };

  // Finish node at given position

  pp$2.finishNodeAt = function(node, type, pos, loc) {
    return finishNodeAt.call(this, node, type, pos, loc)
  };

  pp$2.copyNode = function(node) {
    var newNode = new Node(this, node.start, this.startLoc);
    for (var prop in node) { newNode[prop] = node[prop]; }
    return newNode
  };

  // This file was generated by "bin/generate-unicode-script-values.js". Do not modify manually!
  var scriptValuesAddedInUnicode = "Gara Garay Gukh Gurung_Khema Hrkt Katakana_Or_Hiragana Kawi Kirat_Rai Krai Nag_Mundari Nagm Ol_Onal Onao Sunu Sunuwar Todhri Todr Tulu_Tigalari Tutg Unknown Zzzz";

  // This file contains Unicode properties extracted from the ECMAScript specification.
  // The lists are extracted like so:
  // $$('#table-binary-unicode-properties > figure > table > tbody > tr > td:nth-child(1) code').map(el => el.innerText)

  // #table-binary-unicode-properties
  var ecma9BinaryProperties = "ASCII ASCII_Hex_Digit AHex Alphabetic Alpha Any Assigned Bidi_Control Bidi_C Bidi_Mirrored Bidi_M Case_Ignorable CI Cased Changes_When_Casefolded CWCF Changes_When_Casemapped CWCM Changes_When_Lowercased CWL Changes_When_NFKC_Casefolded CWKCF Changes_When_Titlecased CWT Changes_When_Uppercased CWU Dash Default_Ignorable_Code_Point DI Deprecated Dep Diacritic Dia Emoji Emoji_Component Emoji_Modifier Emoji_Modifier_Base Emoji_Presentation Extender Ext Grapheme_Base Gr_Base Grapheme_Extend Gr_Ext Hex_Digit Hex IDS_Binary_Operator IDSB IDS_Trinary_Operator IDST ID_Continue IDC ID_Start IDS Ideographic Ideo Join_Control Join_C Logical_Order_Exception LOE Lowercase Lower Math Noncharacter_Code_Point NChar Pattern_Syntax Pat_Syn Pattern_White_Space Pat_WS Quotation_Mark QMark Radical Regional_Indicator RI Sentence_Terminal STerm Soft_Dotted SD Terminal_Punctuation Term Unified_Ideograph UIdeo Uppercase Upper Variation_Selector VS White_Space space XID_Continue XIDC XID_Start XIDS";
  var ecma10BinaryProperties = ecma9BinaryProperties + " Extended_Pictographic";
  var ecma11BinaryProperties = ecma10BinaryProperties;
  var ecma12BinaryProperties = ecma11BinaryProperties + " EBase EComp EMod EPres ExtPict";
  var ecma13BinaryProperties = ecma12BinaryProperties;
  var ecma14BinaryProperties = ecma13BinaryProperties;

  var unicodeBinaryProperties = {
    9: ecma9BinaryProperties,
    10: ecma10BinaryProperties,
    11: ecma11BinaryProperties,
    12: ecma12BinaryProperties,
    13: ecma13BinaryProperties,
    14: ecma14BinaryProperties
  };

  // #table-binary-unicode-properties-of-strings
  var ecma14BinaryPropertiesOfStrings = "Basic_Emoji Emoji_Keycap_Sequence RGI_Emoji_Modifier_Sequence RGI_Emoji_Flag_Sequence RGI_Emoji_Tag_Sequence RGI_Emoji_ZWJ_Sequence RGI_Emoji";

  var unicodeBinaryPropertiesOfStrings = {
    9: "",
    10: "",
    11: "",
    12: "",
    13: "",
    14: ecma14BinaryPropertiesOfStrings
  };

  // #table-unicode-general-category-values
  var unicodeGeneralCategoryValues = "Cased_Letter LC Close_Punctuation Pe Connector_Punctuation Pc Control Cc cntrl Currency_Symbol Sc Dash_Punctuation Pd Decimal_Number Nd digit Enclosing_Mark Me Final_Punctuation Pf Format Cf Initial_Punctuation Pi Letter L Letter_Number Nl Line_Separator Zl Lowercase_Letter Ll Mark M Combining_Mark Math_Symbol Sm Modifier_Letter Lm Modifier_Symbol Sk Nonspacing_Mark Mn Number N Open_Punctuation Ps Other C Other_Letter Lo Other_Number No Other_Punctuation Po Other_Symbol So Paragraph_Separator Zp Private_Use Co Punctuation P punct Separator Z Space_Separator Zs Spacing_Mark Mc Surrogate Cs Symbol S Titlecase_Letter Lt Unassigned Cn Uppercase_Letter Lu";

  // #table-unicode-script-values
  var ecma9ScriptValues = "Adlam Adlm Ahom Anatolian_Hieroglyphs Hluw Arabic Arab Armenian Armn Avestan Avst Balinese Bali Bamum Bamu Bassa_Vah Bass Batak Batk Bengali Beng Bhaiksuki Bhks Bopomofo Bopo Brahmi Brah Braille Brai Buginese Bugi Buhid Buhd Canadian_Aboriginal Cans Carian Cari Caucasian_Albanian Aghb Chakma Cakm Cham Cham Cherokee Cher Common Zyyy Coptic Copt Qaac Cuneiform Xsux Cypriot Cprt Cyrillic Cyrl Deseret Dsrt Devanagari Deva Duployan Dupl Egyptian_Hieroglyphs Egyp Elbasan Elba Ethiopic Ethi Georgian Geor Glagolitic Glag Gothic Goth Grantha Gran Greek Grek Gujarati Gujr Gurmukhi Guru Han Hani Hangul Hang Hanunoo Hano Hatran Hatr Hebrew Hebr Hiragana Hira Imperial_Aramaic Armi Inherited Zinh Qaai Inscriptional_Pahlavi Phli Inscriptional_Parthian Prti Javanese Java Kaithi Kthi Kannada Knda Katakana Kana Kayah_Li Kali Kharoshthi Khar Khmer Khmr Khojki Khoj Khudawadi Sind Lao Laoo Latin Latn Lepcha Lepc Limbu Limb Linear_A Lina Linear_B Linb Lisu Lisu Lycian Lyci Lydian Lydi Mahajani Mahj Malayalam Mlym Mandaic Mand Manichaean Mani Marchen Marc Masaram_Gondi Gonm Meetei_Mayek Mtei Mende_Kikakui Mend Meroitic_Cursive Merc Meroitic_Hieroglyphs Mero Miao Plrd Modi Mongolian Mong Mro Mroo Multani Mult Myanmar Mymr Nabataean Nbat New_Tai_Lue Talu Newa Newa Nko Nkoo Nushu Nshu Ogham Ogam Ol_Chiki Olck Old_Hungarian Hung Old_Italic Ital Old_North_Arabian Narb Old_Permic Perm Old_Persian Xpeo Old_South_Arabian Sarb Old_Turkic Orkh Oriya Orya Osage Osge Osmanya Osma Pahawh_Hmong Hmng Palmyrene Palm Pau_Cin_Hau Pauc Phags_Pa Phag Phoenician Phnx Psalter_Pahlavi Phlp Rejang Rjng Runic Runr Samaritan Samr Saurashtra Saur Sharada Shrd Shavian Shaw Siddham Sidd SignWriting Sgnw Sinhala Sinh Sora_Sompeng Sora Soyombo Soyo Sundanese Sund Syloti_Nagri Sylo Syriac Syrc Tagalog Tglg Tagbanwa Tagb Tai_Le Tale Tai_Tham Lana Tai_Viet Tavt Takri Takr Tamil Taml Tangut Tang Telugu Telu Thaana Thaa Thai Thai Tibetan Tibt Tifinagh Tfng Tirhuta Tirh Ugaritic Ugar Vai Vaii Warang_Citi Wara Yi Yiii Zanabazar_Square Zanb";
  var ecma10ScriptValues = ecma9ScriptValues + " Dogra Dogr Gunjala_Gondi Gong Hanifi_Rohingya Rohg Makasar Maka Medefaidrin Medf Old_Sogdian Sogo Sogdian Sogd";
  var ecma11ScriptValues = ecma10ScriptValues + " Elymaic Elym Nandinagari Nand Nyiakeng_Puachue_Hmong Hmnp Wancho Wcho";
  var ecma12ScriptValues = ecma11ScriptValues + " Chorasmian Chrs Diak Dives_Akuru Khitan_Small_Script Kits Yezi Yezidi";
  var ecma13ScriptValues = ecma12ScriptValues + " Cypro_Minoan Cpmn Old_Uyghur Ougr Tangsa Tnsa Toto Vithkuqi Vith";
  var ecma14ScriptValues = ecma13ScriptValues + " " + scriptValuesAddedInUnicode;

  var unicodeScriptValues = {
    9: ecma9ScriptValues,
    10: ecma10ScriptValues,
    11: ecma11ScriptValues,
    12: ecma12ScriptValues,
    13: ecma13ScriptValues,
    14: ecma14ScriptValues
  };

  var data = {};
  function buildUnicodeData(ecmaVersion) {
    var d = data[ecmaVersion] = {
      binary: wordsRegexp(unicodeBinaryProperties[ecmaVersion] + " " + unicodeGeneralCategoryValues),
      binaryOfStrings: wordsRegexp(unicodeBinaryPropertiesOfStrings[ecmaVersion]),
      nonBinary: {
        General_Category: wordsRegexp(unicodeGeneralCategoryValues),
        Script: wordsRegexp(unicodeScriptValues[ecmaVersion])
      }
    };
    d.nonBinary.Script_Extensions = d.nonBinary.Script;

    d.nonBinary.gc = d.nonBinary.General_Category;
    d.nonBinary.sc = d.nonBinary.Script;
    d.nonBinary.scx = d.nonBinary.Script_Extensions;
  }

  for (var i = 0, list = [9, 10, 11, 12, 13, 14]; i < list.length; i += 1) {
    var ecmaVersion = list[i];

    buildUnicodeData(ecmaVersion);
  }

  var pp$1 = Parser.prototype;

  // Track disjunction structure to determine whether a duplicate
  // capture group name is allowed because it is in a separate branch.
  var BranchID = function BranchID(parent, base) {
    // Parent disjunction branch
    this.parent = parent;
    // Identifies this set of sibling branches
    this.base = base || this;
  };

  BranchID.prototype.separatedFrom = function separatedFrom (alt) {
    // A branch is separate from another branch if they or any of
    // their parents are siblings in a given disjunction
    for (var self = this; self; self = self.parent) {
      for (var other = alt; other; other = other.parent) {
        if (self.base === other.base && self !== other) { return true }
      }
    }
    return false
  };

  BranchID.prototype.sibling = function sibling () {
    return new BranchID(this.parent, this.base)
  };

  var RegExpValidationState = function RegExpValidationState(parser) {
    this.parser = parser;
    this.validFlags = "gim" + (parser.options.ecmaVersion >= 6 ? "uy" : "") + (parser.options.ecmaVersion >= 9 ? "s" : "") + (parser.options.ecmaVersion >= 13 ? "d" : "") + (parser.options.ecmaVersion >= 15 ? "v" : "");
    this.unicodeProperties = data[parser.options.ecmaVersion >= 14 ? 14 : parser.options.ecmaVersion];
    this.source = "";
    this.flags = "";
    this.start = 0;
    this.switchU = false;
    this.switchV = false;
    this.switchN = false;
    this.pos = 0;
    this.lastIntValue = 0;
    this.lastStringValue = "";
    this.lastAssertionIsQuantifiable = false;
    this.numCapturingParens = 0;
    this.maxBackReference = 0;
    this.groupNames = Object.create(null);
    this.backReferenceNames = [];
    this.branchID = null;
  };

  RegExpValidationState.prototype.reset = function reset (start, pattern, flags) {
    var unicodeSets = flags.indexOf("v") !== -1;
    var unicode = flags.indexOf("u") !== -1;
    this.start = start | 0;
    this.source = pattern + "";
    this.flags = flags;
    if (unicodeSets && this.parser.options.ecmaVersion >= 15) {
      this.switchU = true;
      this.switchV = true;
      this.switchN = true;
    } else {
      this.switchU = unicode && this.parser.options.ecmaVersion >= 6;
      this.switchV = false;
      this.switchN = unicode && this.parser.options.ecmaVersion >= 9;
    }
  };

  RegExpValidationState.prototype.raise = function raise (message) {
    this.parser.raiseRecoverable(this.start, ("Invalid regular expression: /" + (this.source) + "/: " + message));
  };

  // If u flag is given, this returns the code point at the index (it combines a surrogate pair).
  // Otherwise, this returns the code unit of the index (can be a part of a surrogate pair).
  RegExpValidationState.prototype.at = function at (i, forceU) {
      if ( forceU === void 0 ) forceU = false;

    var s = this.source;
    var l = s.length;
    if (i >= l) {
      return -1
    }
    var c = s.charCodeAt(i);
    if (!(forceU || this.switchU) || c <= 0xD7FF || c >= 0xE000 || i + 1 >= l) {
      return c
    }
    var next = s.charCodeAt(i + 1);
    return next >= 0xDC00 && next <= 0xDFFF ? (c << 10) + next - 0x35FDC00 : c
  };

  RegExpValidationState.prototype.nextIndex = function nextIndex (i, forceU) {
      if ( forceU === void 0 ) forceU = false;

    var s = this.source;
    var l = s.length;
    if (i >= l) {
      return l
    }
    var c = s.charCodeAt(i), next;
    if (!(forceU || this.switchU) || c <= 0xD7FF || c >= 0xE000 || i + 1 >= l ||
        (next = s.charCodeAt(i + 1)) < 0xDC00 || next > 0xDFFF) {
      return i + 1
    }
    return i + 2
  };

  RegExpValidationState.prototype.current = function current (forceU) {
      if ( forceU === void 0 ) forceU = false;

    return this.at(this.pos, forceU)
  };

  RegExpValidationState.prototype.lookahead = function lookahead (forceU) {
      if ( forceU === void 0 ) forceU = false;

    return this.at(this.nextIndex(this.pos, forceU), forceU)
  };

  RegExpValidationState.prototype.advance = function advance (forceU) {
      if ( forceU === void 0 ) forceU = false;

    this.pos = this.nextIndex(this.pos, forceU);
  };

  RegExpValidationState.prototype.eat = function eat (ch, forceU) {
      if ( forceU === void 0 ) forceU = false;

    if (this.current(forceU) === ch) {
      this.advance(forceU);
      return true
    }
    return false
  };

  RegExpValidationState.prototype.eatChars = function eatChars (chs, forceU) {
      if ( forceU === void 0 ) forceU = false;

    var pos = this.pos;
    for (var i = 0, list = chs; i < list.length; i += 1) {
      var ch = list[i];

        var current = this.at(pos, forceU);
      if (current === -1 || current !== ch) {
        return false
      }
      pos = this.nextIndex(pos, forceU);
    }
    this.pos = pos;
    return true
  };

  /**
   * Validate the flags part of a given RegExpLiteral.
   *
   * @param {RegExpValidationState} state The state to validate RegExp.
   * @returns {void}
   */
  pp$1.validateRegExpFlags = function(state) {
    var validFlags = state.validFlags;
    var flags = state.flags;

    var u = false;
    var v = false;

    for (var i = 0; i < flags.length; i++) {
      var flag = flags.charAt(i);
      if (validFlags.indexOf(flag) === -1) {
        this.raise(state.start, "Invalid regular expression flag");
      }
      if (flags.indexOf(flag, i + 1) > -1) {
        this.raise(state.start, "Duplicate regular expression flag");
      }
      if (flag === "u") { u = true; }
      if (flag === "v") { v = true; }
    }
    if (this.options.ecmaVersion >= 15 && u && v) {
      this.raise(state.start, "Invalid regular expression flag");
    }
  };

  function hasProp(obj) {
    for (var _ in obj) { return true }
    return false
  }

  /**
   * Validate the pattern part of a given RegExpLiteral.
   *
   * @param {RegExpValidationState} state The state to validate RegExp.
   * @returns {void}
   */
  pp$1.validateRegExpPattern = function(state) {
    this.regexp_pattern(state);

    // The goal symbol for the parse is |Pattern[~U, ~N]|. If the result of
    // parsing contains a |GroupName|, reparse with the goal symbol
    // |Pattern[~U, +N]| and use this result instead. Throw a *SyntaxError*
    // exception if _P_ did not conform to the grammar, if any elements of _P_
    // were not matched by the parse, or if any Early Error conditions exist.
    if (!state.switchN && this.options.ecmaVersion >= 9 && hasProp(state.groupNames)) {
      state.switchN = true;
      this.regexp_pattern(state);
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Pattern
  pp$1.regexp_pattern = function(state) {
    state.pos = 0;
    state.lastIntValue = 0;
    state.lastStringValue = "";
    state.lastAssertionIsQuantifiable = false;
    state.numCapturingParens = 0;
    state.maxBackReference = 0;
    state.groupNames = Object.create(null);
    state.backReferenceNames.length = 0;
    state.branchID = null;

    this.regexp_disjunction(state);

    if (state.pos !== state.source.length) {
      // Make the same messages as V8.
      if (state.eat(0x29 /* ) */)) {
        state.raise("Unmatched ')'");
      }
      if (state.eat(0x5D /* ] */) || state.eat(0x7D /* } */)) {
        state.raise("Lone quantifier brackets");
      }
    }
    if (state.maxBackReference > state.numCapturingParens) {
      state.raise("Invalid escape");
    }
    for (var i = 0, list = state.backReferenceNames; i < list.length; i += 1) {
      var name = list[i];

      if (!state.groupNames[name]) {
        state.raise("Invalid named capture referenced");
      }
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Disjunction
  pp$1.regexp_disjunction = function(state) {
    var trackDisjunction = this.options.ecmaVersion >= 16;
    if (trackDisjunction) { state.branchID = new BranchID(state.branchID, null); }
    this.regexp_alternative(state);
    while (state.eat(0x7C /* | */)) {
      if (trackDisjunction) { state.branchID = state.branchID.sibling(); }
      this.regexp_alternative(state);
    }
    if (trackDisjunction) { state.branchID = state.branchID.parent; }

    // Make the same message as V8.
    if (this.regexp_eatQuantifier(state, true)) {
      state.raise("Nothing to repeat");
    }
    if (state.eat(0x7B /* { */)) {
      state.raise("Lone quantifier brackets");
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Alternative
  pp$1.regexp_alternative = function(state) {
    while (state.pos < state.source.length && this.regexp_eatTerm(state)) {}
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-Term
  pp$1.regexp_eatTerm = function(state) {
    if (this.regexp_eatAssertion(state)) {
      // Handle `QuantifiableAssertion Quantifier` alternative.
      // `state.lastAssertionIsQuantifiable` is true if the last eaten Assertion
      // is a QuantifiableAssertion.
      if (state.lastAssertionIsQuantifiable && this.regexp_eatQuantifier(state)) {
        // Make the same message as V8.
        if (state.switchU) {
          state.raise("Invalid quantifier");
        }
      }
      return true
    }

    if (state.switchU ? this.regexp_eatAtom(state) : this.regexp_eatExtendedAtom(state)) {
      this.regexp_eatQuantifier(state);
      return true
    }

    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-Assertion
  pp$1.regexp_eatAssertion = function(state) {
    var start = state.pos;
    state.lastAssertionIsQuantifiable = false;

    // ^, $
    if (state.eat(0x5E /* ^ */) || state.eat(0x24 /* $ */)) {
      return true
    }

    // \b \B
    if (state.eat(0x5C /* \ */)) {
      if (state.eat(0x42 /* B */) || state.eat(0x62 /* b */)) {
        return true
      }
      state.pos = start;
    }

    // Lookahead / Lookbehind
    if (state.eat(0x28 /* ( */) && state.eat(0x3F /* ? */)) {
      var lookbehind = false;
      if (this.options.ecmaVersion >= 9) {
        lookbehind = state.eat(0x3C /* < */);
      }
      if (state.eat(0x3D /* = */) || state.eat(0x21 /* ! */)) {
        this.regexp_disjunction(state);
        if (!state.eat(0x29 /* ) */)) {
          state.raise("Unterminated group");
        }
        state.lastAssertionIsQuantifiable = !lookbehind;
        return true
      }
    }

    state.pos = start;
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Quantifier
  pp$1.regexp_eatQuantifier = function(state, noError) {
    if ( noError === void 0 ) noError = false;

    if (this.regexp_eatQuantifierPrefix(state, noError)) {
      state.eat(0x3F /* ? */);
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-QuantifierPrefix
  pp$1.regexp_eatQuantifierPrefix = function(state, noError) {
    return (
      state.eat(0x2A /* * */) ||
      state.eat(0x2B /* + */) ||
      state.eat(0x3F /* ? */) ||
      this.regexp_eatBracedQuantifier(state, noError)
    )
  };
  pp$1.regexp_eatBracedQuantifier = function(state, noError) {
    var start = state.pos;
    if (state.eat(0x7B /* { */)) {
      var min = 0, max = -1;
      if (this.regexp_eatDecimalDigits(state)) {
        min = state.lastIntValue;
        if (state.eat(0x2C /* , */) && this.regexp_eatDecimalDigits(state)) {
          max = state.lastIntValue;
        }
        if (state.eat(0x7D /* } */)) {
          // SyntaxError in https://www.ecma-international.org/ecma-262/8.0/#sec-term
          if (max !== -1 && max < min && !noError) {
            state.raise("numbers out of order in {} quantifier");
          }
          return true
        }
      }
      if (state.switchU && !noError) {
        state.raise("Incomplete quantifier");
      }
      state.pos = start;
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Atom
  pp$1.regexp_eatAtom = function(state) {
    return (
      this.regexp_eatPatternCharacters(state) ||
      state.eat(0x2E /* . */) ||
      this.regexp_eatReverseSolidusAtomEscape(state) ||
      this.regexp_eatCharacterClass(state) ||
      this.regexp_eatUncapturingGroup(state) ||
      this.regexp_eatCapturingGroup(state)
    )
  };
  pp$1.regexp_eatReverseSolidusAtomEscape = function(state) {
    var start = state.pos;
    if (state.eat(0x5C /* \ */)) {
      if (this.regexp_eatAtomEscape(state)) {
        return true
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatUncapturingGroup = function(state) {
    var start = state.pos;
    if (state.eat(0x28 /* ( */)) {
      if (state.eat(0x3F /* ? */)) {
        if (this.options.ecmaVersion >= 16) {
          var addModifiers = this.regexp_eatModifiers(state);
          var hasHyphen = state.eat(0x2D /* - */);
          if (addModifiers || hasHyphen) {
            for (var i = 0; i < addModifiers.length; i++) {
              var modifier = addModifiers.charAt(i);
              if (addModifiers.indexOf(modifier, i + 1) > -1) {
                state.raise("Duplicate regular expression modifiers");
              }
            }
            if (hasHyphen) {
              var removeModifiers = this.regexp_eatModifiers(state);
              if (!addModifiers && !removeModifiers && state.current() === 0x3A /* : */) {
                state.raise("Invalid regular expression modifiers");
              }
              for (var i$1 = 0; i$1 < removeModifiers.length; i$1++) {
                var modifier$1 = removeModifiers.charAt(i$1);
                if (
                  removeModifiers.indexOf(modifier$1, i$1 + 1) > -1 ||
                  addModifiers.indexOf(modifier$1) > -1
                ) {
                  state.raise("Duplicate regular expression modifiers");
                }
              }
            }
          }
        }
        if (state.eat(0x3A /* : */)) {
          this.regexp_disjunction(state);
          if (state.eat(0x29 /* ) */)) {
            return true
          }
          state.raise("Unterminated group");
        }
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatCapturingGroup = function(state) {
    if (state.eat(0x28 /* ( */)) {
      if (this.options.ecmaVersion >= 9) {
        this.regexp_groupSpecifier(state);
      } else if (state.current() === 0x3F /* ? */) {
        state.raise("Invalid group");
      }
      this.regexp_disjunction(state);
      if (state.eat(0x29 /* ) */)) {
        state.numCapturingParens += 1;
        return true
      }
      state.raise("Unterminated group");
    }
    return false
  };
  // RegularExpressionModifiers ::
  //   [empty]
  //   RegularExpressionModifiers RegularExpressionModifier
  pp$1.regexp_eatModifiers = function(state) {
    var modifiers = "";
    var ch = 0;
    while ((ch = state.current()) !== -1 && isRegularExpressionModifier(ch)) {
      modifiers += codePointToString(ch);
      state.advance();
    }
    return modifiers
  };
  // RegularExpressionModifier :: one of
  //   `i` `m` `s`
  function isRegularExpressionModifier(ch) {
    return ch === 0x69 /* i */ || ch === 0x6d /* m */ || ch === 0x73 /* s */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ExtendedAtom
  pp$1.regexp_eatExtendedAtom = function(state) {
    return (
      state.eat(0x2E /* . */) ||
      this.regexp_eatReverseSolidusAtomEscape(state) ||
      this.regexp_eatCharacterClass(state) ||
      this.regexp_eatUncapturingGroup(state) ||
      this.regexp_eatCapturingGroup(state) ||
      this.regexp_eatInvalidBracedQuantifier(state) ||
      this.regexp_eatExtendedPatternCharacter(state)
    )
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-InvalidBracedQuantifier
  pp$1.regexp_eatInvalidBracedQuantifier = function(state) {
    if (this.regexp_eatBracedQuantifier(state, true)) {
      state.raise("Nothing to repeat");
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-SyntaxCharacter
  pp$1.regexp_eatSyntaxCharacter = function(state) {
    var ch = state.current();
    if (isSyntaxCharacter(ch)) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }
    return false
  };
  function isSyntaxCharacter(ch) {
    return (
      ch === 0x24 /* $ */ ||
      ch >= 0x28 /* ( */ && ch <= 0x2B /* + */ ||
      ch === 0x2E /* . */ ||
      ch === 0x3F /* ? */ ||
      ch >= 0x5B /* [ */ && ch <= 0x5E /* ^ */ ||
      ch >= 0x7B /* { */ && ch <= 0x7D /* } */
    )
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-PatternCharacter
  // But eat eager.
  pp$1.regexp_eatPatternCharacters = function(state) {
    var start = state.pos;
    var ch = 0;
    while ((ch = state.current()) !== -1 && !isSyntaxCharacter(ch)) {
      state.advance();
    }
    return state.pos !== start
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ExtendedPatternCharacter
  pp$1.regexp_eatExtendedPatternCharacter = function(state) {
    var ch = state.current();
    if (
      ch !== -1 &&
      ch !== 0x24 /* $ */ &&
      !(ch >= 0x28 /* ( */ && ch <= 0x2B /* + */) &&
      ch !== 0x2E /* . */ &&
      ch !== 0x3F /* ? */ &&
      ch !== 0x5B /* [ */ &&
      ch !== 0x5E /* ^ */ &&
      ch !== 0x7C /* | */
    ) {
      state.advance();
      return true
    }
    return false
  };

  // GroupSpecifier ::
  //   [empty]
  //   `?` GroupName
  pp$1.regexp_groupSpecifier = function(state) {
    if (state.eat(0x3F /* ? */)) {
      if (!this.regexp_eatGroupName(state)) { state.raise("Invalid group"); }
      var trackDisjunction = this.options.ecmaVersion >= 16;
      var known = state.groupNames[state.lastStringValue];
      if (known) {
        if (trackDisjunction) {
          for (var i = 0, list = known; i < list.length; i += 1) {
            var altID = list[i];

            if (!altID.separatedFrom(state.branchID))
              { state.raise("Duplicate capture group name"); }
          }
        } else {
          state.raise("Duplicate capture group name");
        }
      }
      if (trackDisjunction) {
        (known || (state.groupNames[state.lastStringValue] = [])).push(state.branchID);
      } else {
        state.groupNames[state.lastStringValue] = true;
      }
    }
  };

  // GroupName ::
  //   `<` RegExpIdentifierName `>`
  // Note: this updates `state.lastStringValue` property with the eaten name.
  pp$1.regexp_eatGroupName = function(state) {
    state.lastStringValue = "";
    if (state.eat(0x3C /* < */)) {
      if (this.regexp_eatRegExpIdentifierName(state) && state.eat(0x3E /* > */)) {
        return true
      }
      state.raise("Invalid capture group name");
    }
    return false
  };

  // RegExpIdentifierName ::
  //   RegExpIdentifierStart
  //   RegExpIdentifierName RegExpIdentifierPart
  // Note: this updates `state.lastStringValue` property with the eaten name.
  pp$1.regexp_eatRegExpIdentifierName = function(state) {
    state.lastStringValue = "";
    if (this.regexp_eatRegExpIdentifierStart(state)) {
      state.lastStringValue += codePointToString(state.lastIntValue);
      while (this.regexp_eatRegExpIdentifierPart(state)) {
        state.lastStringValue += codePointToString(state.lastIntValue);
      }
      return true
    }
    return false
  };

  // RegExpIdentifierStart ::
  //   UnicodeIDStart
  //   `$`
  //   `_`
  //   `\` RegExpUnicodeEscapeSequence[+U]
  pp$1.regexp_eatRegExpIdentifierStart = function(state) {
    var start = state.pos;
    var forceU = this.options.ecmaVersion >= 11;
    var ch = state.current(forceU);
    state.advance(forceU);

    if (ch === 0x5C /* \ */ && this.regexp_eatRegExpUnicodeEscapeSequence(state, forceU)) {
      ch = state.lastIntValue;
    }
    if (isRegExpIdentifierStart(ch)) {
      state.lastIntValue = ch;
      return true
    }

    state.pos = start;
    return false
  };
  function isRegExpIdentifierStart(ch) {
    return isIdentifierStart(ch, true) || ch === 0x24 /* $ */ || ch === 0x5F /* _ */
  }

  // RegExpIdentifierPart ::
  //   UnicodeIDContinue
  //   `$`
  //   `_`
  //   `\` RegExpUnicodeEscapeSequence[+U]
  //   <ZWNJ>
  //   <ZWJ>
  pp$1.regexp_eatRegExpIdentifierPart = function(state) {
    var start = state.pos;
    var forceU = this.options.ecmaVersion >= 11;
    var ch = state.current(forceU);
    state.advance(forceU);

    if (ch === 0x5C /* \ */ && this.regexp_eatRegExpUnicodeEscapeSequence(state, forceU)) {
      ch = state.lastIntValue;
    }
    if (isRegExpIdentifierPart(ch)) {
      state.lastIntValue = ch;
      return true
    }

    state.pos = start;
    return false
  };
  function isRegExpIdentifierPart(ch) {
    return isIdentifierChar(ch, true) || ch === 0x24 /* $ */ || ch === 0x5F /* _ */ || ch === 0x200C /* <ZWNJ> */ || ch === 0x200D /* <ZWJ> */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-AtomEscape
  pp$1.regexp_eatAtomEscape = function(state) {
    if (
      this.regexp_eatBackReference(state) ||
      this.regexp_eatCharacterClassEscape(state) ||
      this.regexp_eatCharacterEscape(state) ||
      (state.switchN && this.regexp_eatKGroupName(state))
    ) {
      return true
    }
    if (state.switchU) {
      // Make the same message as V8.
      if (state.current() === 0x63 /* c */) {
        state.raise("Invalid unicode escape");
      }
      state.raise("Invalid escape");
    }
    return false
  };
  pp$1.regexp_eatBackReference = function(state) {
    var start = state.pos;
    if (this.regexp_eatDecimalEscape(state)) {
      var n = state.lastIntValue;
      if (state.switchU) {
        // For SyntaxError in https://www.ecma-international.org/ecma-262/8.0/#sec-atomescape
        if (n > state.maxBackReference) {
          state.maxBackReference = n;
        }
        return true
      }
      if (n <= state.numCapturingParens) {
        return true
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatKGroupName = function(state) {
    if (state.eat(0x6B /* k */)) {
      if (this.regexp_eatGroupName(state)) {
        state.backReferenceNames.push(state.lastStringValue);
        return true
      }
      state.raise("Invalid named reference");
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-CharacterEscape
  pp$1.regexp_eatCharacterEscape = function(state) {
    return (
      this.regexp_eatControlEscape(state) ||
      this.regexp_eatCControlLetter(state) ||
      this.regexp_eatZero(state) ||
      this.regexp_eatHexEscapeSequence(state) ||
      this.regexp_eatRegExpUnicodeEscapeSequence(state, false) ||
      (!state.switchU && this.regexp_eatLegacyOctalEscapeSequence(state)) ||
      this.regexp_eatIdentityEscape(state)
    )
  };
  pp$1.regexp_eatCControlLetter = function(state) {
    var start = state.pos;
    if (state.eat(0x63 /* c */)) {
      if (this.regexp_eatControlLetter(state)) {
        return true
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatZero = function(state) {
    if (state.current() === 0x30 /* 0 */ && !isDecimalDigit(state.lookahead())) {
      state.lastIntValue = 0;
      state.advance();
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-ControlEscape
  pp$1.regexp_eatControlEscape = function(state) {
    var ch = state.current();
    if (ch === 0x74 /* t */) {
      state.lastIntValue = 0x09; /* \t */
      state.advance();
      return true
    }
    if (ch === 0x6E /* n */) {
      state.lastIntValue = 0x0A; /* \n */
      state.advance();
      return true
    }
    if (ch === 0x76 /* v */) {
      state.lastIntValue = 0x0B; /* \v */
      state.advance();
      return true
    }
    if (ch === 0x66 /* f */) {
      state.lastIntValue = 0x0C; /* \f */
      state.advance();
      return true
    }
    if (ch === 0x72 /* r */) {
      state.lastIntValue = 0x0D; /* \r */
      state.advance();
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-ControlLetter
  pp$1.regexp_eatControlLetter = function(state) {
    var ch = state.current();
    if (isControlLetter(ch)) {
      state.lastIntValue = ch % 0x20;
      state.advance();
      return true
    }
    return false
  };
  function isControlLetter(ch) {
    return (
      (ch >= 0x41 /* A */ && ch <= 0x5A /* Z */) ||
      (ch >= 0x61 /* a */ && ch <= 0x7A /* z */)
    )
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-RegExpUnicodeEscapeSequence
  pp$1.regexp_eatRegExpUnicodeEscapeSequence = function(state, forceU) {
    if ( forceU === void 0 ) forceU = false;

    var start = state.pos;
    var switchU = forceU || state.switchU;

    if (state.eat(0x75 /* u */)) {
      if (this.regexp_eatFixedHexDigits(state, 4)) {
        var lead = state.lastIntValue;
        if (switchU && lead >= 0xD800 && lead <= 0xDBFF) {
          var leadSurrogateEnd = state.pos;
          if (state.eat(0x5C /* \ */) && state.eat(0x75 /* u */) && this.regexp_eatFixedHexDigits(state, 4)) {
            var trail = state.lastIntValue;
            if (trail >= 0xDC00 && trail <= 0xDFFF) {
              state.lastIntValue = (lead - 0xD800) * 0x400 + (trail - 0xDC00) + 0x10000;
              return true
            }
          }
          state.pos = leadSurrogateEnd;
          state.lastIntValue = lead;
        }
        return true
      }
      if (
        switchU &&
        state.eat(0x7B /* { */) &&
        this.regexp_eatHexDigits(state) &&
        state.eat(0x7D /* } */) &&
        isValidUnicode(state.lastIntValue)
      ) {
        return true
      }
      if (switchU) {
        state.raise("Invalid unicode escape");
      }
      state.pos = start;
    }

    return false
  };
  function isValidUnicode(ch) {
    return ch >= 0 && ch <= 0x10FFFF
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-IdentityEscape
  pp$1.regexp_eatIdentityEscape = function(state) {
    if (state.switchU) {
      if (this.regexp_eatSyntaxCharacter(state)) {
        return true
      }
      if (state.eat(0x2F /* / */)) {
        state.lastIntValue = 0x2F; /* / */
        return true
      }
      return false
    }

    var ch = state.current();
    if (ch !== 0x63 /* c */ && (!state.switchN || ch !== 0x6B /* k */)) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }

    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-DecimalEscape
  pp$1.regexp_eatDecimalEscape = function(state) {
    state.lastIntValue = 0;
    var ch = state.current();
    if (ch >= 0x31 /* 1 */ && ch <= 0x39 /* 9 */) {
      do {
        state.lastIntValue = 10 * state.lastIntValue + (ch - 0x30 /* 0 */);
        state.advance();
      } while ((ch = state.current()) >= 0x30 /* 0 */ && ch <= 0x39 /* 9 */)
      return true
    }
    return false
  };

  // Return values used by character set parsing methods, needed to
  // forbid negation of sets that can match strings.
  var CharSetNone = 0; // Nothing parsed
  var CharSetOk = 1; // Construct parsed, cannot contain strings
  var CharSetString = 2; // Construct parsed, can contain strings

  // https://www.ecma-international.org/ecma-262/8.0/#prod-CharacterClassEscape
  pp$1.regexp_eatCharacterClassEscape = function(state) {
    var ch = state.current();

    if (isCharacterClassEscape(ch)) {
      state.lastIntValue = -1;
      state.advance();
      return CharSetOk
    }

    var negate = false;
    if (
      state.switchU &&
      this.options.ecmaVersion >= 9 &&
      ((negate = ch === 0x50 /* P */) || ch === 0x70 /* p */)
    ) {
      state.lastIntValue = -1;
      state.advance();
      var result;
      if (
        state.eat(0x7B /* { */) &&
        (result = this.regexp_eatUnicodePropertyValueExpression(state)) &&
        state.eat(0x7D /* } */)
      ) {
        if (negate && result === CharSetString) { state.raise("Invalid property name"); }
        return result
      }
      state.raise("Invalid property name");
    }

    return CharSetNone
  };

  function isCharacterClassEscape(ch) {
    return (
      ch === 0x64 /* d */ ||
      ch === 0x44 /* D */ ||
      ch === 0x73 /* s */ ||
      ch === 0x53 /* S */ ||
      ch === 0x77 /* w */ ||
      ch === 0x57 /* W */
    )
  }

  // UnicodePropertyValueExpression ::
  //   UnicodePropertyName `=` UnicodePropertyValue
  //   LoneUnicodePropertyNameOrValue
  pp$1.regexp_eatUnicodePropertyValueExpression = function(state) {
    var start = state.pos;

    // UnicodePropertyName `=` UnicodePropertyValue
    if (this.regexp_eatUnicodePropertyName(state) && state.eat(0x3D /* = */)) {
      var name = state.lastStringValue;
      if (this.regexp_eatUnicodePropertyValue(state)) {
        var value = state.lastStringValue;
        this.regexp_validateUnicodePropertyNameAndValue(state, name, value);
        return CharSetOk
      }
    }
    state.pos = start;

    // LoneUnicodePropertyNameOrValue
    if (this.regexp_eatLoneUnicodePropertyNameOrValue(state)) {
      var nameOrValue = state.lastStringValue;
      return this.regexp_validateUnicodePropertyNameOrValue(state, nameOrValue)
    }
    return CharSetNone
  };

  pp$1.regexp_validateUnicodePropertyNameAndValue = function(state, name, value) {
    if (!hasOwn(state.unicodeProperties.nonBinary, name))
      { state.raise("Invalid property name"); }
    if (!state.unicodeProperties.nonBinary[name].test(value))
      { state.raise("Invalid property value"); }
  };

  pp$1.regexp_validateUnicodePropertyNameOrValue = function(state, nameOrValue) {
    if (state.unicodeProperties.binary.test(nameOrValue)) { return CharSetOk }
    if (state.switchV && state.unicodeProperties.binaryOfStrings.test(nameOrValue)) { return CharSetString }
    state.raise("Invalid property name");
  };

  // UnicodePropertyName ::
  //   UnicodePropertyNameCharacters
  pp$1.regexp_eatUnicodePropertyName = function(state) {
    var ch = 0;
    state.lastStringValue = "";
    while (isUnicodePropertyNameCharacter(ch = state.current())) {
      state.lastStringValue += codePointToString(ch);
      state.advance();
    }
    return state.lastStringValue !== ""
  };

  function isUnicodePropertyNameCharacter(ch) {
    return isControlLetter(ch) || ch === 0x5F /* _ */
  }

  // UnicodePropertyValue ::
  //   UnicodePropertyValueCharacters
  pp$1.regexp_eatUnicodePropertyValue = function(state) {
    var ch = 0;
    state.lastStringValue = "";
    while (isUnicodePropertyValueCharacter(ch = state.current())) {
      state.lastStringValue += codePointToString(ch);
      state.advance();
    }
    return state.lastStringValue !== ""
  };
  function isUnicodePropertyValueCharacter(ch) {
    return isUnicodePropertyNameCharacter(ch) || isDecimalDigit(ch)
  }

  // LoneUnicodePropertyNameOrValue ::
  //   UnicodePropertyValueCharacters
  pp$1.regexp_eatLoneUnicodePropertyNameOrValue = function(state) {
    return this.regexp_eatUnicodePropertyValue(state)
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-CharacterClass
  pp$1.regexp_eatCharacterClass = function(state) {
    if (state.eat(0x5B /* [ */)) {
      var negate = state.eat(0x5E /* ^ */);
      var result = this.regexp_classContents(state);
      if (!state.eat(0x5D /* ] */))
        { state.raise("Unterminated character class"); }
      if (negate && result === CharSetString)
        { state.raise("Negated character class may contain strings"); }
      return true
    }
    return false
  };

  // https://tc39.es/ecma262/#prod-ClassContents
  // https://www.ecma-international.org/ecma-262/8.0/#prod-ClassRanges
  pp$1.regexp_classContents = function(state) {
    if (state.current() === 0x5D /* ] */) { return CharSetOk }
    if (state.switchV) { return this.regexp_classSetExpression(state) }
    this.regexp_nonEmptyClassRanges(state);
    return CharSetOk
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-NonemptyClassRanges
  // https://www.ecma-international.org/ecma-262/8.0/#prod-NonemptyClassRangesNoDash
  pp$1.regexp_nonEmptyClassRanges = function(state) {
    while (this.regexp_eatClassAtom(state)) {
      var left = state.lastIntValue;
      if (state.eat(0x2D /* - */) && this.regexp_eatClassAtom(state)) {
        var right = state.lastIntValue;
        if (state.switchU && (left === -1 || right === -1)) {
          state.raise("Invalid character class");
        }
        if (left !== -1 && right !== -1 && left > right) {
          state.raise("Range out of order in character class");
        }
      }
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-ClassAtom
  // https://www.ecma-international.org/ecma-262/8.0/#prod-ClassAtomNoDash
  pp$1.regexp_eatClassAtom = function(state) {
    var start = state.pos;

    if (state.eat(0x5C /* \ */)) {
      if (this.regexp_eatClassEscape(state)) {
        return true
      }
      if (state.switchU) {
        // Make the same message as V8.
        var ch$1 = state.current();
        if (ch$1 === 0x63 /* c */ || isOctalDigit(ch$1)) {
          state.raise("Invalid class escape");
        }
        state.raise("Invalid escape");
      }
      state.pos = start;
    }

    var ch = state.current();
    if (ch !== 0x5D /* ] */) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }

    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ClassEscape
  pp$1.regexp_eatClassEscape = function(state) {
    var start = state.pos;

    if (state.eat(0x62 /* b */)) {
      state.lastIntValue = 0x08; /* <BS> */
      return true
    }

    if (state.switchU && state.eat(0x2D /* - */)) {
      state.lastIntValue = 0x2D; /* - */
      return true
    }

    if (!state.switchU && state.eat(0x63 /* c */)) {
      if (this.regexp_eatClassControlLetter(state)) {
        return true
      }
      state.pos = start;
    }

    return (
      this.regexp_eatCharacterClassEscape(state) ||
      this.regexp_eatCharacterEscape(state)
    )
  };

  // https://tc39.es/ecma262/#prod-ClassSetExpression
  // https://tc39.es/ecma262/#prod-ClassUnion
  // https://tc39.es/ecma262/#prod-ClassIntersection
  // https://tc39.es/ecma262/#prod-ClassSubtraction
  pp$1.regexp_classSetExpression = function(state) {
    var result = CharSetOk, subResult;
    if (this.regexp_eatClassSetRange(state)) ; else if (subResult = this.regexp_eatClassSetOperand(state)) {
      if (subResult === CharSetString) { result = CharSetString; }
      // https://tc39.es/ecma262/#prod-ClassIntersection
      var start = state.pos;
      while (state.eatChars([0x26, 0x26] /* && */)) {
        if (
          state.current() !== 0x26 /* & */ &&
          (subResult = this.regexp_eatClassSetOperand(state))
        ) {
          if (subResult !== CharSetString) { result = CharSetOk; }
          continue
        }
        state.raise("Invalid character in character class");
      }
      if (start !== state.pos) { return result }
      // https://tc39.es/ecma262/#prod-ClassSubtraction
      while (state.eatChars([0x2D, 0x2D] /* -- */)) {
        if (this.regexp_eatClassSetOperand(state)) { continue }
        state.raise("Invalid character in character class");
      }
      if (start !== state.pos) { return result }
    } else {
      state.raise("Invalid character in character class");
    }
    // https://tc39.es/ecma262/#prod-ClassUnion
    for (;;) {
      if (this.regexp_eatClassSetRange(state)) { continue }
      subResult = this.regexp_eatClassSetOperand(state);
      if (!subResult) { return result }
      if (subResult === CharSetString) { result = CharSetString; }
    }
  };

  // https://tc39.es/ecma262/#prod-ClassSetRange
  pp$1.regexp_eatClassSetRange = function(state) {
    var start = state.pos;
    if (this.regexp_eatClassSetCharacter(state)) {
      var left = state.lastIntValue;
      if (state.eat(0x2D /* - */) && this.regexp_eatClassSetCharacter(state)) {
        var right = state.lastIntValue;
        if (left !== -1 && right !== -1 && left > right) {
          state.raise("Range out of order in character class");
        }
        return true
      }
      state.pos = start;
    }
    return false
  };

  // https://tc39.es/ecma262/#prod-ClassSetOperand
  pp$1.regexp_eatClassSetOperand = function(state) {
    if (this.regexp_eatClassSetCharacter(state)) { return CharSetOk }
    return this.regexp_eatClassStringDisjunction(state) || this.regexp_eatNestedClass(state)
  };

  // https://tc39.es/ecma262/#prod-NestedClass
  pp$1.regexp_eatNestedClass = function(state) {
    var start = state.pos;
    if (state.eat(0x5B /* [ */)) {
      var negate = state.eat(0x5E /* ^ */);
      var result = this.regexp_classContents(state);
      if (state.eat(0x5D /* ] */)) {
        if (negate && result === CharSetString) {
          state.raise("Negated character class may contain strings");
        }
        return result
      }
      state.pos = start;
    }
    if (state.eat(0x5C /* \ */)) {
      var result$1 = this.regexp_eatCharacterClassEscape(state);
      if (result$1) {
        return result$1
      }
      state.pos = start;
    }
    return null
  };

  // https://tc39.es/ecma262/#prod-ClassStringDisjunction
  pp$1.regexp_eatClassStringDisjunction = function(state) {
    var start = state.pos;
    if (state.eatChars([0x5C, 0x71] /* \q */)) {
      if (state.eat(0x7B /* { */)) {
        var result = this.regexp_classStringDisjunctionContents(state);
        if (state.eat(0x7D /* } */)) {
          return result
        }
      } else {
        // Make the same message as V8.
        state.raise("Invalid escape");
      }
      state.pos = start;
    }
    return null
  };

  // https://tc39.es/ecma262/#prod-ClassStringDisjunctionContents
  pp$1.regexp_classStringDisjunctionContents = function(state) {
    var result = this.regexp_classString(state);
    while (state.eat(0x7C /* | */)) {
      if (this.regexp_classString(state) === CharSetString) { result = CharSetString; }
    }
    return result
  };

  // https://tc39.es/ecma262/#prod-ClassString
  // https://tc39.es/ecma262/#prod-NonEmptyClassString
  pp$1.regexp_classString = function(state) {
    var count = 0;
    while (this.regexp_eatClassSetCharacter(state)) { count++; }
    return count === 1 ? CharSetOk : CharSetString
  };

  // https://tc39.es/ecma262/#prod-ClassSetCharacter
  pp$1.regexp_eatClassSetCharacter = function(state) {
    var start = state.pos;
    if (state.eat(0x5C /* \ */)) {
      if (
        this.regexp_eatCharacterEscape(state) ||
        this.regexp_eatClassSetReservedPunctuator(state)
      ) {
        return true
      }
      if (state.eat(0x62 /* b */)) {
        state.lastIntValue = 0x08; /* <BS> */
        return true
      }
      state.pos = start;
      return false
    }
    var ch = state.current();
    if (ch < 0 || ch === state.lookahead() && isClassSetReservedDoublePunctuatorCharacter(ch)) { return false }
    if (isClassSetSyntaxCharacter(ch)) { return false }
    state.advance();
    state.lastIntValue = ch;
    return true
  };

  // https://tc39.es/ecma262/#prod-ClassSetReservedDoublePunctuator
  function isClassSetReservedDoublePunctuatorCharacter(ch) {
    return (
      ch === 0x21 /* ! */ ||
      ch >= 0x23 /* # */ && ch <= 0x26 /* & */ ||
      ch >= 0x2A /* * */ && ch <= 0x2C /* , */ ||
      ch === 0x2E /* . */ ||
      ch >= 0x3A /* : */ && ch <= 0x40 /* @ */ ||
      ch === 0x5E /* ^ */ ||
      ch === 0x60 /* ` */ ||
      ch === 0x7E /* ~ */
    )
  }

  // https://tc39.es/ecma262/#prod-ClassSetSyntaxCharacter
  function isClassSetSyntaxCharacter(ch) {
    return (
      ch === 0x28 /* ( */ ||
      ch === 0x29 /* ) */ ||
      ch === 0x2D /* - */ ||
      ch === 0x2F /* / */ ||
      ch >= 0x5B /* [ */ && ch <= 0x5D /* ] */ ||
      ch >= 0x7B /* { */ && ch <= 0x7D /* } */
    )
  }

  // https://tc39.es/ecma262/#prod-ClassSetReservedPunctuator
  pp$1.regexp_eatClassSetReservedPunctuator = function(state) {
    var ch = state.current();
    if (isClassSetReservedPunctuator(ch)) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }
    return false
  };

  // https://tc39.es/ecma262/#prod-ClassSetReservedPunctuator
  function isClassSetReservedPunctuator(ch) {
    return (
      ch === 0x21 /* ! */ ||
      ch === 0x23 /* # */ ||
      ch === 0x25 /* % */ ||
      ch === 0x26 /* & */ ||
      ch === 0x2C /* , */ ||
      ch === 0x2D /* - */ ||
      ch >= 0x3A /* : */ && ch <= 0x3E /* > */ ||
      ch === 0x40 /* @ */ ||
      ch === 0x60 /* ` */ ||
      ch === 0x7E /* ~ */
    )
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ClassControlLetter
  pp$1.regexp_eatClassControlLetter = function(state) {
    var ch = state.current();
    if (isDecimalDigit(ch) || ch === 0x5F /* _ */) {
      state.lastIntValue = ch % 0x20;
      state.advance();
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-HexEscapeSequence
  pp$1.regexp_eatHexEscapeSequence = function(state) {
    var start = state.pos;
    if (state.eat(0x78 /* x */)) {
      if (this.regexp_eatFixedHexDigits(state, 2)) {
        return true
      }
      if (state.switchU) {
        state.raise("Invalid escape");
      }
      state.pos = start;
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-DecimalDigits
  pp$1.regexp_eatDecimalDigits = function(state) {
    var start = state.pos;
    var ch = 0;
    state.lastIntValue = 0;
    while (isDecimalDigit(ch = state.current())) {
      state.lastIntValue = 10 * state.lastIntValue + (ch - 0x30 /* 0 */);
      state.advance();
    }
    return state.pos !== start
  };
  function isDecimalDigit(ch) {
    return ch >= 0x30 /* 0 */ && ch <= 0x39 /* 9 */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-HexDigits
  pp$1.regexp_eatHexDigits = function(state) {
    var start = state.pos;
    var ch = 0;
    state.lastIntValue = 0;
    while (isHexDigit(ch = state.current())) {
      state.lastIntValue = 16 * state.lastIntValue + hexToInt(ch);
      state.advance();
    }
    return state.pos !== start
  };
  function isHexDigit(ch) {
    return (
      (ch >= 0x30 /* 0 */ && ch <= 0x39 /* 9 */) ||
      (ch >= 0x41 /* A */ && ch <= 0x46 /* F */) ||
      (ch >= 0x61 /* a */ && ch <= 0x66 /* f */)
    )
  }
  function hexToInt(ch) {
    if (ch >= 0x41 /* A */ && ch <= 0x46 /* F */) {
      return 10 + (ch - 0x41 /* A */)
    }
    if (ch >= 0x61 /* a */ && ch <= 0x66 /* f */) {
      return 10 + (ch - 0x61 /* a */)
    }
    return ch - 0x30 /* 0 */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-LegacyOctalEscapeSequence
  // Allows only 0-377(octal) i.e. 0-255(decimal).
  pp$1.regexp_eatLegacyOctalEscapeSequence = function(state) {
    if (this.regexp_eatOctalDigit(state)) {
      var n1 = state.lastIntValue;
      if (this.regexp_eatOctalDigit(state)) {
        var n2 = state.lastIntValue;
        if (n1 <= 3 && this.regexp_eatOctalDigit(state)) {
          state.lastIntValue = n1 * 64 + n2 * 8 + state.lastIntValue;
        } else {
          state.lastIntValue = n1 * 8 + n2;
        }
      } else {
        state.lastIntValue = n1;
      }
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-OctalDigit
  pp$1.regexp_eatOctalDigit = function(state) {
    var ch = state.current();
    if (isOctalDigit(ch)) {
      state.lastIntValue = ch - 0x30; /* 0 */
      state.advance();
      return true
    }
    state.lastIntValue = 0;
    return false
  };
  function isOctalDigit(ch) {
    return ch >= 0x30 /* 0 */ && ch <= 0x37 /* 7 */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Hex4Digits
  // https://www.ecma-international.org/ecma-262/8.0/#prod-HexDigit
  // And HexDigit HexDigit in https://www.ecma-international.org/ecma-262/8.0/#prod-HexEscapeSequence
  pp$1.regexp_eatFixedHexDigits = function(state, length) {
    var start = state.pos;
    state.lastIntValue = 0;
    for (var i = 0; i < length; ++i) {
      var ch = state.current();
      if (!isHexDigit(ch)) {
        state.pos = start;
        return false
      }
      state.lastIntValue = 16 * state.lastIntValue + hexToInt(ch);
      state.advance();
    }
    return true
  };

  // Object type used to represent tokens. Note that normally, tokens
  // simply exist as properties on the parser object. This is only
  // used for the onToken callback and the external tokenizer.

  var Token = function Token(p) {
    this.type = p.type;
    this.value = p.value;
    this.start = p.start;
    this.end = p.end;
    if (p.options.locations)
      { this.loc = new SourceLocation(p, p.startLoc, p.endLoc); }
    if (p.options.ranges)
      { this.range = [p.start, p.end]; }
  };

  // ## Tokenizer

  var pp = Parser.prototype;

  // Move to the next token

  pp.next = function(ignoreEscapeSequenceInKeyword) {
    if (!ignoreEscapeSequenceInKeyword && this.type.keyword && this.containsEsc)
      { this.raiseRecoverable(this.start, "Escape sequence in keyword " + this.type.keyword); }
    if (this.options.onToken)
      { this.options.onToken(new Token(this)); }

    this.lastTokEnd = this.end;
    this.lastTokStart = this.start;
    this.lastTokEndLoc = this.endLoc;
    this.lastTokStartLoc = this.startLoc;
    this.nextToken();
  };

  pp.getToken = function() {
    this.next();
    return new Token(this)
  };

  // If we're in an ES6 environment, make parsers iterable
  if (typeof Symbol !== "undefined")
    { pp[Symbol.iterator] = function() {
      var this$1$1 = this;

      return {
        next: function () {
          var token = this$1$1.getToken();
          return {
            done: token.type === types$1.eof,
            value: token
          }
        }
      }
    }; }

  // Toggle strict mode. Re-reads the next number or string to please
  // pedantic tests (`"use strict"; 010;` should fail).

  // Read a single token, updating the parser object's token-related
  // properties.

  pp.nextToken = function() {
    var curContext = this.curContext();
    if (!curContext || !curContext.preserveSpace) { this.skipSpace(); }

    this.start = this.pos;
    if (this.options.locations) { this.startLoc = this.curPosition(); }
    if (this.pos >= this.input.length) { return this.finishToken(types$1.eof) }

    if (curContext.override) { return curContext.override(this) }
    else { this.readToken(this.fullCharCodeAtPos()); }
  };

  pp.readToken = function(code) {
    // Identifier or keyword. '\uXXXX' sequences are allowed in
    // identifiers, so '\' also dispatches to that.
    if (isIdentifierStart(code, this.options.ecmaVersion >= 6) || code === 92 /* '\' */)
      { return this.readWord() }

    return this.getTokenFromCode(code)
  };

  pp.fullCharCodeAtPos = function() {
    var code = this.input.charCodeAt(this.pos);
    if (code <= 0xd7ff || code >= 0xdc00) { return code }
    var next = this.input.charCodeAt(this.pos + 1);
    return next <= 0xdbff || next >= 0xe000 ? code : (code << 10) + next - 0x35fdc00
  };

  pp.skipBlockComment = function() {
    var startLoc = this.options.onComment && this.curPosition();
    var start = this.pos, end = this.input.indexOf("*/", this.pos += 2);
    if (end === -1) { this.raise(this.pos - 2, "Unterminated comment"); }
    this.pos = end + 2;
    if (this.options.locations) {
      for (var nextBreak = (void 0), pos = start; (nextBreak = nextLineBreak(this.input, pos, this.pos)) > -1;) {
        ++this.curLine;
        pos = this.lineStart = nextBreak;
      }
    }
    if (this.options.onComment)
      { this.options.onComment(true, this.input.slice(start + 2, end), start, this.pos,
                             startLoc, this.curPosition()); }
  };

  pp.skipLineComment = function(startSkip) {
    var start = this.pos;
    var startLoc = this.options.onComment && this.curPosition();
    var ch = this.input.charCodeAt(this.pos += startSkip);
    while (this.pos < this.input.length && !isNewLine(ch)) {
      ch = this.input.charCodeAt(++this.pos);
    }
    if (this.options.onComment)
      { this.options.onComment(false, this.input.slice(start + startSkip, this.pos), start, this.pos,
                             startLoc, this.curPosition()); }
  };

  // Called at the start of the parse and after every token. Skips
  // whitespace and comments, and.

  pp.skipSpace = function() {
    loop: while (this.pos < this.input.length) {
      var ch = this.input.charCodeAt(this.pos);
      switch (ch) {
      case 32: case 160: // ' '
        ++this.pos;
        break
      case 13:
        if (this.input.charCodeAt(this.pos + 1) === 10) {
          ++this.pos;
        }
      case 10: case 8232: case 8233:
        ++this.pos;
        if (this.options.locations) {
          ++this.curLine;
          this.lineStart = this.pos;
        }
        break
      case 47: // '/'
        switch (this.input.charCodeAt(this.pos + 1)) {
        case 42: // '*'
          this.skipBlockComment();
          break
        case 47:
          this.skipLineComment(2);
          break
        default:
          break loop
        }
        break
      default:
        if (ch > 8 && ch < 14 || ch >= 5760 && nonASCIIwhitespace.test(String.fromCharCode(ch))) {
          ++this.pos;
        } else {
          break loop
        }
      }
    }
  };

  // Called at the end of every token. Sets `end`, `val`, and
  // maintains `context` and `exprAllowed`, and skips the space after
  // the token, so that the next one's `start` will point at the
  // right position.

  pp.finishToken = function(type, val) {
    this.end = this.pos;
    if (this.options.locations) { this.endLoc = this.curPosition(); }
    var prevType = this.type;
    this.type = type;
    this.value = val;

    this.updateContext(prevType);
  };

  // ### Token reading

  // This is the function that is called to fetch the next token. It
  // is somewhat obscure, because it works in character codes rather
  // than characters, and because operator parsing has been inlined
  // into it.
  //
  // All in the name of speed.
  //
  pp.readToken_dot = function() {
    var next = this.input.charCodeAt(this.pos + 1);
    if (next >= 48 && next <= 57) { return this.readNumber(true) }
    var next2 = this.input.charCodeAt(this.pos + 2);
    if (this.options.ecmaVersion >= 6 && next === 46 && next2 === 46) { // 46 = dot '.'
      this.pos += 3;
      return this.finishToken(types$1.ellipsis)
    } else {
      ++this.pos;
      return this.finishToken(types$1.dot)
    }
  };

  pp.readToken_slash = function() { // '/'
    var next = this.input.charCodeAt(this.pos + 1);
    if (this.exprAllowed) { ++this.pos; return this.readRegexp() }
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(types$1.slash, 1)
  };

  pp.readToken_mult_modulo_exp = function(code) { // '%*'
    var next = this.input.charCodeAt(this.pos + 1);
    var size = 1;
    var tokentype = code === 42 ? types$1.star : types$1.modulo;

    // exponentiation operator ** and **=
    if (this.options.ecmaVersion >= 7 && code === 42 && next === 42) {
      ++size;
      tokentype = types$1.starstar;
      next = this.input.charCodeAt(this.pos + 2);
    }

    if (next === 61) { return this.finishOp(types$1.assign, size + 1) }
    return this.finishOp(tokentype, size)
  };

  pp.readToken_pipe_amp = function(code) { // '|&'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === code) {
      if (this.options.ecmaVersion >= 12) {
        var next2 = this.input.charCodeAt(this.pos + 2);
        if (next2 === 61) { return this.finishOp(types$1.assign, 3) }
      }
      return this.finishOp(code === 124 ? types$1.logicalOR : types$1.logicalAND, 2)
    }
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(code === 124 ? types$1.bitwiseOR : types$1.bitwiseAND, 1)
  };

  pp.readToken_caret = function() { // '^'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(types$1.bitwiseXOR, 1)
  };

  pp.readToken_plus_min = function(code) { // '+-'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === code) {
      if (next === 45 && !this.inModule && this.input.charCodeAt(this.pos + 2) === 62 &&
          (this.lastTokEnd === 0 || lineBreak.test(this.input.slice(this.lastTokEnd, this.pos)))) {
        // A `-->` line comment
        this.skipLineComment(3);
        this.skipSpace();
        return this.nextToken()
      }
      return this.finishOp(types$1.incDec, 2)
    }
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(types$1.plusMin, 1)
  };

  pp.readToken_lt_gt = function(code) { // '<>'
    var next = this.input.charCodeAt(this.pos + 1);
    var size = 1;
    if (next === code) {
      size = code === 62 && this.input.charCodeAt(this.pos + 2) === 62 ? 3 : 2;
      if (this.input.charCodeAt(this.pos + size) === 61) { return this.finishOp(types$1.assign, size + 1) }
      return this.finishOp(types$1.bitShift, size)
    }
    if (next === 33 && code === 60 && !this.inModule && this.input.charCodeAt(this.pos + 2) === 45 &&
        this.input.charCodeAt(this.pos + 3) === 45) {
      // `<!--`, an XML-style comment that should be interpreted as a line comment
      this.skipLineComment(4);
      this.skipSpace();
      return this.nextToken()
    }
    if (next === 61) { size = 2; }
    return this.finishOp(types$1.relational, size)
  };

  pp.readToken_eq_excl = function(code) { // '=!'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === 61) { return this.finishOp(types$1.equality, this.input.charCodeAt(this.pos + 2) === 61 ? 3 : 2) }
    if (code === 61 && next === 62 && this.options.ecmaVersion >= 6) { // '=>'
      this.pos += 2;
      return this.finishToken(types$1.arrow)
    }
    return this.finishOp(code === 61 ? types$1.eq : types$1.prefix, 1)
  };

  pp.readToken_question = function() { // '?'
    var ecmaVersion = this.options.ecmaVersion;
    if (ecmaVersion >= 11) {
      var next = this.input.charCodeAt(this.pos + 1);
      if (next === 46) {
        var next2 = this.input.charCodeAt(this.pos + 2);
        if (next2 < 48 || next2 > 57) { return this.finishOp(types$1.questionDot, 2) }
      }
      if (next === 63) {
        if (ecmaVersion >= 12) {
          var next2$1 = this.input.charCodeAt(this.pos + 2);
          if (next2$1 === 61) { return this.finishOp(types$1.assign, 3) }
        }
        return this.finishOp(types$1.coalesce, 2)
      }
    }
    return this.finishOp(types$1.question, 1)
  };

  pp.readToken_numberSign = function() { // '#'
    var ecmaVersion = this.options.ecmaVersion;
    var code = 35; // '#'
    if (ecmaVersion >= 13) {
      ++this.pos;
      code = this.fullCharCodeAtPos();
      if (isIdentifierStart(code, true) || code === 92 /* '\' */) {
        return this.finishToken(types$1.privateId, this.readWord1())
      }
    }

    this.raise(this.pos, "Unexpected character '" + codePointToString(code) + "'");
  };

  pp.getTokenFromCode = function(code) {
    switch (code) {
    // The interpretation of a dot depends on whether it is followed
    // by a digit or another two dots.
    case 46: // '.'
      return this.readToken_dot()

    // Punctuation tokens.
    case 40: ++this.pos; return this.finishToken(types$1.parenL)
    case 41: ++this.pos; return this.finishToken(types$1.parenR)
    case 59: ++this.pos; return this.finishToken(types$1.semi)
    case 44: ++this.pos; return this.finishToken(types$1.comma)
    case 91: ++this.pos; return this.finishToken(types$1.bracketL)
    case 93: ++this.pos; return this.finishToken(types$1.bracketR)
    case 123: ++this.pos; return this.finishToken(types$1.braceL)
    case 125: ++this.pos; return this.finishToken(types$1.braceR)
    case 58: ++this.pos; return this.finishToken(types$1.colon)

    case 96: // '`'
      if (this.options.ecmaVersion < 6) { break }
      ++this.pos;
      return this.finishToken(types$1.backQuote)

    case 48: // '0'
      var next = this.input.charCodeAt(this.pos + 1);
      if (next === 120 || next === 88) { return this.readRadixNumber(16) } // '0x', '0X' - hex number
      if (this.options.ecmaVersion >= 6) {
        if (next === 111 || next === 79) { return this.readRadixNumber(8) } // '0o', '0O' - octal number
        if (next === 98 || next === 66) { return this.readRadixNumber(2) } // '0b', '0B' - binary number
      }

    // Anything else beginning with a digit is an integer, octal
    // number, or float.
    case 49: case 50: case 51: case 52: case 53: case 54: case 55: case 56: case 57: // 1-9
      return this.readNumber(false)

    // Quotes produce strings.
    case 34: case 39: // '"', "'"
      return this.readString(code)

    // Operators are parsed inline in tiny state machines. '=' (61) is
    // often referred to. `finishOp` simply skips the amount of
    // characters it is given as second argument, and returns a token
    // of the type given by its first argument.
    case 47: // '/'
      return this.readToken_slash()

    case 37: case 42: // '%*'
      return this.readToken_mult_modulo_exp(code)

    case 124: case 38: // '|&'
      return this.readToken_pipe_amp(code)

    case 94: // '^'
      return this.readToken_caret()

    case 43: case 45: // '+-'
      return this.readToken_plus_min(code)

    case 60: case 62: // '<>'
      return this.readToken_lt_gt(code)

    case 61: case 33: // '=!'
      return this.readToken_eq_excl(code)

    case 63: // '?'
      return this.readToken_question()

    case 126: // '~'
      return this.finishOp(types$1.prefix, 1)

    case 35: // '#'
      return this.readToken_numberSign()
    }

    this.raise(this.pos, "Unexpected character '" + codePointToString(code) + "'");
  };

  pp.finishOp = function(type, size) {
    var str = this.input.slice(this.pos, this.pos + size);
    this.pos += size;
    return this.finishToken(type, str)
  };

  pp.readRegexp = function() {
    var escaped, inClass, start = this.pos;
    for (;;) {
      if (this.pos >= this.input.length) { this.raise(start, "Unterminated regular expression"); }
      var ch = this.input.charAt(this.pos);
      if (lineBreak.test(ch)) { this.raise(start, "Unterminated regular expression"); }
      if (!escaped) {
        if (ch === "[") { inClass = true; }
        else if (ch === "]" && inClass) { inClass = false; }
        else if (ch === "/" && !inClass) { break }
        escaped = ch === "\\";
      } else { escaped = false; }
      ++this.pos;
    }
    var pattern = this.input.slice(start, this.pos);
    ++this.pos;
    var flagsStart = this.pos;
    var flags = this.readWord1();
    if (this.containsEsc) { this.unexpected(flagsStart); }

    // Validate pattern
    var state = this.regexpState || (this.regexpState = new RegExpValidationState(this));
    state.reset(start, pattern, flags);
    this.validateRegExpFlags(state);
    this.validateRegExpPattern(state);

    // Create Literal#value property value.
    var value = null;
    try {
      value = new RegExp(pattern, flags);
    } catch (e) {
      // ESTree requires null if it failed to instantiate RegExp object.
      // https://github.com/estree/estree/blob/a27003adf4fd7bfad44de9cef372a2eacd527b1c/es5.md#regexpliteral
    }

    return this.finishToken(types$1.regexp, {pattern: pattern, flags: flags, value: value})
  };

  // Read an integer in the given radix. Return null if zero digits
  // were read, the integer value otherwise. When `len` is given, this
  // will return `null` unless the integer has exactly `len` digits.

  pp.readInt = function(radix, len, maybeLegacyOctalNumericLiteral) {
    // `len` is used for character escape sequences. In that case, disallow separators.
    var allowSeparators = this.options.ecmaVersion >= 12 && len === undefined;

    // `maybeLegacyOctalNumericLiteral` is true if it doesn't have prefix (0x,0o,0b)
    // and isn't fraction part nor exponent part. In that case, if the first digit
    // is zero then disallow separators.
    var isLegacyOctalNumericLiteral = maybeLegacyOctalNumericLiteral && this.input.charCodeAt(this.pos) === 48;

    var start = this.pos, total = 0, lastCode = 0;
    for (var i = 0, e = len == null ? Infinity : len; i < e; ++i, ++this.pos) {
      var code = this.input.charCodeAt(this.pos), val = (void 0);

      if (allowSeparators && code === 95) {
        if (isLegacyOctalNumericLiteral) { this.raiseRecoverable(this.pos, "Numeric separator is not allowed in legacy octal numeric literals"); }
        if (lastCode === 95) { this.raiseRecoverable(this.pos, "Numeric separator must be exactly one underscore"); }
        if (i === 0) { this.raiseRecoverable(this.pos, "Numeric separator is not allowed at the first of digits"); }
        lastCode = code;
        continue
      }

      if (code >= 97) { val = code - 97 + 10; } // a
      else if (code >= 65) { val = code - 65 + 10; } // A
      else if (code >= 48 && code <= 57) { val = code - 48; } // 0-9
      else { val = Infinity; }
      if (val >= radix) { break }
      lastCode = code;
      total = total * radix + val;
    }

    if (allowSeparators && lastCode === 95) { this.raiseRecoverable(this.pos - 1, "Numeric separator is not allowed at the last of digits"); }
    if (this.pos === start || len != null && this.pos - start !== len) { return null }

    return total
  };

  function stringToNumber(str, isLegacyOctalNumericLiteral) {
    if (isLegacyOctalNumericLiteral) {
      return parseInt(str, 8)
    }

    // `parseFloat(value)` stops parsing at the first numeric separator then returns a wrong value.
    return parseFloat(str.replace(/_/g, ""))
  }

  function stringToBigInt(str) {
    if (typeof BigInt !== "function") {
      return null
    }

    // `BigInt(value)` throws syntax error if the string contains numeric separators.
    return BigInt(str.replace(/_/g, ""))
  }

  pp.readRadixNumber = function(radix) {
    var start = this.pos;
    this.pos += 2; // 0x
    var val = this.readInt(radix);
    if (val == null) { this.raise(this.start + 2, "Expected number in radix " + radix); }
    if (this.options.ecmaVersion >= 11 && this.input.charCodeAt(this.pos) === 110) {
      val = stringToBigInt(this.input.slice(start, this.pos));
      ++this.pos;
    } else if (isIdentifierStart(this.fullCharCodeAtPos())) { this.raise(this.pos, "Identifier directly after number"); }
    return this.finishToken(types$1.num, val)
  };

  // Read an integer, octal integer, or floating-point number.

  pp.readNumber = function(startsWithDot) {
    var start = this.pos;
    if (!startsWithDot && this.readInt(10, undefined, true) === null) { this.raise(start, "Invalid number"); }
    var octal = this.pos - start >= 2 && this.input.charCodeAt(start) === 48;
    if (octal && this.strict) { this.raise(start, "Invalid number"); }
    var next = this.input.charCodeAt(this.pos);
    if (!octal && !startsWithDot && this.options.ecmaVersion >= 11 && next === 110) {
      var val$1 = stringToBigInt(this.input.slice(start, this.pos));
      ++this.pos;
      if (isIdentifierStart(this.fullCharCodeAtPos())) { this.raise(this.pos, "Identifier directly after number"); }
      return this.finishToken(types$1.num, val$1)
    }
    if (octal && /[89]/.test(this.input.slice(start, this.pos))) { octal = false; }
    if (next === 46 && !octal) { // '.'
      ++this.pos;
      this.readInt(10);
      next = this.input.charCodeAt(this.pos);
    }
    if ((next === 69 || next === 101) && !octal) { // 'eE'
      next = this.input.charCodeAt(++this.pos);
      if (next === 43 || next === 45) { ++this.pos; } // '+-'
      if (this.readInt(10) === null) { this.raise(start, "Invalid number"); }
    }
    if (isIdentifierStart(this.fullCharCodeAtPos())) { this.raise(this.pos, "Identifier directly after number"); }

    var val = stringToNumber(this.input.slice(start, this.pos), octal);
    return this.finishToken(types$1.num, val)
  };

  // Read a string value, interpreting backslash-escapes.

  pp.readCodePoint = function() {
    var ch = this.input.charCodeAt(this.pos), code;

    if (ch === 123) { // '{'
      if (this.options.ecmaVersion < 6) { this.unexpected(); }
      var codePos = ++this.pos;
      code = this.readHexChar(this.input.indexOf("}", this.pos) - this.pos);
      ++this.pos;
      if (code > 0x10FFFF) { this.invalidStringToken(codePos, "Code point out of bounds"); }
    } else {
      code = this.readHexChar(4);
    }
    return code
  };

  pp.readString = function(quote) {
    var out = "", chunkStart = ++this.pos;
    for (;;) {
      if (this.pos >= this.input.length) { this.raise(this.start, "Unterminated string constant"); }
      var ch = this.input.charCodeAt(this.pos);
      if (ch === quote) { break }
      if (ch === 92) { // '\'
        out += this.input.slice(chunkStart, this.pos);
        out += this.readEscapedChar(false);
        chunkStart = this.pos;
      } else if (ch === 0x2028 || ch === 0x2029) {
        if (this.options.ecmaVersion < 10) { this.raise(this.start, "Unterminated string constant"); }
        ++this.pos;
        if (this.options.locations) {
          this.curLine++;
          this.lineStart = this.pos;
        }
      } else {
        if (isNewLine(ch)) { this.raise(this.start, "Unterminated string constant"); }
        ++this.pos;
      }
    }
    out += this.input.slice(chunkStart, this.pos++);
    return this.finishToken(types$1.string, out)
  };

  // Reads template string tokens.

  var INVALID_TEMPLATE_ESCAPE_ERROR = {};

  pp.tryReadTemplateToken = function() {
    this.inTemplateElement = true;
    try {
      this.readTmplToken();
    } catch (err) {
      if (err === INVALID_TEMPLATE_ESCAPE_ERROR) {
        this.readInvalidTemplateToken();
      } else {
        throw err
      }
    }

    this.inTemplateElement = false;
  };

  pp.invalidStringToken = function(position, message) {
    if (this.inTemplateElement && this.options.ecmaVersion >= 9) {
      throw INVALID_TEMPLATE_ESCAPE_ERROR
    } else {
      this.raise(position, message);
    }
  };

  pp.readTmplToken = function() {
    var out = "", chunkStart = this.pos;
    for (;;) {
      if (this.pos >= this.input.length) { this.raise(this.start, "Unterminated template"); }
      var ch = this.input.charCodeAt(this.pos);
      if (ch === 96 || ch === 36 && this.input.charCodeAt(this.pos + 1) === 123) { // '`', '${'
        if (this.pos === this.start && (this.type === types$1.template || this.type === types$1.invalidTemplate)) {
          if (ch === 36) {
            this.pos += 2;
            return this.finishToken(types$1.dollarBraceL)
          } else {
            ++this.pos;
            return this.finishToken(types$1.backQuote)
          }
        }
        out += this.input.slice(chunkStart, this.pos);
        return this.finishToken(types$1.template, out)
      }
      if (ch === 92) { // '\'
        out += this.input.slice(chunkStart, this.pos);
        out += this.readEscapedChar(true);
        chunkStart = this.pos;
      } else if (isNewLine(ch)) {
        out += this.input.slice(chunkStart, this.pos);
        ++this.pos;
        switch (ch) {
        case 13:
          if (this.input.charCodeAt(this.pos) === 10) { ++this.pos; }
        case 10:
          out += "\n";
          break
        default:
          out += String.fromCharCode(ch);
          break
        }
        if (this.options.locations) {
          ++this.curLine;
          this.lineStart = this.pos;
        }
        chunkStart = this.pos;
      } else {
        ++this.pos;
      }
    }
  };

  // Reads a template token to search for the end, without validating any escape sequences
  pp.readInvalidTemplateToken = function() {
    for (; this.pos < this.input.length; this.pos++) {
      switch (this.input[this.pos]) {
      case "\\":
        ++this.pos;
        break

      case "$":
        if (this.input[this.pos + 1] !== "{") { break }
        // fall through
      case "`":
        return this.finishToken(types$1.invalidTemplate, this.input.slice(this.start, this.pos))

      case "\r":
        if (this.input[this.pos + 1] === "\n") { ++this.pos; }
        // fall through
      case "\n": case "\u2028": case "\u2029":
        ++this.curLine;
        this.lineStart = this.pos + 1;
        break
      }
    }
    this.raise(this.start, "Unterminated template");
  };

  // Used to read escaped characters

  pp.readEscapedChar = function(inTemplate) {
    var ch = this.input.charCodeAt(++this.pos);
    ++this.pos;
    switch (ch) {
    case 110: return "\n" // 'n' -> '\n'
    case 114: return "\r" // 'r' -> '\r'
    case 120: return String.fromCharCode(this.readHexChar(2)) // 'x'
    case 117: return codePointToString(this.readCodePoint()) // 'u'
    case 116: return "\t" // 't' -> '\t'
    case 98: return "\b" // 'b' -> '\b'
    case 118: return "\u000b" // 'v' -> '\u000b'
    case 102: return "\f" // 'f' -> '\f'
    case 13: if (this.input.charCodeAt(this.pos) === 10) { ++this.pos; } // '\r\n'
    case 10: // ' \n'
      if (this.options.locations) { this.lineStart = this.pos; ++this.curLine; }
      return ""
    case 56:
    case 57:
      if (this.strict) {
        this.invalidStringToken(
          this.pos - 1,
          "Invalid escape sequence"
        );
      }
      if (inTemplate) {
        var codePos = this.pos - 1;

        this.invalidStringToken(
          codePos,
          "Invalid escape sequence in template string"
        );
      }
    default:
      if (ch >= 48 && ch <= 55) {
        var octalStr = this.input.substr(this.pos - 1, 3).match(/^[0-7]+/)[0];
        var octal = parseInt(octalStr, 8);
        if (octal > 255) {
          octalStr = octalStr.slice(0, -1);
          octal = parseInt(octalStr, 8);
        }
        this.pos += octalStr.length - 1;
        ch = this.input.charCodeAt(this.pos);
        if ((octalStr !== "0" || ch === 56 || ch === 57) && (this.strict || inTemplate)) {
          this.invalidStringToken(
            this.pos - 1 - octalStr.length,
            inTemplate
              ? "Octal literal in template string"
              : "Octal literal in strict mode"
          );
        }
        return String.fromCharCode(octal)
      }
      if (isNewLine(ch)) {
        // Unicode new line characters after \ get removed from output in both
        // template literals and strings
        if (this.options.locations) { this.lineStart = this.pos; ++this.curLine; }
        return ""
      }
      return String.fromCharCode(ch)
    }
  };

  // Used to read character escape sequences ('\x', '\u', '\U').

  pp.readHexChar = function(len) {
    var codePos = this.pos;
    var n = this.readInt(16, len);
    if (n === null) { this.invalidStringToken(codePos, "Bad character escape sequence"); }
    return n
  };

  // Read an identifier, and return it as a string. Sets `this.containsEsc`
  // to whether the word contained a '\u' escape.
  //
  // Incrementally adds only escaped chars, adding other chunks as-is
  // as a micro-optimization.

  pp.readWord1 = function() {
    this.containsEsc = false;
    var word = "", first = true, chunkStart = this.pos;
    var astral = this.options.ecmaVersion >= 6;
    while (this.pos < this.input.length) {
      var ch = this.fullCharCodeAtPos();
      if (isIdentifierChar(ch, astral)) {
        this.pos += ch <= 0xffff ? 1 : 2;
      } else if (ch === 92) { // "\"
        this.containsEsc = true;
        word += this.input.slice(chunkStart, this.pos);
        var escStart = this.pos;
        if (this.input.charCodeAt(++this.pos) !== 117) // "u"
          { this.invalidStringToken(this.pos, "Expecting Unicode escape sequence \\uXXXX"); }
        ++this.pos;
        var esc = this.readCodePoint();
        if (!(first ? isIdentifierStart : isIdentifierChar)(esc, astral))
          { this.invalidStringToken(escStart, "Invalid Unicode escape"); }
        word += codePointToString(esc);
        chunkStart = this.pos;
      } else {
        break
      }
      first = false;
    }
    return word + this.input.slice(chunkStart, this.pos)
  };

  // Read an identifier or keyword token. Will check for reserved
  // words when necessary.

  pp.readWord = function() {
    var word = this.readWord1();
    var type = types$1.name;
    if (this.keywords.test(word)) {
      type = keywords[word];
    }
    return this.finishToken(type, word)
  };

  // Acorn is a tiny, fast JavaScript parser written in JavaScript.
  //
  // Acorn was written by Marijn Haverbeke, Ingvar Stepanyan, and
  // various contributors and released under an MIT license.
  //
  // Git repositories for Acorn are available at
  //
  //     http://marijnhaverbeke.nl/git/acorn
  //     https://github.com/acornjs/acorn.git
  //
  // Please use the [github bug tracker][ghbt] to report issues.
  //
  // [ghbt]: https://github.com/acornjs/acorn/issues


  var version = "8.15.0";

  Parser.acorn = {
    Parser: Parser,
    version: version,
    defaultOptions: defaultOptions,
    Position: Position,
    SourceLocation: SourceLocation,
    getLineInfo: getLineInfo,
    Node: Node,
    TokenType: TokenType,
    tokTypes: types$1,
    keywordTypes: keywords,
    TokContext: TokContext,
    tokContexts: types,
    isIdentifierChar: isIdentifierChar,
    isIdentifierStart: isIdentifierStart,
    Token: Token,
    isNewLine: isNewLine,
    lineBreak: lineBreak,
    lineBreakG: lineBreakG,
    nonASCIIwhitespace: nonASCIIwhitespace
  };

  // The main exported interface (under `self.acorn` when in the
  // browser) is a `parse` function that takes a code string and returns
  // an abstract syntax tree as specified by the [ESTree spec][estree].
  //
  // [estree]: https://github.com/estree/estree

  function parse(input, options) {
    return Parser.parse(input, options)
  }

  // This function tries to parse a single expression at a given
  // offset in a string. Useful for parsing mixed-language formats
  // that embed JavaScript expressions.

  function parseExpressionAt(input, pos, options) {
    return Parser.parseExpressionAt(input, pos, options)
  }

  // Acorn is organized as a tokenizer and a recursive-descent parser.
  // The `tokenizer` export provides an interface to the tokenizer.

  function tokenizer(input, options) {
    return Parser.tokenizer(input, options)
  }

  exports.Node = Node;
  exports.Parser = Parser;
  exports.Position = Position;
  exports.SourceLocation = SourceLocation;
  exports.TokContext = TokContext;
  exports.Token = Token;
  exports.TokenType = TokenType;
  exports.defaultOptions = defaultOptions;
  exports.getLineInfo = getLineInfo;
  exports.isIdentifierChar = isIdentifierChar;
  exports.isIdentifierStart = isIdentifierStart;
  exports.isNewLine = isNewLine;
  exports.keywordTypes = keywords;
  exports.lineBreak = lineBreak;
  exports.lineBreakG = lineBreakG;
  exports.nonASCIIwhitespace = nonASCIIwhitespace;
  exports.parse = parse;
  exports.parseExpressionAt = parseExpressionAt;
  exports.tokContexts = types;
  exports.tokTypes = types$1;
  exports.tokenizer = tokenizer;
  exports.version = version;

}));

      breezeParser = module.exports;
    }
    return extrairBreezeFunctions(source, breezeParser);
  }
function extrairBreezeFunctions(source, parser) {
  const classes = new Set();
  if (!/use breeze/.test(source) || source.startsWith("/*! Breeze bundle")) return [];
  let ast;
  try { ast = parser.parse(source, {ecmaVersion: 'latest', sourceType: 'module'}); }
  catch (_) { try { ast = parser.parse(source, {ecmaVersion: 'latest', sourceType: 'script'}); } catch (_) { return []; } }
  const marked = body => { for (const s of body || []) { if (!s.directive) break; if (s.directive === 'use breeze') return true; } return false; };
  const prop = n => n && n.type === 'MemberExpression' ? (n.computed ? n.property.value : n.property.name) : undefined;
  function values(n) {
    if (!n) return [];
    if (n.type === 'Literal' && typeof n.value === 'string') return [n.value];
    if (n.type === 'TemplateLiteral' && !n.expressions.length) return [n.quasis[0].value.cooked];
    if (n.type === 'ConditionalExpression') return [...values(n.consequent), ...values(n.alternate)];
    return [];
  }
  const add = n => { for (const v of values(n)) if (v) for (const c of v.split(/\s+/)) if (c) classes.add(c); };
  function walk(n, active) {
    if (!n || typeof n.type !== 'string') return;
    active = active || (n.type === 'Program' && marked(n.body)) || (/Function/.test(n.type) && marked(n.body && n.body.body));
    if (active && n.type === 'CallExpression') {
      const p = prop(n.callee), args = n.arguments;
      if (prop(n.callee.object) === 'classList' && ['add','remove','toggle','replace'].includes(p)) {
        (p === 'toggle' ? args.slice(0,1) : args).forEach(add);
      } else if (p === 'setAttribute' && args[0] && args[0].value === 'class') add(args[1]);
    }
    if (active && n.type === 'AssignmentExpression' && prop(n.left) === 'className') add(n.right);
    for (const v of Object.values(n)) { if (Array.isArray(v)) v.forEach(x => walk(x, active)); else if (v && typeof v === 'object') walk(v, active); }
  }
  walk(ast, false); return [...classes];
}
  const Engine = (() => {
    let _config = null;
    let _iniciado = false;
    let _idCounter = 0;
    let _mapaIdsElemento = new WeakMap();

    // Registo permanente: breezeId → array de classes CSS de transform.
    // Usado na exportação para substituir [data-breeze-id="bN"] por seletores
    // de classe reais, tornando o CSS exportado independente do Breeze.
    const _mapaIdParaClasses = new Map();

    function _obterIdElemento(elemento) {
      if (!_mapaIdsElemento.has(elemento)) {
        const id = `b${++_idCounter}`;
        _mapaIdsElemento.set(elemento, id);
        elemento.setAttribute("data-breeze-id", id);
      }
      return _mapaIdsElemento.get(elemento);
    }

    function processarElementos(elementos, observar = false, offline = false) {
      const emitidas = offline ? new Set() : null;
      for (const el of elementos) {
        const idAnterior = _mapaIdsElemento.get(el);
        if (idAnterior) {
          Renderer.limparTransforms(idAnterior);
          _mapaIdParaClasses.delete(idAnterior);
        }
        if (observar && el.isConnected === false) continue;
        if (!el.classList || el.classList.length === 0) continue;
        const classes = Parser.extrairClassesRelevantes(el);
        const classesTransform = [];
        for (const classe of classes) {
          if (emitidas && emitidas.has(classe)) continue;
          const resultados = Parser.interpretarClasse(classe);
          if (!resultados || resultados.length === 0) { if (emitidas) emitidas.add(classe); continue; }
          if (resultados.some((r) => r.eTransform)) {
            _obterIdElemento(el);
            classesTransform.push(classe);
          }
          if (emitidas && !resultados.some(r => r.eTransform)) emitidas.add(classe);
          Renderer.renderizar(resultados, classe, el);
        }
        // Actualizar o mapa id → classes de transform para este elemento
        if (classesTransform.length > 0) {
          const id = el.getAttribute("data-breeze-id");
          if (id) _mapaIdParaClasses.set(id, classesTransform);
        }
      }
    }

    // ── Limpeza de regras de classes que saíram do DOM ──────────────────
    // Em SPAs com valores únicos (w[${px}px], p[${n}px]…) a folha cresceria
    // sem limite. Quando passam `gcLimiar` regras novas desde a última
    // limpeza (por omissão 2000; 0 desactiva), numa pausa do browser
    // removem-se as regras das classes que já não existem em nenhum elemento.
    // Safelist e regras globais/de plugins nunca são removidas. Se a classe
    // reaparecer, a regra é inserida de novo pelo fluxo normal.
    const _functionClasses = new Set();
    function registarFunctions(source) {
      const novos = scanBreeze(source).filter(c => !_functionClasses.has(c));
      for (const c of novos) {
        _functionClasses.add(c);
        const el = document.createElement('div');
        el.className = c;
        processarElementos([el]);
      }
    }
    function scriptsBreeze() {
      return Array.from(document.querySelectorAll('script')).filter(s => !s.type || /^(module|(?:text|application)\/javascript)$/.test(s.type));
    }
    function inlineFunctions() {
      for (const s of scriptsBreeze()) if (!s.src) registarFunctions(s.textContent || '');
    }
    async function prepararFunctions() {
      _garantirIniciado();
      inlineFunctions();
      await Promise.all(scriptsBreeze().filter(s => s.src).map(async s => {
        try { const r = await fetch(s.src); if (!r.ok) throw Error(r.status); const source = await r.text(); if (_iniciado) registarFunctions(source); }
        catch (e) { Logger.aviso('Breeze Functions: não foi possível ler ' + s.src); }
      }));
      return [..._functionClasses];
    }
    let _gcBase = 0;
    let _gcAgendado = false;
    function _classesVivas() {
      const vivas = new Set([...((_config && _config.safelist) || []), ..._functionClasses]);
      for (const el of document.querySelectorAll("[class]")) {
        const c = el.getAttribute("class");
        if (!c) continue;
        for (const t of c.split(/\s+/)) if (t) vivas.add(t);
      }
      return vivas;
    }
    function coletar() {
      _garantirIniciado();
      const n = Renderer.coletarInativas(_classesVivas());
      _gcBase = Renderer.tamanhoLive();
      if (n) Logger.debug(`Limpeza: ${n} regra(s) de classes inactivas removidas`);
      return n;
    }
    function _verificarLimpeza() {
      const lim = _config && _config.gcLimiar !== undefined ? _config.gcLimiar : 2000;
      if (!lim || _gcAgendado || Renderer.tamanhoLive() - _gcBase < lim) return;
      _gcAgendado = true;
      const f = () => {
        _gcAgendado = false;
        if (_iniciado) coletar();
      };
      if (typeof requestIdleCallback === "function") requestIdleCallback(f, { timeout: 2000 });
      else setTimeout(f, 200);
    }

    function init(configUsuario = {}) {
      if (_iniciado) {
        Logger.aviso(
          "BreezeCSS já foi inicializado. Use reiniciar() para reinicializar.",
        );
        return;
      }
      _config = _construirConfig(configUsuario);
      _iniciado = true;
      Logger.configurar({
        nivel: _config.debug
          ? "debug"
          : _config.log === false
            ? "silencioso"
            : "info",
        silencioso: _config.log === false,
      });
      Logger.info("Inicializando BreezeCSS v2.4.0...");
      if (_config.plugins) _config.plugins.forEach((p) => _aplicarPlugin(p));

      // ── prefix ───────────────────────────────────────────────────
      // Se definido, aplica o prefixo a todas as classes fixas e
      // mapeamentos existentes, permitindo uso como bz-flex, bz-bg[red], …
      if (_config.prefix) {
        const pf = _config.prefix;
        const novasFixas = {};
        for (const [k, v] of Object.entries(_config.classesFixas))
          novasFixas[pf + k] = v;
        _config.classesFixas = novasFixas;

        const novosMapa = {};
        for (const [k, v] of Object.entries(_config.mapaPropriedades))
          novosMapa[pf + k] = v;
        _config.mapaPropriedades = novosMapa;

        const novosProcessadores = {};
        for (const [k, fn] of Object.entries(_config.processadoresEspeciais))
          novosProcessadores[pf + k] = fn;
        _config.processadoresEspeciais = novosProcessadores;
        _config.transformPrefixos = _config.transformPrefixos.map((k) => pf + k);
        Logger.info(`Prefix activo: "${pf}"`);
      }

      Parser.inicializar(_config);
      Renderer.inicializar(_config);
      if (_config.reset) Renderer.inserirRegrasGlobais(_config.regrasGlobais);
      Renderer.inserirVariaveisCSS(_config.tema);

      // ── scrollSmooth ─────────────────────────────────────────────
      // Respeita a preferência de movimento reduzido.
      if (_config.scrollSmooth !== false) {
        Renderer.inserirRegrasGlobais({
          "@media (prefers-reduced-motion: no-preference)": {
            html: { "scroll-behavior": "smooth" },
          },
        });
        Logger.debug("scrollSmooth activo quando não há movimento reduzido");
      }

      // ── safelist ─────────────────────────────────────────────────
      // Pré-gera as classes indicadas, mesmo que ainda não estejam no DOM.
      if (_config.safelist && _config.safelist.length > 0) {
        Logger.info(`Safelist: ${_config.safelist.length} classe(s)`);
        // Criar um elemento fantasma para forçar o processamento
        const fantasma = document.createElement("div");
        fantasma.className = _config.safelist.join(" ");
        processarElementos([fantasma]);
      }

      inlineFunctions();
      const elementosIniciais = Observer.coletarInicialmente();
      processarElementos(elementosIniciais);
      Observer.iniciar((elementos) => {
        processarElementos(elementos, true);
        _verificarLimpeza();
      });
      Logger.info(`Pronto. ${elementosIniciais.length} elementos processados.`);
    }

    function reiniciar() {
      Observer.parar();
      Renderer.limpar();
      Cache.limpar();
      _functionClasses.clear();
      _mapaIdParaClasses.clear();
      _mapaIdsElemento = new WeakMap();
      _gcBase = 0;
      _gcAgendado = false;
      _config = null;
      _iniciado = false;
      _idCounter = 0;
      Logger.debug("BreezeCSS reiniciado.");
    }

    function processar() {
      _garantirIniciado();
      processarElementos(Observer.coletarInicialmente());
    }

    function build(htmlString, opcoes = {}) {
      if (typeof DOMParser === "undefined") {
        Logger.erro("build() requer DOMParser. Em Node.js use jsdom.");
        return "";
      }
      if (!_iniciado) {
        _garantirIniciado();
      }
      Logger.info("Modo build...");
      const doc = new DOMParser().parseFromString(htmlString, "text/html");
      return buildElementos(Array.from(doc.querySelectorAll("*")), opcoes);
    }

    function buildElementos(elementos, opcoes = {}) {
      if (!_iniciado) _garantirIniciado();
      Renderer.ativarModoOffline();
      Cache.limpar();
      Parser.inicializar(_config);
      if (_config.reset) Renderer.inserirRegrasGlobais(_config.regrasGlobais);
      Renderer.inserirVariaveisCSS(_config.tema);
      if (_config.scrollSmooth !== false) Renderer.inserirRegrasGlobais({
        "@media (prefers-reduced-motion: no-preference)": {
          html: { "scroll-behavior": "smooth" },
        },
      });
      processarElementos(elementos, false, true);
      const css = Renderer.gerarCSSEstatico(opcoes.minificar ?? false);
      Renderer.desativarModoOffline();
      Logger.info(`Build: ${css.length} chars`);
      return css;
    }

    // ─────────────────────────────────────────────────────────────────
    // exportar
    //
    // Lê o CSS real presente no <style> do browser (via obterRegrasDOMAtual),
    // substitui seletores [data-breeze-id="bN"] pelos seletores de classe
    // originais (tornando o CSS portável, sem dependência do Breeze),
    // e dispara o download do ficheiro .css.
    //
    // Opções:
    //   nome             {string}  – nome do ficheiro (sem extensão). Default: 'breeze-output'
    //   minificar        {boolean} – output numa linha só.            Default: false
    //   incluirCabecalho {boolean} – adiciona comentário no topo.     Default: true
    //
    // Devolve o conteúdo CSS como string.
    // ─────────────────────────────────────────────────────────────────
    function exportar(opcoes = {}) {
      const {
        nome = "breeze-output",
        minificar = false,
        incluirCabecalho = true,
        plugins = true,
        apenasPlugin = null,
        descarregar = true,
      } = opcoes;

      inlineFunctions();
      // ── 1. Fonte de verdade: CSS real presente no DOM ────────────
      const regras = Renderer.obterRegrasDOMAtual();

      if (regras.length === 0 && !plugins) {
        Logger.aviso(
          "exportar(): nenhuma regra CSS encontrada. O Breeze já foi inicializado?",
        );
        return "";
      }

      // ── 2. Construir tabela de substituição ──────────────────────
      // [data-breeze-id="bN"] → seletor de classe baseado nas classes
      // de transform do elemento (ex: .translate-x\[10px\].rotate\[45deg\])
      //
      // Porquê: os IDs são dinâmicos e deixam de funcionar sem o Breeze.
      // Ao substituir por seletores de classe, o CSS exportado é autónomo.
      const tabelaSubstituicao = new Map(); // "bN" → seletor CSS

      for (const [id, classes] of _mapaIdParaClasses) {
        // Construir seletor combinado a partir das classes do elemento.
        // cssEscape trata os '[', ']' e outros caracteres especiais.
        const seletor = classes.map((c) => "." + cssEscape(c)).join("");
        tabelaSubstituicao.set(id, seletor);
      }

      // ── 3. Aplicar substituições nas regras ──────────────────────
      // Regex que captura [data-breeze-id="bN"] com ou sem pseudoclasse/
      // pseudoelemento a seguir (ex: [data-breeze-id="b1"]:hover).
      const REGEX_ID = /\[data-breeze-id="(b\d+)"\]/g;

      const regrasSubstituidas = regras.map((regra) => {
        return regra.replace(REGEX_ID, (match, id) => {
          return tabelaSubstituicao.has(id)
            ? tabelaSubstituicao.get(id)
            : match; // sem correspondência conhecida: manter original
        });
      });

      // ── 4. Recolher CSS autónomo injectado pelos plugins ─────────
      // Inclui @keyframes, @media, @supports e estilos por elemento
      // (por exemplo, backgrounds). Nunca recolhe scripts ou lógica JS.
      const normalizar = s => String(s || '').trim().toLowerCase();
      const aliases = {
        preloader: 'preloader', glass: 'glass', dividers: 'dividers',
        progress: 'progress', scrollbar: 'scrollbar', backgrounds: 'backgrounds'
      };
      const descobrirPlugin = tag => {
        const data = normalizar(tag.getAttribute('data-breeze'));
        if (data && data !== 'v2') return aliases[data] || data;
        if (tag.hasAttribute('data-breeze-preloader-css')) return 'preloader';
        const id = normalizar(tag.id);
        for (const chave of Object.keys(aliases)) {
          if (id.includes('breeze-' + chave)) return chave;
        }
        return null;
      };
      const escolhidos = plugins === true ? null :
        Array.isArray(plugins) ? new Set(plugins.map(normalizar)) :
        typeof plugins === 'string' ? new Set([normalizar(plugins)]) :
        plugins ? null : new Set();
      const alvo = apenasPlugin ? normalizar(apenasPlugin) : null;
      const folhasPlugins = [];
      if (typeof document !== 'undefined' && plugins !== false) {
        for (const tag of document.querySelectorAll('style')) {
          const plugin = descobrirPlugin(tag);
          if (!plugin || (alvo && plugin !== alvo) ||
              (escolhidos && !escolhidos.has(plugin))) continue;
          const css = tag.textContent ||
            (tag.sheet ? Array.from(tag.sheet.cssRules || [], r => r.cssText).join('\n') : '');
          if (css.trim()) folhasPlugins.push({ plugin, css });
        }
      }
      const regrasFinais = alvo ? [] : regrasSubstituidas;

      // ── 5. Montar conteúdo final ─────────────────────────────────
      let conteudo = "";

      if (incluirCabecalho) {
        const agora = new Date().toISOString().replace("T", " ").slice(0, 19);
        conteudo += [
          `/* =========================================`,
          ` * Gerado por BreezeCSS v${BreezeCSS.versao}`,
          ` * Data: ${agora}`,
          ` * Total de regras: ${regrasSubstituidas.length}`,
          ` * ========================================= */`,
          "",
        ].join("\n");
      }

      if (minificar) {
        conteudo += regrasFinais
          .map((r) =>
            r
              // Colapsar espaços em branco (incluindo newlines)
              .replace(/\s+/g, " ")
              .trim()
              // Remover espaço à volta de { } : ;
              .replace(/\s*\{\s*/g, "{")
              .replace(/\s*\}\s*/g, "}")
              .replace(/\s*;\s*/g, ";")
              // Remover último ; antes de }
              .replace(/;}/g, "}")
              // Remover espaços à volta de : dentro de declarações
              // (mas não em pseudo-seletores como :hover — que ficam dentro de {})
              .replace(
                /\{([^}]+)\}/g,
                (_, decls) => "{" + decls.replace(/\s*:\s*/g, ":") + "}",
              ),
          )
          .join("");
      } else {
        conteudo += regrasFinais.join("\n") + "\n";
      }

      for (const folha of folhasPlugins) {
        if (!minificar) conteudo += `\n/* Plugin: ${folha.plugin} */\n`;
        // Não minificar CSS arbitrário dos plugins com regex: pode quebrar
        // strings, data URIs, gradients e @keyframes.
        conteudo += folha.css + '\n';
      }

      // ── 6. Download ──────────────────────────────────────────────
      if (descarregar && typeof document !== "undefined" && typeof URL !== "undefined") {
        try {
          const blob = new Blob([conteudo], { type: "text/css;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = nome.endsWith(".css") ? nome : `${nome}.css`;
          link.style.display = "none";
          document.body.appendChild(link);
          link.click();
          setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }, 100);
          Logger.info(
            `exportar(): "${link.download}" (${regrasSubstituidas.length} regras, ${conteudo.length} chars)`,
          );
        } catch (e) {
          Logger.erro("exportar(): falha ao criar download", e);
        }
      }

      return conteudo;
    }

    function use(plugin) {
      if (!plugin || typeof plugin.setup !== "function") {
        Logger.erro("Plugin inválido");
        return;
      }
      Logger.info(`Plugin: "${plugin.nome || "?"}"`);
      if (_iniciado) _aplicarPlugin(plugin);
      else {
        if (!_config) _config = _construirConfig({});
        (_config.plugins = _config.plugins || []).push(plugin);
      }
    }

    function _aplicarPlugin(plugin) {
      plugin.setup({
        addMapping: (p, prop) => {
          _config.mapaPropriedades[p] = prop;
        },
        addFixedClass: (n, e) => {
          _config.classesFixas[n] = e;
        },
        addVariant: (n, ps) => {
          _config.variantes[n] = ps;
        },
        addBreakpoint: (n, t) => {
          _config.breakpoints[n] = t;
        },
        addProcessor: (p, fn) => {
          _config.processadoresEspeciais[p] = fn;
        },
        config: _config,
      });
    }

    function addMapping(p, prop) {
      _garantirIniciado();
      _config.mapaPropriedades[p] = prop;
      _reprocessarDOM();
    }
    function addVariant(n, ps) {
      _garantirIniciado();
      _config.variantes[n] = ps;
      _reprocessarDOM();
    }
    function addBreakpoint(n, t) {
      _garantirIniciado();
      _config.breakpoints[n] = t;
      _reprocessarDOM();
    }
    function addFixedClass(n, e) {
      _garantirIniciado();
      _config.classesFixas[n] = e;
      _reprocessarDOM();
    }
    function addProcessor(p, fn) {
      _garantirIniciado();
      _config.processadoresEspeciais[p] = fn;
      _reprocessarDOM();
    }
    function addComponent(n, cls) {
      _garantirIniciado();
      Cache.registarComponente(n, cls);
      Logger.debug(`Componente: "${n}"`);
      _reprocessarDOM();
    }

    function _reprocessarDOM() {
      if (!_iniciado) return;
      processarElementos(Observer.coletarInicialmente());
    }

    function obterStats() {
      return {
        cache: Cache.obterStats(),
        regrasActivas: Renderer.tamanhoLive(),
        config: {
          breakpoints: Object.keys(_config?.breakpoints || {}),
          variantes: Object.keys(_config?.variantes || {}),
          classesFixas: Object.keys(_config?.classesFixas || {}).length,
          mapeamentos: Object.keys(_config?.mapaPropriedades || {}).length,
        },
      };
    }

    function _garantirIniciado() {
      if (!_iniciado || !_config) {
        Logger.aviso("A inicializar com config padrão.");
        _config = _construirConfig({});
        Parser.inicializar(_config);
        Renderer.inicializar(_config);
        _iniciado = true;
      }
    }

    function _construirConfig(u) {
      const b = _configPadrao();
      return {
        ...b,
        ...u,
        classesFixas: { ...b.classesFixas, ...(u.classesFixas || {}) },
        mapaPropriedades: {
          ...b.mapaPropriedades,
          ...(u.mapaPropriedades || {}),
        },
        variantes: { ...b.variantes, ...(u.variantes || {}) },
        breakpoints: { ...b.breakpoints, ...(u.breakpoints || {}) },
        regrasGlobais: { ...b.regrasGlobais, ...(u.regrasGlobais || {}) },
        processadoresEspeciais: {
          ...b.processadoresEspeciais,
          ...(u.processadoresEspeciais || {}),
        },
        transformPrefixos: b.transformPrefixos,
        tema: {
          cores: { ...(b.tema.cores || {}), ...(u.tema?.cores || {}) },
          espacamento: {
            ...(b.tema.espacamento || {}),
            ...(u.tema?.espacamento || {}),
          },
          fontes: { ...(b.tema.fontes || {}), ...(u.tema?.fontes || {}) },
        },
        plugins: u.plugins || [],
        safelist: u.safelist || [],
        prefix: u.prefix || "",
        scrollSmooth: u.scrollSmooth !== false, // true por padrão
      };
    }

    function _configPadrao() {
      return {
        log: true,
        debug: false,
        reset: true,
        tema: { cores: {}, espacamento: {}, fontes: {} },

        breakpoints: {
          sm: "640px",
          md: "768px",
          lg: "1024px",
          xl: "1280px",
          "2xl": "1536px",
        },

        variantes: {
          hover: ":hover",
          active: ":active",
          focus: ":focus",
          "focus-visible": ":focus-visible",
          visited: ":visited",
          disabled: ":disabled",
          checked: ":checked",
          first: ":first-child",
          last: ":last-child",
          even: ":nth-child(even)",
          odd: ":nth-child(odd)",
          placeholder: "::placeholder",
          before: "::before",
          after: "::after",
          dark: ".dark &",
          // Contextos relacionais mínimos: o marcador group/peer não gera CSS.
          "focus-within": ":focus-within",
          "group-hover": ".group:hover &",
          "group-focus-within": ".group:focus-within &",
          "peer-hover": ".peer:hover ~ &",
          "peer-focus": ".peer:focus ~ &",
          "peer-checked": ".peer:checked ~ &",
          "peer-disabled": ".peer:disabled ~ &",
          "peer-invalid": ".peer:invalid ~ &",
        },

        regrasGlobais: {
          "*": { margin: "0", padding: "0" },
          html: { "box-sizing": "border-box" },
          "*, *::before, *::after": { "box-sizing": "inherit" },
        },

        transformPrefixos: [
          "rotate",
          "scale",
          "scale-x",
          "scale-y",
          "translate-x",
          "translate-y",
          "skew-x",
          "skew-y",
        ],

        mapaPropriedades: {
          // Espaçamento
          m: "margin",
          mt: "margin-top",
          mr: "margin-right",
          mb: "margin-bottom",
          ml: "margin-left",
          mx: "margin-inline",
          my: "margin-block",
          p: "padding",
          pt: "padding-top",
          pr: "padding-right",
          pb: "padding-bottom",
          pl: "padding-left",
          px: "padding-inline",
          py: "padding-block",
          gap: "gap",
          "gap-x": "column-gap",
          "gap-y": "row-gap",

          // Dimensões
          w: "width",
          h: "height",
          "min-w": "min-width",
          "min-h": "min-height",
          "max-w": "max-width",
          "max-h": "max-height",
          size: "width; height",

          // Cor
          bg: "background-color",
          text: "color",

          // Bordas
          border: "border-width",
          "border-t": "border-top-width",
          "border-r": "border-right-width",
          "border-b": "border-bottom-width",
          "border-l": "border-left-width",

          "border-color": "border-color",
          "border-t-color": "border-top-color",
          "border-r-color": "border-right-color",
          "border-b-color": "border-bottom-color",
          "border-l-color": "border-left-color",

          "border-style": "border-style",
          "border-t-style": "border-top-style",
          "border-r-style": "border-right-style",
          "border-b-style": "border-bottom-style",
          "border-l-style": "border-left-style",

          // Outline
          "outline-color": "outline-color",
          outline: "outline",
          ring: "box-shadow",

          // Radius
          rounded: "border-radius",
          "rounded-t": "border-top-left-radius; border-top-right-radius",
          "rounded-b": "border-bottom-left-radius; border-bottom-right-radius",
          "rounded-l": "border-top-left-radius; border-bottom-left-radius",
          "rounded-r": "border-top-right-radius; border-bottom-right-radius",

          // Tipografia
          "text-size": "font-size",
          "font-size": "font-size",
          leading: "line-height",
          tracking: "letter-spacing",
          "font-family": "font-family",
          fw: "font-weight",
          "font-weight": "font-weight",

          // Sombras
          shadow: "box-shadow",
          "text-shadow": "text-shadow",

          // Posicionamento
          top: "top",
          right: "right",
          bottom: "bottom",
          left: "left",
          z: "z-index",
          inset: "inset",

          // Efeitos visuais
          opacity: "opacity",
          blur: "filter",
          brightness: "filter",
          contrast: "filter",
          grayscale: "filter",
          saturate: "filter",
          "drop-shadow": "filter",
          "backdrop-blur": "backdrop-filter",

          // Background
          "bg-gradient": "background-image",
          "bg-image": "background-image",
          "bg-size": "background-size",
          "bg-pos": "background-position",
          "bg-repeat": "background-repeat",
          "bg-attach": "background-attachment",
          filter: "filter",

          // Flex
          "flex-basis": "flex-basis",
          "flex-g": "flex-grow",
          grow: "flex-grow",
          shrink: "flex-shrink",
          basis: "flex-basis",
          order: "order",

          // Transforms
          rotate: "transform",
          scale: "transform",
          "scale-x": "transform",
          "scale-y": "transform",
          "translate-x": "transform",
          "translate-y": "transform",
          "skew-x": "transform",
          "skew-y": "transform",

          // Propriedade CSS individual `translate` (independente de `transform`).
          // Uso: translate[10px_20px]  ->  translate: 10px 20px
          // Propositadamente FORA de transformPrefixos: não é combinada no
          // `transform`, logo coexiste com rotate/scale/translate-x/translate-y.
          translate: "translate",

          // Grid
          cols: "grid-template-columns",
          rows: "grid-template-rows",
          "col-span": "grid-column",
          "row-span": "grid-row",

          // Text stroke
          "text-stroke": "-webkit-text-stroke",
          "text-stroke-color": "-webkit-text-stroke-color",
          "text-stroke-width": "-webkit-text-stroke-width",

          // Transição
          "transition-prop": "transition",

          // Animação / timing
          duration: "transition-duration",
          delay: "transition-delay",
          ease: "transition-timing-function",
          animate: "animation",
          "animate-delay": "animation-delay",
          "animate-duration": "animation-duration",

          // Outros
          content: "content",
          cursor: "cursor",
          aspect: "aspect-ratio",
          columns: "columns",

          // Blend (arbitrário): mix-blend[difference], bg-blend[overlay]
          "mix-blend": "mix-blend-mode",
          "bg-blend": "background-blend-mode",

          // Mask (arbitrário): mask-image[url(/m.svg)], mask-size[50%], …
          // Cada entrada emite a propriedade standard + a versão -webkit-
          mask: "mask; -webkit-mask",
          "mask-image": "mask-image; -webkit-mask-image",
          "mask-gradient": "mask-image; -webkit-mask-image",
          "mask-size": "mask-size; -webkit-mask-size",
          "mask-pos": "mask-position; -webkit-mask-position",
          "mask-position": "mask-position; -webkit-mask-position",
          "mask-repeat": "mask-repeat; -webkit-mask-repeat",
          "mask-mode": "mask-mode; -webkit-mask-mode",
          "mask-clip": "mask-clip; -webkit-mask-clip",
          "mask-origin": "mask-origin; -webkit-mask-origin",
          "mask-composite": "mask-composite", // valores diferem entre standard e -webkit-: use mask-add/-subtract/-intersect/-exclude para ambos
          "mask-border": "mask-border",
        },

        processadoresEspeciais: {
          blur: (v) => `blur(${v})`,
          brightness: (v) => `brightness(${v})`,
          contrast: (v) => `contrast(${v})`,
          grayscale: (v) => `grayscale(${v})`,
          saturate: (v) => `saturate(${v})`,
          "drop-shadow": (v) => `drop-shadow(${v})`,
          "backdrop-blur": (v) => `blur(${v})`,
          "bg-gradient": (v) =>
            v.startsWith("linear-gradient") ||
            v.startsWith("radial-gradient") ||
            v.startsWith("conic-gradient")
              ? v
              : `linear-gradient(${v})`,
          cols: (v) => (/^\d+$/.test(v) ? `repeat(${v}, 1fr)` : v),
          "col-span": (v) => `span ${v} / span ${v}`,
          "row-span": (v) => `span ${v} / span ${v}`,
          ring: (v) => `0 0 0 ${v} currentColor`,
          aspect: (v) =>
            ({ square: "1/1", video: "16/9", photo: "4/3" })[v] || v,
          fw: (v) => {
            const mapa = {
              thin: "100",
              extralight: "200",
              light: "300",
              normal: "400",
              medium: "500",
              semibold: "600",
              bold: "700",
              extrabold: "800",
              black: "900",
            };
            return mapa[v.toLowerCase()] || v;
          },
          "font-weight": (v) => {
            const mapa = {
              thin: "100",
              extralight: "200",
              light: "300",
              normal: "400",
              medium: "500",
              semibold: "600",
              bold: "700",
              extrabold: "800",
              black: "900",
            };
            return mapa[v.toLowerCase()] || v;
          },
          "text-stroke": (v) => {
            // text-stroke[2px_#fff] → -webkit-text-stroke: 2px #fff
            // text-stroke[2px] → -webkit-text-stroke-width shorthand
            return v;
          },
          "transition-prop": (v) => v,
          // mask-gradient[to_bottom,#000,transparent] → linear-gradient(...)
          "mask-gradient": (v) =>
            v.startsWith("linear-gradient") ||
            v.startsWith("radial-gradient") ||
            v.startsWith("conic-gradient")
              ? v
              : `linear-gradient(${v})`,
        },

        classesFixas: {
          // Display
          block: "display: block",
          inline: "display: inline",
          "inline-block": "display: inline-block",
          flex: "display: flex",
          "inline-flex": "display: inline-flex",
          grid: "display: grid",
          "inline-grid": "display: inline-grid",
          hidden: "display: none",
          contents: "display: contents",
          table: "display: table",
          "table-cell": "display: table-cell",

          // Background attachment
          "bg-fixed": "background-attachment: fixed",
          "bg-scroll": "background-attachment: scroll",
          "bg-local": "background-attachment: local",

          // Flex
          "flex-row": "flex-direction: row",
          "flex-col": "flex-direction: column",
          "flex-row-reverse": "flex-direction: row-reverse",
          "flex-col-reverse": "flex-direction: column-reverse",
          "flex-wrap": "flex-wrap: wrap",
          "flex-nowrap": "flex-wrap: nowrap",
          "flex-1": "flex: 1 1 0%",
          "flex-auto": "flex: 1 1 auto",
          "flex-none": "flex: none",
          "flex-grow": "flex-grow: 1",
          "flex-shrink": "flex-shrink: 1",
          "flex-shrink-0": "flex-shrink: 0",
          "justify-start": "justify-content: flex-start",
          "justify-end": "justify-content: flex-end",
          "justify-center": "justify-content: center",
          "justify-between": "justify-content: space-between",
          "justify-around": "justify-content: space-around",
          "justify-evenly": "justify-content: space-evenly",
          "items-start": "align-items: flex-start",
          "items-end": "align-items: flex-end",
          "items-center": "align-items: center",
          "items-baseline": "align-items: baseline",
          "items-stretch": "align-items: stretch",
          "self-auto": "align-self: auto",
          "self-start": "align-self: flex-start",
          "self-end": "align-self: flex-end",
          "self-center": "align-self: center",
          "self-stretch": "align-self: stretch",
          "place-center": "place-items: center",
          'content-start':   'align-content: flex-start',
          'content-end':     'align-content: flex-end',
          'content-center':  'align-content: center',
          'content-between': 'align-content: space-between',
          'content-around':  'align-content: space-around',
          'content-evenly':  'align-content: space-evenly',
          'content-stretch': 'align-content: stretch',
          'content-baseline':'align-content: baseline',
          'content-normal':  'align-content: normal',

          // Posição
          relative: "position: relative",
          absolute: "position: absolute",
          fixed: "position: fixed",
          sticky: "position: sticky",
          static: "position: static",

          // Overflow
          "overflow-auto": "overflow: auto",
          "overflow-hidden": "overflow: hidden",
          "overflow-visible": "overflow: visible",
          "overflow-scroll": "overflow: scroll",
          "overflow-x-auto": "overflow-x: auto",
          "overflow-y-auto": "overflow-y: auto",
          "overflow-x-hidden": "overflow-x: hidden",
          "overflow-y-hidden": "overflow-y: hidden",

          // Texto
          "text-left": "text-align: left",
          "text-center": "text-align: center",
          "text-right": "text-align: right",
          "text-justify": "text-align: justify",
          uppercase: "text-transform: uppercase",
          lowercase: "text-transform: lowercase",
          capitalize: "text-transform: capitalize",
          italic: "font-style: italic",
          "not-italic": "font-style: normal",
          underline: "text-decoration: underline",
          "line-through": "text-decoration: line-through",
          "no-underline": "text-decoration: none",
          truncate:
            "overflow: hidden; text-overflow: ellipsis; white-space: nowrap",
          antialiased:
            "-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale",
          "font-thin": "font-weight: 100",
          "font-light": "font-weight: 300",
          "font-normal": "font-weight: 400",
          "font-medium": "font-weight: 500",
          "font-semibold": "font-weight: 600",
          "font-bold": "font-weight: 700",
          "font-extrabold": "font-weight: 800",
          "font-black": "font-weight: 900",

          // Border radius
          "rounded-none": "border-radius: 0",
          "rounded-sm": "border-radius: 0.125rem",
          rounded: "border-radius: 0.25rem",
          "rounded-md": "border-radius: 0.375rem",
          "rounded-lg": "border-radius: 0.5rem",
          "rounded-xl": "border-radius: 0.75rem",
          "rounded-2xl": "border-radius: 1rem",
          "rounded-3xl": "border-radius: 1.5rem",
          "rounded-full": "border-radius: 9999px",

          // Border style fixo
          solid: "border-style: solid",
          dashed: "border-style: dashed",
          dotted: "border-style: dotted",
          double: "border-style: double",
          "border-none": "border: none",

          // Sombras
          "shadow-sm": "box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)",
          shadow:
            "box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
          "shadow-md": "box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1)",
          "shadow-lg": "box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1)",
          "shadow-xl": "box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1)",
          "shadow-2xl": "box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)",
          "shadow-none": "box-shadow: none",
          "shadow-inner": "box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",

          // Transições
          transition:
            "transition-property: all; transition-timing-function: cubic-bezier(0.4,0,0.2,1); transition-duration: 150ms",
          "transition-none": "transition-property: none",
          "transition-colors":
            "transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke; transition-timing-function: cubic-bezier(0.4,0,0.2,1); transition-duration: 150ms",
          "transition-opacity":
            "transition-property: opacity; transition-timing-function: cubic-bezier(0.4,0,0.2,1); transition-duration: 150ms",
          "transition-transform":
            "transition-property: transform; transition-timing-function: cubic-bezier(0.4,0,0.2,1); transition-duration: 150ms",
          "transition-translate":
            "transition-property: translate; transition-timing-function: cubic-bezier(0.4,0,0.2,1); transition-duration: 150ms",
          "transition-shadow":
            "transition-property: box-shadow; transition-timing-function: cubic-bezier(0.4,0,0.2,1); transition-duration: 150ms",

          // Cursor
          "cursor-pointer": "cursor: pointer",
          "cursor-default": "cursor: default",
          "cursor-not-allowed": "cursor: not-allowed",
          "cursor-wait": "cursor: wait",
          "cursor-text": "cursor: text",
          "cursor-grab": "cursor: grab",
          "cursor-grabbing": "cursor: grabbing",
          "pointer-events-none": "pointer-events: none",
          "pointer-events-auto": "pointer-events: auto",

          // Seleção / user-select
          "select-none": "user-select: none",
          "select-text": "user-select: text",
          "select-all": "user-select: all",

          // Objeto
          "object-contain": "object-fit: contain",
          "object-cover": "object-fit: cover",
          "object-fill": "object-fit: fill",
          "object-none": "object-fit: none",

          // Whitespace
          "whitespace-normal": "white-space: normal",
          "whitespace-nowrap": "white-space: nowrap",
          "whitespace-pre": "white-space: pre",
          "whitespace-pre-wrap": "white-space: pre-wrap",
          "whitespace-pre-line": "white-space: pre-line",

          // Visibilidade
          visible: "visibility: visible",
          invisible: "visibility: hidden",
          isolate: "isolation: isolate",
          "isolation-auto": "isolation: auto",

          // Blend (mix-blend-* e bg-blend-*)
          ...BLEND_FIXAS,

          // Mask (mask-*)
          ...MASK_FIXAS,

          // List
          "list-none": "list-style-type: none",
          "list-disc": "list-style-type: disc",
          "list-decimal": "list-style-type: decimal",

          // Resize
          resize: "resize: both",
          "resize-x": "resize: horizontal",
          "resize-y": "resize: vertical",
          "resize-none": "resize: none",

          // Misc
          "appearance-none": "-webkit-appearance: none; appearance: none",
          "outline-none": "outline: 2px solid transparent; outline-offset: 2px",
          "will-change-transform": "will-change: transform",
          "will-change-opacity": "will-change: opacity",

          // Animações
          "animate-spin": "animation: breeze-spin 1s linear infinite",
          "animate-ping":
            "animation: breeze-ping 1s cubic-bezier(0,0,0.2,1) infinite",
          "animate-pulse":
            "animation: breeze-pulse 2s cubic-bezier(0.4,0,0.6,1) infinite",
          "animate-bounce": "animation: breeze-bounce 1s infinite",
          "animate-fade-in": "animation: breeze-fade-in 0.3s ease-in-out",
          "animate-slide-in": "animation: breeze-slide-in 0.3s ease-out",

          // Scroll
          "scroll-smooth": "scroll-behavior: smooth",
          "scroll-auto": "scroll-behavior: auto",

          // Text overflow / wrapping
          "break-word": "overflow-wrap: break-word; word-break: break-word",
          "break-all": "word-break: break-all",
          "break-keep": "word-break: keep-all",
          "text-wrap": "text-wrap: wrap",
          "text-nowrap": "text-wrap: nowrap",
          "text-balance": "text-wrap: balance",
          "text-pretty": "text-wrap: pretty",

          // Line clamp
          "line-clamp-1":
            "overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 1",
          "line-clamp-2":
            "overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2",
          "line-clamp-3":
            "overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3",
          "line-clamp-4":
            "overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4",
          "line-clamp-5":
            "overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5",
          "line-clamp-6":
            "overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6",
          "line-clamp-none": "-webkit-line-clamp: unset",

          // Overflow extra
          "overflow-clip": "overflow: clip",
          "overflow-x-clip": "overflow-x: clip",
          "overflow-y-clip": "overflow-y: clip",

          // Acessibilidade
          "sr-only":
            "position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border-width: 0",
          "not-sr-only":
            "position: static; width: auto; height: auto; padding: 0; margin: 0; overflow: visible; clip: auto; white-space: normal",

          // Backface / touch
          "backface-hidden": "backface-visibility: hidden",
          "backface-visible": "backface-visibility: visible",
          "touch-none": "touch-action: none",
          "touch-auto": "touch-action: auto",
          "touch-pan-x": "touch-action: pan-x",
          "touch-pan-y": "touch-action: pan-y",
          "touch-pinch-zoom": "touch-action: pinch-zoom",

          // Scroll snap
          "snap-none": "scroll-snap-type: none",
          "snap-x": "scroll-snap-type: x mandatory",
          "snap-y": "scroll-snap-type: y mandatory",
          "snap-both": "scroll-snap-type: both mandatory",
          "snap-start": "scroll-snap-align: start",
          "snap-center": "scroll-snap-align: center",
          "snap-end": "scroll-snap-align: end",

          // Columns layout
          "col-auto": "grid-column: auto",
          "row-auto": "grid-row: auto",
          "col-full": "grid-column: 1 / -1",
          "row-full": "grid-row: 1 / -1",

          // Float / clear
          "float-left": "float: left",
          "float-right": "float: right",
          "float-none": "float: none",
          "clear-left": "clear: left",
          "clear-right": "clear: right",
          "clear-both": "clear: both",
          "clear-none": "clear: none",

          // Miscellaneous úteis
          "box-border": "box-sizing: border-box",
          "box-content": "box-sizing: content-box",
          "overscroll-auto": "overscroll-behavior: auto",
          "overscroll-contain": "overscroll-behavior: contain",
          "overscroll-none": "overscroll-behavior: none",
        },
      };
    }

    return {
      init,
      reiniciar,
      processar,
      build,
      buildElementos,
      exportar,
      prepararFunctions,
      use,
      addMapping,
      addVariant,
      addBreakpoint,
      addComponent,
      addFixedClass,
      addProcessor,
      obterStats,
      coletar,
    };
  })();

  // ═══════════════════════════════════════════════════════════════════════
  // API PÚBLICA
  // ═══════════════════════════════════════════════════════════════════════
  const BreezeCSS = {
    init: (c = {}) => Engine.init(c),
    reiniciar: () => Engine.reiniciar(),
    processar: () => Engine.processar(),
    build: (h, o) => Engine.build(h, o),
    buildElementos: (els, o) => Engine.buildElementos(els, o),

    /**
     * exportar(opcoes?)
     *
     * Exporta o CSS real gerado pelo BreezeCSS como ficheiro .css.
     *
     * Lê directamente o <style> injectado no browser (não o cache interno),
     * garantindo que o output reflecte o estado final da página — incluindo
     * transforms combinados e sem regras obsoletas.
     *
     * Seletores dinâmicos [data-breeze-id="bN"] são automaticamente
     * convertidos para seletores de classe CSS (.translate-x\[10px\], etc.),
     * tornando o ficheiro exportado portável e independente do Breeze.
     *
     * @param {object}  opcoes
     * @param {string}  opcoes.nome             – nome do ficheiro (sem .css). Default: 'breeze-output'
     * @param {boolean} opcoes.minificar         – minifica o output.           Default: false
     * @param {boolean} opcoes.incluirCabecalho  – adiciona comentário no topo. Default: true
     * @returns {string} CSS gerado
     *
     * @example
     * BreezeCSS.exportar()
     * BreezeCSS.exportar({ nome: 'meu-site', minificar: true })
     * BreezeCSS.exportar({ nome: 'estilos', incluirCabecalho: false })
     */
    exportar: (o = {}) => Engine.exportar(o),
    exportarAsync: async (o = {}) => { await Engine.prepararFunctions(); return Engine.exportar(o); },
    exportarPlugin: (nome, o = {}) => Engine.exportar({ ...o, apenasPlugin: nome, plugins: [nome] }),
    exportarPlugins: (o = {}) => {
      const nomes = ['glass', 'dividers', 'progress', 'scrollbar', 'backgrounds', 'preloader'];
      return Object.fromEntries(nomes.map(nome => [nome, Engine.exportar({ ...o, apenasPlugin: nome, plugins: [nome], nome: (o.nome || 'breeze') + '-' + nome })]));
    },

    use: (p) => Engine.use(p),
    addMapping: (p, pr) => Engine.addMapping(p, pr),
    addVariant: (n, ps) => Engine.addVariant(n, ps),
    addBreakpoint: (n, t) => Engine.addBreakpoint(n, t),
    addComponent: (n, c) => Engine.addComponent(n, c),
    addFixedClass: (n, e) => Engine.addFixedClass(n, e),
    addProcessor: (p, fn) => Engine.addProcessor(p, fn),
    stats: () => Engine.obterStats(),
    /** Remove as regras das classes que já não estão no DOM. Devolve quantas. */
    coletar: () => Engine.coletar(),
    versao: "2.4.0",
  };

  // Auto-init
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () =>
      BreezeCSS.init(global.BreezeConfig || {}),
    );
  } else {
    BreezeCSS.init(global.BreezeConfig || {});
  }

  global.BreezeCSS = BreezeCSS;
})(typeof window !== "undefined" ? window : globalThis);