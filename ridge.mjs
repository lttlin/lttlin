// node ridge.mjs lttlin > ridge.svg
const name = process.argv[2] ?? 'lttlin'
if (!/^[A-Za-z0-9-]{1,39}$/.test(name)) {
  throw new Error('Use 1–39 letters, digits or hyphens.')
}

// Turn a handle into the initial state of a 32-bit linear congruential generator.
let state = 1
for (const c of name) state = (Math.imul(state, 31) + c.charCodeAt(0)) >>> 0
function random() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0
  return state / 2 ** 32
}

const sunX = Math.round(735 + 342 * random())
const dusk = random() > 0.5
const sky = dusk ? ['#090F23', '#1A2044', '#713657', '#F57359']
                 : ['#08517D', '#299DAE', '#93DDC6', '#FFF1C9']
const stone = dusk ? ['#9B5266', '#673F60', '#373359', '#212545', '#10172E']
                   : ['#82AFBC', '#5D99B3', '#317597', '#194F75', '#0B2F51']
const ink = dusk ? '#080F21' : '#062239'
const light = dusk ? '#FF825D' : '#FFDD7C'
const out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360" width="1200" height="360">',
  `<title>${name} · ${dusk ? 'Dusk' : 'Dawn'} on the ridge</title>`]

function path(d, fill, extra = '') {
  out.push(`<path d="${d}" fill="${fill}" ${extra}/>`)
}

function gradient(id, colors, y1, y2) {
  out.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x2="0" y1="${y1}" y2="${y2}">`)
  colors.forEach((c, i) => out.push(`<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`))
  out.push('</linearGradient>')
}

const sy = dusk ? 144 : 135
gradient('sky', sky, 0, 308)
gradient('sun', dusk ? ['#FFDB86', '#FF8158', '#F93F6F'] : ['#FFFBD5', '#FFDC83'], sy - 98, sy + 98)
path('M0 0H1200V360H0Z', 'url(#sky)')
out.push(`<circle cx="${sunX}" cy="${sy}" r="98" fill="url(#sun)"/>`)
for (let i = 0; i < 7; i++) {
  path(`M${sunX - 101} ${sy + 13 * i - 4}h202v${i + 1}h-202Z`, 'url(#sky)')
}

for (let i = 0; i < 170; i++) {
  const x = Math.floor(6 + random() * 1188), y = Math.floor(5 + random() * 190)
  if (Math.hypot(x - sunX, y - sy) < 112 || (x < 490 && y > 55 && y < 181)) continue
  const r = random()
  path(`M${x} ${y}` + (r > .94 ? 'l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z' : 'h2v2h-2Z'),
       '#FFF4D9', `opacity="${r.toFixed(2)}"`)
}

// Each octave doubles the number of peaks and reduces their height.
function ridge(y, height, segments, samples = 230) {
  let row = Array.from({ length: segments + 1 }, () => y + (random() - .5) * height)
  while (row.length < samples) {
    height *= .57
    const next = [row[0]]
    for (let i = 1; i < row.length; i++) {
      next.push((row[i - 1] + row[i]) / 2 + (random() - .5) * height, row[i])
    }
    row = next
  }
  return row
}

const bell = x => Math.exp(-x * x)

function silhouette(row) {
  return row.map((y, i) => Math.round(1200 * i / (row.length - 1)) + ' ' + Math.round(y)).join(' ')
}

path('M506 111l92-43-90 45Z M1004 80l48-22-47 23Z', '#FFF4D9', 'opacity=".72"')

stone.forEach((color, i) => {
  const row = ridge(222 + i * 17, 66 + i * 8, 18 - i * 3)
  // Let the skyline dip below the lettering and the sun.
  row.forEach((v, j) => {
    const x = 1200 * j / (row.length - 1)
    row[j] = v + 33 * bell((x - 260) / 215) + 18 * bell((x - sunX) / 98)
  })

  // Find a summit for the radio mast on the far side of the sun.
  if (i === 3) {
    const search = Math.round((row.length - 1) * (sunX < 910 ? .83 : .43))
    const peak = Math.min(...row.slice(search, search + 35))
    const x = Math.round(1200 * row.indexOf(peak) / (row.length - 1))
    out.push(`<g transform="translate(${x} ${Math.round(peak)})">`)
    path('M-5 10L-1-44H1L5 10ZM-1-44v-24h2v24ZM-8-26h16v2H-8ZM-5-40h10v2H-5Z', color)
    path('M-26 26L0-44 26 26', 'none', `stroke="${color}"`)
    out.push('<circle cy="-68" r="11" fill="#FF8245" opacity=".17"/>')
    path('M-2-70h4v4h-4Z', '#FFDB8D')
    out.push('</g>')
  }
  path('M' + silhouette(row) + 'V360H0Z', color)
})

// Closely spaced profiles form a wireframe in the foreground.
const back = ridge(0, 40, 5, 120), front = ridge(0, 47, 5, 120)
for (let i = 0; i < 26; i++) {
  const t = i / 25
  const row = back.map((v, j) => {
    const x = j / (back.length - 1)
    const wave = Math.sin(x * 9 - t * 3 + (dusk ? -1 : 1))
    return 296 + t * 126 + wave * 34 + v * (1 - t) + front[j] * t
  })
  const line = `M-2 ${Math.round(row[0])}L${silhouette(row)}H1202V440H-2Z`
  const opacity = (.65 - t * .55).toFixed(2)
  path(line, ink, `stroke="#75EAD4" stroke-opacity="${opacity}" stroke-width="1.4"`)
}

// A six-letter pixel signature. Other handles use a monospace fallback.
const glyphs = {
  l: 'M0 0h2v7h2v2H1V8H0Z',
  L: 'M0 0h2v7h4v2H0Z',
  t: 'M1 1h2v2h2v2H3v2h2v2H2V8H1V5H0V3h1Z',
  i: 'M0 0h2v2H0ZM0 3h2v6H0Z',
  n: 'M0 3h5v1h1v5H4V5H2v4H0Z'
}
if (/^ltt[lL]in$/.test(name)) {
  let x = 0
  out.push('<g transform="translate(74 78) scale(10)">')
  for (const letter of name) {
    path(glyphs[letter], '#FFFAEC', `transform="translate(${x})"`)
    x += { l: 5, L: 7, t: 6, i: 3, n: 7 }[letter]
  }
  path(`M${x} 7h5v2h-5Z`, light)
  out.push('</g>')
} else {
  const size = Math.min(100, Math.floor(800 / name.length))
  out.push(`<text x="72" y="158" fill="#FFFAEC" font-family="monospace" font-size="${size}" font-weight="bold">${name}</text>`)
}

console.log(out.join('\n') + '\n</svg>')
