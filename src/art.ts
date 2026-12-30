// Small illustrations for the landmark switcher, drawn in a shared 100 x 54 frame.
const repeat = (n: number, step: number, s: string) =>
  Array.from({ length: n }, (_, i) => '<g transform="translate(' + step * i + ' 0)">' + s + '</g>').join(
    '',
  )
// The cards shrink to 78 px on phones. Keep shadows and highlights broad.
const at = (x: number, y: number, size: number, shape: string) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${shape}</g>`
const mirror = (left: string) => left + `<g transform="translate(100 0) scale(-1 1)">${left}</g>`
const palm = (x: number, y: number, size = 1) =>
  at(
    x,
    y,
    size,
    `<path fill="#95603c" d="M-1 0q2-14 0-25h2L2 0"/>
  <path fill="#397555" d="M0-24q-9-2-10 7 5-5 9-5-6 1-5 9l6-9q4 1 6 8 3-6-4-9 5 0 9 4-2-7-11-5"/>
  <path fill="#87a849" d="M0-23q-3-9-12-3 5-1 12 3-7-5-2-11l3 9q3-8 11-5-6 1-12 7"/> `,
  )
const tree = (x: number, y: number, size = 1) =>
  at(
    x,
    y,
    size,
    `<path d="M0 0v-15" stroke="#895337" stroke-width="2.5"/>
  <ellipse cy="-15" rx="8" ry="10" fill="#3f7b4e"/><ellipse cx="-2" cy="-18" rx="6" ry="8" fill="#8aae53"/>`,
  )
const car = (x: number, y: number, color: string, size = 1) =>
  at(
    x,
    y,
    size,
    `<path fill="${color}" d="M-8-1v-4l3-1 2-3h6l3 3 3 1v4"/>
  <path fill="#355465" d="M-4-5l2-3h4l2 3"/><circle cx="-4" cy="-1.5" r="2" fill="#323941"/><circle cx="5" cy="-1.5" r="2" fill="#323941"/>`,
  )
const truck = (x: number, y: number, color: string) =>
  at(
    x,
    y,
    1,
    `<path d="M0-12h17v10H0" fill="${color}"/><path d="M17-9h6l3 5v2h-9" fill="#ffedc7"/>
  <path d="M19-8h3l2 4h-5" fill="#315468"/><path d="M0-3h26" stroke="#5a5048" stroke-width="2"/>
  <circle cx="5" cy="-2" r="2.5" fill="#333942"/><circle cx="21" cy="-2" r="2.5" fill="#333942"/>`,
  )
const campus = (
  front: string,
) => `<path fill="#b35032" d="M11 23h78v24H11z"/><path stroke="#ffedc6" stroke-width="2" d="M10 23h80M10 34h80"/>
${repeat(12, 6, '<path fill="#533f37" d="M15 32v-5q2-4 4 0v5zm0 14v-8q2-4 4 0v8z"/>')}${front}${tree(9, 47, 0.81)}${tree(90, 47, 0.86)}`
const lane = (paint: string[], avenue = false) =>
  paint
    .map((wall, i) =>
      at(
        10 + i * 27,
        47,
        1,
        `<path fill="${wall}" d="M0 0v-28h6v-6h11v6h10V0"/><path d="M2 0v-11h12V0m3-4v-7h7v7M3-14v-11h8v11m4-3v-8h9v8" fill="#3a504d"/><path stroke="#fff6db" stroke-width="2" d="M0-28h27M0-13h27m-13-3h13"/><path stroke="#774534" stroke-width="2" d="M3-3h10M3-7h10"/>`,
      ),
    )
    .join('') +
  (avenue ? palm(24, 48, 1.2) : tree(13, 46, 0.74)) +
  car(68, 49, '#e6dfce', 1.3)
const green = (feature: string, palms = false) =>
  `<ellipse cx="50" cy="42" rx="44" ry="9" fill="#7da645"/><ellipse cx="50" cy="41" rx="32" ry="6" stroke="#f3d6a1" stroke-width="3" fill="none"/>${(palms ? palm : tree)(19, 43, 1.27)}${tree(80, 42, 0.97)}${feature}`
const stand = `<path fill="#80523b" d="M8 28h84v12l-12 7H20L8 40"/><rect x="5" y="17" width="90" height="24" rx="12" fill="#f7e5c7" stroke="#aa8764" stroke-width="3"/><rect x="16" y="22" width="68" height="14" rx="5" fill="#7e9e43"/><path stroke="#fff8d6" d="M50 22v14m-32-7h7m50 0h7"/>${mirror('<path d="M14 22V8" stroke="#575356" stroke-width="2"/><path fill="#514e4b" d="M7 6h14v5H7z"/>')}`
const clinic = (face: string, color: string) =>
  `<path d="M12 47V20h76v27" fill="${face}"/>${repeat(9, 8, '<path fill="#37575c" d="M15 24h5v6h-5zm0 10h5v6h-5"/>')}<path fill="${color}" d="M34 47V10h32v37"/><path fill="#3b5156" d="M40 47V23h20v24"/><path stroke="#ffefd2" stroke-width="3" d="M50 12v9m-5-4.5h10M36 36h28"/>${tree(10, 47, 0.83)}${car(80, 48, 'white', 1.1)}`
const dome =
  '<path fill="#218075" d="M34 25Q30 16 50 6q20 10 16 19"/><path d="M50 9V3" stroke="#b6903e" stroke-width="2"/><path fill="#fff3d2" d="M30 46V24h40v22"/>' +
  repeat(3, 11, '<path fill="#51382b" d="M35 46V32l4-4 4 4v14"/>')
const gateway =
  '<path fill="#984633" d="M18 47V21h10v-5h44v5h10v26H69V28H31v19"/><path d="M15 22h70M26 16h48M20 36h10m40 0h10" stroke="#ffdfac" stroke-width="3"/>'
const gazebo =
  '<path d="M32 42V25m36 17V25" stroke="#774427" stroke-width="4"/><path fill="#b24924" d="M23 27l27-16 27 16"/><path stroke="#995b40" stroke-width="4" d="M38 36h24"/>'
const stopArt: Record<string, string> = {
  madinay: lane(['#c97f59', '#eed9bb', '#a87654'], true),
  parkRowWest: lane(['#deb792', '#bb7857', '#ffc686']) + tree(46, 48, 1.26),
  gulbergRows: lane(['#bd693a', '#d4a583', '#a65e3c']) + palm(85, 47),
  dps: campus(at(18, 10, 0.64, dome)),
  fgs: campus(
    '<path fill="#fae9cc" d="M34 47V13h32v34"/><path fill="#376052" d="M40 47V29h20v18M28 17h44v7H28"/>',
  ),
  hockey: stand,
  samanabad:
    stand + '<path fill="#b0442c" d="M30 26v-9Q50 3 70 17v9"/><path fill="#f5dfbd" d="M34 26v-6h32v6"/>',
  mujahid: clinic('#959fa4', '#b01733'),
  pessi: clinic('#dfb27c', '#985532'),
  samHospital: clinic('#f0d6bd', '#376650'),
  edenmosque:
    dome +
    mirror(
      '<path fill="#f2daa8" d="M19 47V14l4-8 4 8v33"/><path d="M17 16h12m-11 8h10" stroke="#a34c22" stroke-width="3"/>',
    ) +
    tree(14, 48, 0.7),
  edencircle: green(
    '<ellipse cx="50" cy="39" rx="19" ry="6" fill="#6cabad" stroke="#b9794a" stroke-width="3"/><path d="M50 36V21m0 11q-11-18-16-4m16 4q11-18 16-4" stroke="#7cb4c5" stroke-width="3" fill="none"/>',
  ),
  golf: green(
    '<path stroke="#654c38" stroke-width="2" d="M44 42V7"/><path fill="#bb3522" d="M45 7l24 6-24 7"/><circle cx="56" cy="40" r="3" fill="#fff"/>',
  ),
  quba: green(at(14, 6, 0.72, dome)),
  saeed: green(
    '<path d="M32 42l8-21h20l9 21m-20-7V21" fill="none" stroke="#cb4926" stroke-width="3"/><path d="M43 36h12" stroke="#375760" stroke-width="4"/>',
  ),
  dakkan: green(gazebo),
  edenpark: green(gazebo, true),
  madinapark: green(tree(42, 43, 1.42) + palm(62, 44)),
  khayabanPark: green(palm(41, 43, 1.18) + tree(57, 45, 0.76), true),
  khayaban: gateway + palm(12, 47) + palm(89, 47),
  metro:
    '<path d="M10 47V14h80v33" fill="#164d88"/><path d="M14 32h57l-5 9H9" fill="#f0e7d7"/><text x="50" y="27" text-anchor="middle" font-size="13" font-weight="900" fill="#ffcf46">METRO</text>' +
    car(42, 48, '#c12520') +
    car(65, 48, '#f3e7da'),
  boulevard:
    '<path fill="#a66541" d="M9 47V18h15v-7h52v7h15v29"/>' +
    repeat(
      3,
      21,
      '<path stroke="#ffedca" stroke-width="4" fill="#364d5c" d="M21 47V27a8 8 0 0 1 16 0v20"/>',
    ) +
    palm(13, 48, 0.92) +
    palm(87, 48, 0.92),
}
const shapes: Record<string, string> = {
  ...stopArt,

  gcuf: campus(
    `<path fill="#9d3820" d="M34 47V18h10V8h12v10h10v29"/><circle cx="50" cy="14" r="4" fill="#ffedca"/><path stroke="#743720" d="M50 11v3h2"/>${repeat(3, 9, '<path fill="#442d24" stroke="#f9d0a0" d="M37 47V31l4-5 3 5v16"/>')}`,
  ),
  ntu: campus(
    `<path fill="#d6784b" d="M23 47V17h54v30"/><path fill="#394e54" d="M28 47V21h44v26"/>${repeat(7, 6, '<path d="M32 22v25" stroke="#f6e9d2" stroke-width="2"/>')}<path d="M20 31h60l-4 5H23" fill="#ffefcd"/>`,
  ),
  fmu: campus(
    `<path fill="#e0ac84" d="M35 47V13h30v34"/><path fill="#444c48" d="M43 47V20h14v27"/>${repeat(4, 6, '<path fill="#f4deb8" d="M39 47V17h4v30"/>')}<rect x="29" y="32" width="42" height="7" rx="1" fill="#662f60"/><path stroke="#fff" stroke-width="2" d="M35 35h30"/>`,
  ),
  gcwuf: `<path fill="#9d432a" d="M19 47V20h14v8h6V13h22v15h6v-8h14v27H67V35h-6v12H39V35h-6v12"/><path fill="#f7d493" d="M44 47V28l6-7 6 7v19"/><path fill="#524136" d="M46 47V29l4-5 4 5v18"/>${mirror('<path fill="#347694" d="M23 24h6v19h-6z"/><path stroke="#fff1cb" d="M23 33l3-5 3 5-3 5z"/>')}${tree(14, 47, 0.8)}${tree(86, 47, 0.8)}`,
  lyall: `<path fill="#ae9a7c" d="M24 47v-4h6v-5h6v-6h28v6h6v5h6v4"/><path fill="#fffae7" d="M29 43v-4h7v-6h28v6h6v4M32 17h36l-5 4H37zm5-2Q50-2 63 15"/>${repeat(4, 7, '<path d="M39 20v13" stroke="#fffdf4" stroke-width="4"/>')}<path stroke="#a48150" d="M50 9V3M32 16h36M33 34h34"/>${tree(15, 46)}${tree(84, 46)}`,
  jet: `<ellipse cx="50" cy="44" rx="35" ry="6" fill="#79b8bb"/><path fill="#817967" d="M40 45l11-23 7 23"/><g transform="rotate(24 50 25)"><path fill="#555f63" d="M10 25l22-5h12L29 8h10l24 12h10l6-10h6l-2 18H56L42 42h-9l10-14H26"/><path fill="#9ba8a4" d="M10 25h73v3H26"/><path fill="#1b383c" d="M27 21q3-9 14-1"/></g>`,
  baber: `<path stroke="#947862" stroke-width="4" d="M36 47V21m28 26V21M50 47V21M36 33h28M37 44h26"/><path fill="#dab893" d="M25 13q25-14 50 0v12H25"/><path stroke="#44736a" stroke-width="3" d="M24 13h52M24 25h52"/>${tree(18, 47)}${tree(79, 47)}`,
  sindbad: `<path fill="none" stroke="#88492b" stroke-width="3" d="M40 45V12m-19 9h38M21 21v14m38-14v14"/>${['#df5930', '#43868f', '#e5a834'].map((c, i) => at(20 + 20 * i, i === 1 ? 14 : 21, 1, '<ellipse rx="10" ry="12" fill="' + c + '"/><ellipse rx="4" ry="12" fill="#ffdfae"/><path fill="#714530" d="M-4 14h8v6h-8"/>')).join('')}<path d="M67 47l12-28 11 28" fill="none" stroke="#bf5035" stroke-width="3"/><path d="M60 39q15 12 32-8l-4 11-16 4" fill="#ab6433"/>`,
  kaleem: `<ellipse cx="50" cy="39" rx="41" ry="10" fill="#8daf58"/><ellipse cx="50" cy="38" rx="31" ry="7" fill="none" stroke="#eed09b" stroke-width="3"/>${tree(24, 38, 1.44)}${tree(64, 34)}${tree(78, 41, 1.55)}${tree(39, 39, 0.93)}`,
  dhobi: `<path fill="#a2b054" d="M8 45l13-21h58l13 21"/><path d="M28 36h21" stroke="#e6c084" stroke-width="5"/><ellipse cx="70" cy="35" rx="12" ry="6" fill="#daab75" stroke="#fff2c8" stroke-width="2"/>${tree(16, 36)}${tree(81, 33, 0.8)}`,
  sitara: `<path fill="#a5472e" d="M14 47V14h72v33"/><path fill="#863524" d="M37 47V8h26v39"/>${repeat(4, 7, '<path stroke="#362f30" stroke-width="4" stroke-dasharray="3 3" d="M18 20h17m8 0h16m9 0h17"/>')}<path fill="#f49e67" d="M37 36h26v4H37"/>${tree(11, 47, 0.74)}${tree(89, 47, 0.7)}`,
  bc: `<path fill="#c4633f" d="M14 47V19l22-7h19l31 8v27"/>${repeat(4, 8, '<path stroke="#39494d" stroke-width="4.9" fill="none" d="M18 24l19-6h16l30 7"/>')}<path d="M36 13v34m18-34v34" stroke="#e19769" stroke-width="3"/><path d="M14 40h72" stroke="#75392c" stroke-width="4"/>`,

  paradise: `<path fill="#cb955a" d="M31 47V10h7V5h30v42"/>
  <path fill="#286965" d="M32 46V10l17-5q12-2 18 3v36q-9 5-18 2"/>
  <path d="M35 11v34m5-35v35m5-37v37m5-39v40m6-41v41m6-41v40" stroke="#96bfad" stroke-width="1.35"/>
  ${Array.from({ length: 10 }, (_, i) => '<path stroke="#dbb77e" stroke-width="1.5" fill="none" d="M31 ' + (11 + 3.7 * i) + 'l17-3q12-2 20 1"/>').join('')}
  <path stroke="#fcedc2" stroke-width="3" d="M29 37h41"/>
  <path fill="#285651" d="M44 39h14v9H44z"/>${palm(22, 47, 0.83)}${palm(75, 47, 0.71)}${car(65, 49, '#cc613c', 0.8)}`,
  meezan: `<path fill="#a74d36" d="M53 47V18h26v29"/>
  ${repeat(4, 6, '<path d="M56 22h3v21h-3" fill="#553537"/>')}
  <path d="M53 23h26m-26 5h26m-26 5h26m-26 5h26" stroke="#e9b080" stroke-width="2"/>
  <path fill="#2d586e" d="M24 47V9q14-7 32-1v39"/><path fill="#659db2" d="M28 47V8Q36 4 44 5v42"/>
  ${Array.from({ length: 12 }, (_, i) => '<path fill="none" stroke="#f7dfb9" stroke-width="1.5" d="M23 ' + (9 + 3 * i) + 'q14-6 34-1"/>').join('')}
  <path fill="#234258" d="M22 39h36v7H22z"/><path fill="#e1b26f" d="M34 41h9v6h-9"/>
  ${tree(17, 47, 0.78)}${tree(81, 47, 0.7)}${car(60, 49, '#dda12f', 0.85)}`,
  residentia: `<path d="M15 47V9h22v7h32v5h15v26" fill="#b66043"/>
  <path fill="#314f6c" d="M19 11h14v34H19zm21 7h25v26H40zm29 5h12v21H69z"/>
  <path d="M13 9h25m-1 7h34m-4 5h19M13 26h72" stroke="#986238" stroke-width="3"/>
  <path d="M22 13v12m8-12v12m17-7v8m10-8v8" stroke="#f5cb8c" stroke-width="2"/>
  ${repeat(7, 10, '<path d="M16 47v-7q4-6 8 0v7m-8-11v-5q4-6 8 0v5z" stroke-width="1.7" stroke="#fbe1b8" fill="#3d5159"/>')}
  <path d="M15 45V6m21 40V6m48 40V19" stroke="#ecc18c" stroke-width="3"/>${palm(12, 47, 0.8)}${palm(87, 47, 0.74)}${car(50, 49, '#f5bc42', 0.7)}`,
  tower: `<path fill="#a9472a" d="M38 48h24v3H38zM40 46V32h2V18h1V8h14v10h1v14h2v14z"/>
  <path fill="#e8814d" d="M41 45V32h2V19h1V9h8v36z"/><path fill="#af4f31" d="M46 7q0-6 4-6 4 1 4 6"/>
  <path d="M42 8h16M41 18h18M40 30h20M38 46h24" stroke="#ffe9b8" stroke-width="2"/>
  <circle cx="50" cy="13" r="4.35" fill="#fff6da" stroke="#893d26"/><path stroke="#482f28" d="m48 11 2 2 3-1"/>
  <path fill="#663a30" d="M46 45v-6a4 4 0 0 1 8 0v6zM45 28v-5a2 2 0 0 1 4 0v5zM51 28v-5a2 2 0 0 1 4 0v5z"/>
  <path stroke="#ffe8ac" d="M43 33v11m14 0V33M44 20v8m12-8v8M43 6v2m14-2v2"/>`,
  gate: `<path fill="#c77741" d="M19 48V21h18v-8h26v8h18v27H64v-7a14 14 0 0 0-28 0v7z"/>
  <path fill="#eda868" d="M20 22h15v24H20zM65 22h14v24H65zM39 14h22v9H39z"/>
  <path d="M18 21h19M63 21h19M35 13h30M32 24h36M18 45h19M63 45h19" stroke="#8d4f30" stroke-width="3"/>
  <path fill="#9d4f2c" d="M23 42v-8a4 4 0 0 1 8 0v8zM69 42v-8a4 4 0 0 1 8 0v8z"/>
  <path stroke="#ffe1a5" stroke-width="2" fill="none" d="M35 47v-6a15 15 0 0 1 30 0v6M18 26h16M66 26h16M42 18h16"/>
  ${repeat(5, 5, '<path d="M38 12V8h3v4" fill="#e69953"/>')}`,
  fountain: `<ellipse cx="50" cy="46" rx="36" ry="5" fill="#62b5bf"/><ellipse cx="50" cy="44" rx="22" ry="3" fill="#a8603c"/>
  <path fill="#edb875" d="M32 22a18 15 0 0 1 36 0z"/><path fill="#fff0c9" d="M36 21Q41 7 50 7q-7 3-7 14"/>
  <path d="M50 2v7M29 22h42M29 42h42" stroke="#994d2f" stroke-width="3"/>
  ${repeat(5, 8.5, '<path d="M31 24h4v17h-4z" fill="#d18b54"/><path d="M31 26h2v13h-2z" fill="#ffe4af"/>')}
  <path d="M31 44q-11-24-15-6M69 44q11-24 15-6" fill="none" stroke="#79c9df" stroke-width="2"/>`,
  garden: `<path fill="#70a156" d="M5 46Q19 34 46 41Q74 35 95 46L58 50H33z"/><path fill="#f4d695" d="M35 50q36-9 8-12 34 1 7 12"/>
  ${[13, 27, 40, 65, 77, 87].map((x, i) => '<g transform="translate(' + x + ' 41) scale(' + [0.73, 1.15, 0.6, 0.9, 1.2, 0.67][i] + ')"><path d="M-1 2v-19h3V2" fill="#76552e"/><ellipse cy="-20" rx="10" ry="12" fill="#387850"/><ellipse cy="-23" cx="-3" rx="8" ry="10" fill="#85aa47"/></g>').join('')}
  <g fill="#e99568"><circle cx="20" cy="45" r="2"/><circle cx="24" cy="43" r="2"/><circle cx="72" cy="45" r="2"/></g>`,
  stadium: `<path d="M15 31V12m70 19V12M30 27V8m40 19V8" stroke="#54625b" stroke-width="1.5"/>
  <path d="M10 13h10M80 13h10M25 9h10M65 9h10" stroke="#477073" stroke-width="5"/>
  <path fill="#bc8c61" d="M8 32h84l-5 11q-33 13-74 0z"/><path d="M10 37q40 15 80 0" stroke="#ffe4b4" stroke-width="3" fill="none"/>
  <ellipse cx="50" cy="32" rx="42" ry="11" fill="#fdf3d9"/><ellipse cx="50" cy="32" rx="37" ry="9" fill="#548c94"/><ellipse cx="50" cy="34" rx="31" ry="6" fill="#92b858"/><path d="M43 34h14" stroke="#eed697" stroke-width="3"/>`,

  abdullah: `<path fill="#5e6668" d="M3 50l26-20h44l24 20z"/>${palm(11, 44)}${palm(89, 43)}
  <path fill="#503928" d="M13 41V12h73v30H68V21H21v20z"/>
  <path fill="#c7a577" d="M68 11h19v32H68zM14 10h54v10H14z"/>
  ${repeat(18, 3, '<path d="M15 11v9" stroke="#513a28" stroke-width="1.5"/>')}
  ${repeat(3, 3, '<path d="M15 21v21" stroke="#d3b688" stroke-width="1.4"/>')}
  <path fill="#7c5b39" d="M36 19h17v24H36z"/><circle fill="#fbdfa3" cx="44.5" cy="25" r="5"/>
  <path fill="#add0c7" stroke="#fff0d3" d="M38 32h13v7H38z"/><circle fill="#176455" cx="77" cy="21" r="5"/>
  <path stroke="#fff9d9" d="M70 30h14m-13 4h12" stroke-width="2"/>${car(60, 45, '#fdf7e8', 0.77)}`,
  mcdonalds: `<path fill="#513831" d="M14 22h71v22H14z"/><path fill="#42565a" d="M32 30h47v14H32z"/>
  ${repeat(6, 9, '<path d="M32 29v15" stroke="#c5ccc3" stroke-width="1.4"/>')}
  <path fill="#c71f26" d="M13 10h16v34H13z"/><path d="M15 22q3-18 6 0 3-18 6 0" stroke="#ffca07" fill="none" stroke-width="2.4"/>
  <path stroke="#fff0d7" stroke-width="3" d="M11 29h77"/><path stroke="#503e32" stroke-width="2.3" d="M48 22V10h32v12"/>
  ${repeat(3, 14, '<path d="M36 22v-6" stroke="#4d4139" stroke-width="1.4"/><path fill="#df352e" d="M29 17l7-5 7 5z"/>')}
  ${tree(87, 45, 0.72)}${car(36, 46, '#e8e8db')}`,
  kfc: `<path fill="#313238" d="M12 11h76v33H12z"/><path fill="#62818a" d="M24 17h41v23H24z"/>
  ${repeat(6, 8, '<path stroke="#333438" stroke-width="2" d="M24 16v25"/>')}
  <path d="M22 28h47" stroke="#252a30" stroke-width="2"/><path d="M25 43L15 13h57l10 30z" fill="none" stroke="#d9262e" stroke-width="4"/>
  <path fill="#fff5df" d="M64 19h15v17H64z"/>${repeat(3, 4, '<path stroke="#d9262e" stroke-width="2.5" d="M67 19v7"/>')}
  <text x="65" y="33" font-size="6.5" font-weight="900">KFC</text>${tree(12, 45, 0.69)}${car(41, 45, '#faf6e5')}`,
  ayesha: `${tree(15, 44, 1.22)}${tree(28, 39, 0.86)}${tree(74, 39, 1.25)}${tree(87, 44, 0.76)}
  <ellipse cx="50" cy="44" rx="46" ry="6.5" fill="#8eb34f"/><path d="M22 50q10-8 52-9-31 4-36 10" fill="#f5d690"/>
  <path fill="#ce6432" d="M11 30l13-11 13 11z"/><path fill="#f4aa52" d="M11 30l13-11-3 11"/>
  <path d="M14 31v11m6-11v11m8-11v11m6-11v11M10 30h28M10 43h28" stroke="#884838" stroke-width="2"/>
  <path d="M44 43V21h13v22m-12-7h12m-12-5h12" stroke="#366b67" stroke-width="2" fill="none"/>
  <path fill="#dc6236" d="M40 23l11-10 10 10"/><path d="M43 30h15q8 0 12 8t9 4" stroke="#da652d" stroke-width="5" fill="none"/>
  <path d="M43 29h15q8 0 12 8t9 4" stroke="#ffc547" stroke-width="3" fill="none"/>
  <path d="M79 44h11m-10-3h9" stroke="#975936" stroke-width="2"/>`,
  amina: `<path d="M10 45V18h9v-6h15v6h15v27" fill="#eab383"/>
  <path d="M12 45V20h37v25" fill="#fff3d3"/><path d="M9 17h39v3H9zm0 12h40v3H9z" fill="#a26043"/>
  <path d="M16 22h11v7H16zm15 0h11v7H31zM15 34h19v11H15z" fill="#426470"/>
  <path d="M36 45V33h10v12" fill="#97603c"/><path d="M19 34h11M14 27h16" stroke="#efa251" stroke-width="3"/>
  <path fill="#c4845c" d="M47 46V9h18v6h24v31z"/><path d="M49 46V11h14v34z" fill="#995938"/>
  <path d="M54 14h5v27h-5z" fill="#77402f"/><path d="M63 16h25v27H63z" fill="#ffedcc"/>
  <path d="M66 19h18v10H66zm0 14h17v12H66z" fill="#396674"/><path d="M66 19h10L66 29zM76 19h5l-9 10h-4z" fill="#79b3bd"/>
  <path d="M62 29h28M61 16h29M46 10h20" stroke="#673f30" stroke-width="2.5"/>
  <path d="M70 35v10m5-10v10m5-10v10" stroke="#967462" stroke-width="2"/>
  <path fill="#4a657e" d="M65 10l5-6h15l-5 6z"/><path d="M71 10l5-6M76 10l5-6M69 7h13" stroke="#a9cbd4"/>
  ${tree(12, 47, 0.8)}${palm(88, 46, 0.96)}${car(35, 48, '#ce5730', 1.1)}`,
  galleria: `<path fill="#c9976b" d="M29 46V16h42v30z"/>
  <path fill="#89513f" d="M27 15l10-6h26l10 6z"/><path fill="#ffefcc" d="M40 47V12h20v35"/>
  <path d="M42 12q1-8 8-9 7 1 8 9" fill="#b13f29"/><path d="M44 11q3-7 6-8l-2 8" fill="#e47a42"/>
  <path d="M50 1v4m-10 7h20M41 27h18" stroke="#a45b25" stroke-width="2"/>
  <circle cx="50" cy="19" r="5.6" fill="#fff8df" stroke="#8e502d" stroke-width="1.6"/><path d="M50 15v4l3 1" stroke="#6e3924" stroke-width="1.7" fill="none"/>
  <path d="M45 47v-9a5 5 0 0 1 10 0v9" fill="#2a4951"/>
  ${mirror(`<path d="M11 44V21h30v23" fill="#a56842"/><path d="M13 44V29h26v15" fill="#4e5964"/>
  <path d="M22 14v-3q4-8 8 0v3" fill="#be6138"/><path d="M21 13h10" stroke="#ffefbb" stroke-width="2"/>
  <path d="M10 22l8-9h16l8 9" fill="#b54129"/><path d="M22 14v-3q4-8 8 0v3" fill="#be6138"/><path d="M21 13h10" stroke="#ffefbb" stroke-width="2"/>
  <path d="M10 22l8-9h3l-3 9" fill="#ec8148"/>
  <path d="M9 28v-6l17-5 17 5v6z" fill="#fff4d8"/><path d="M13 23l13-4 13 4" fill="#e6b977"/>
  ${repeat(5, 6, '<path fill="#ffefc7" d="M12 28h3v16h-3"/><path d="M12 30h3m-3 12h3" stroke="#dda049" stroke-width="2"/>')}
  <path d="M10 27h32M9 45h33M7 48h36" stroke="#c88843" stroke-width="2"/>
  <path d="M10 46h32" stroke="#fff4df" stroke-width="1.4"/>`)}`,
  kohinoor: `<path fill="#c59270" d="M8 45V18h84v27"/><path d="M10 45V21h80v24" fill="#466577"/>
  <path d="M10 22h24L10 35zm62 12 14-12h4L79 34z" fill="#71a9b8"/>
  ${repeat(10, 8, '<path d="M11 21v24" stroke="#f9d5a6" stroke-width="1.4"/>')}
  <path d="M8 19h84M8 35h84" stroke="#ffedce" stroke-width="3"/>
  <path d="M8 28h84" stroke="#ffedce" stroke-width="1.3"/>
  ${repeat(2, 56, '<path d="M12 23h9v9h-9" fill="#ec9f36"/><path d="M23 23h8v9h-8" fill="#de6047"/><path d="M14 29h5m6 0h4" stroke="#ffefbd" stroke-width="2"/>')}
  <path d="M36 43V12h28v31" fill="#d9af78"/><path d="M38 45V30h24v15" fill="#224950"/><path d="M42 45V32h3v13m10 0V32h3v13" fill="#ffdfa9"/>
  <path d="M32 13h36v20H32z" fill="#03543f" stroke="#fff6d1" stroke-width="1.5"/>
  <text x="50" y="25" font-size="6" font-weight="800" text-anchor="middle" fill="#fff9d5">AL-FATAH</text>
  <path d="M40 29h20" stroke="#dfa350" stroke-width="2"/>${palm(10, 46, 0.8)}${car(24, 48, '#bd4429', 0.84)}${car(78, 48, '#ffebb8')}`,
  dground: `<path d="M9 20h82c-2 36-79 36-82 0z" fill="#86ad4e" stroke="#447e48" stroke-width="4"/>
  <path d="M50 19v27M24 20l49 20M17 34l61-14M32 42l37-21" stroke="#fbe4a5" stroke-width="2"/>
  <path d="M24 30l6-26 6 26M25 22l9-4-6-5 4-3M35 25l-9-5" stroke="#76604e" stroke-width="1.6" fill="none"/>
  <path d="M30 1v8" stroke="#da492d" stroke-width="3"/>
  <ellipse cx="51" cy="30" rx="14" ry="7" fill="#49a7b5" stroke="#fff3c9" stroke-width="3"/>
  <path d="M40 26q6-17 11 4 5-22 11-4M51 28V12" stroke="#63bed1" stroke-width="2.3" fill="none"/>
  <path d="M48 30q-5-14-7-4m13 4q5-14 7-4" fill="none" stroke="#fff5ca" stroke-width="1.4"/>
  ${tree(12, 24, 0.65)}${tree(80, 22, 0.72)}${tree(88, 28, 0.63)}${tree(25, 45, 0.44)}${tree(74, 44, 0.45)}`,

  kashmir: `${tree(14, 32, 0.9)}${tree(86, 32, 0.9)}
  <path d="M12 21h76v15H12" fill="#dcb78c"/><path d="M20 34v-7l5-4h50l5 4v7" fill="#313e41"/>
  <path d="M27 32h46l19 18H8z" fill="#596770"/><path d="M50 33l3 17h-6z" fill="#ffc957"/>
  ${mirror(`<path d="M5 48V26l25 3v5z" fill="#ae825d"/><path d="M5 42V28l25 2v2z" fill="#dfb780"/>
  <path d="M5 38l25-7M5 27l25 3" stroke="#42a798" stroke-width="2"/>
  <path d="M5 47l26-13M19 49l17-15" stroke="#fff4cb" stroke-width="1.8"/>
  <path d="M33 48l9-14" stroke="#fff4cb" stroke-width="2" stroke-dasharray="5 3"/>`)}
  <path stroke="#614d41" d="M8 21h84" stroke-width="4"/><path stroke="#e0a666" d="M8 18h84" stroke-width="2"/>
  <path d="M38 20V8h24v12" stroke="#596465" stroke-width="2" fill="none"/><path d="M32 5h36v10H32z" fill="#136457"/>
  ${repeat(2, 18, '<path d="M41 7v6m-3-3 3 3 3-3" stroke="#fff2cb" stroke-width="1.6" fill="none"/>')}
  ${car(22, 18, '#c94a32', 0.8)}${car(77, 18, '#f2b53b', 0.76)}`,
  abdullahpur: `<path d="M12 48L76 19h14L46 49z" fill="#47a4b0"/><path d="M11 48L75 19M46 49l45-30" stroke="#7a9d4f" stroke-width="4"/>
  <path d="M25 48l12-6m7-4 18-9" stroke="#a0dee1" stroke-width="1.8"/>
  <path d="M10 24l53 24h32L28 24" fill="#59666c"/><path d="M17 24l59 24" stroke="#fff8dc" stroke-width="1.8" stroke-dasharray="7 3"/>
  <path d="M22 24v20h6V24M64 23v17h6V23" fill="#9a7250"/>
  <path d="M7 28L93 16v7L7 36" fill="#ae7950"/><path d="M7 25L93 13v5L7 30" fill="#555f66"/>
  <path d="M7 25L93 13M7 30l86-12" stroke="#ffe6bd" stroke-width="2"/>
  <g transform="rotate(-8 50 19)">${car(49, 21, '#ba3f29', 0.86)}${car(69, 21, '#ffbd3d', 0.9)}</g>
  ${tree(10, 46, 0.94)}${tree(89, 43, 0.72)}`,
  jhal: `<path d="M31 27h24L69 49H7" fill="#475563"/><path d="M22 48l17-19M48 49l-3-19" stroke="#fff6d5" stroke-dasharray="6 3" stroke-width="2"/>
  <path fill="#468e98" d="M4 37l83-13 8 7L5 44z"/><path d="M12 40l12-2m34-6 18-3" stroke="#a3d7d8" stroke-width="2"/>
  <path d="M19 21v20M51 26v10M83 20v12" stroke="#ac805d" stroke-width="5"/>
  <path d="M5 21h90v7H5z" fill="#8a6043"/><path d="M5 20h90" stroke="#f2c189" stroke-width="4"/>
  ${car(73, 18, '#e76136', 0.83)}${tree(91, 29, 0.86)}
  <path d="M37 16v15m30-4v15" stroke="#c89868" stroke-width="7"/>
  <path d="M8 15q48-4 80 33" stroke="#976c4c" stroke-width="11" fill="none"/>
  <path d="M8 11q48-4 80 33" stroke="#ffedbd" stroke-width="11" fill="none"/>
  <path d="M8 11q48-4 80 33" stroke="#55666b" stroke-width="8" fill="none"/>
  <path d="M8 11q48-4 80 33" stroke="#fff3ce" stroke-dasharray="6 4" stroke-width="1.6" fill="none"/>
  <g transform="rotate(10 30 10)">${car(30, 11, '#e4a92a', 0.9)}</g>${tree(9, 46, 0.7)}`,
  gatwala: `${tree(15, 43, 1.4)}${tree(25, 39, 0.93)}${tree(86, 44, 1.28)}${palm(77, 40, 1)}
  <ellipse cx="50" cy="45" rx="46" ry="5" fill="#83a647"/><path d="M9 48l24-19h34l24 19q-39 7-82 0" fill="#55b0ba"/>
  <path d="M24 46h13m10-4h9m3 6h15" stroke="#c4f2e5" stroke-width="2"/>
  ${repeat(3, 23, '<path d="M22 27l3 7v8h4v-8l3-7" fill="#966749"/><path d="M22 27l3 7v8h2V27" fill="#d19660"/>')}
  <path d="M7 24h86v6H7z" fill="#bc8457"/><path d="M7 29h86" stroke="#79523e" stroke-width="2"/>
  ${truck(31, 25, '#b74831')}${car(68, 25, '#f7b333')}
  ${repeat(15, 6, '<path d="M8 21v4" stroke="#785d49" stroke-width="1.6"/>')}
  <path d="M6 21h88M6 25h88" stroke="#ffebbb" stroke-width="2"/>`,
  nishatabad: `${tree(15, 38, 1.13)}${tree(84, 37, 0.74)}
  <path fill="#dd9e66" d="M22 36V18h55v18"/><path d="M20 19l9-10h41l10 10z" fill="#af4e2b"/>
  <path d="M19 19h62" stroke="#773929" stroke-width="3"/>
  ${repeat(6, 9, '<path d="M25 33v-8a3 3 0 0 1 6 0v8" fill="#465653"/>')}
  <path d="M30 32V20h40v12" fill="#eabe48"/><text font-size="5.3" font-weight="800" x="50" y="28" text-anchor="middle" fill="#523b27">NISHATABAD</text>
  <path d="M5 47h90" stroke="#6b4534" stroke-width="2.5"/>
  ${repeat(7, 12, '<circle cx="12" cy="44" r="3" fill="#322f29"/>')}
  <path d="M7 44V31h74l10 7v6z" fill="#186650"/><path d="M7 34h77l6 5H7z" fill="#ffedbc"/>
  ${repeat(9, 7, '<path d="M11 34h5v5h-5z" fill="#344850"/>')}
  <path d="M72 32v12h5V32M80 34h4l4 4h-8" fill="#263a43"/><path d="M90 41h3" stroke="#de6033" stroke-width="3"/>`,
  crescent: `${tree(12, 43, 0.83)}${tree(91, 43, 0.8)}
  <path d="M16 43V11h6v33M27 43V5h5v39" fill="#aa6442"/><path d="M16 15h6M27 9h5" stroke="#f2d4ac" stroke-width="3"/>
  ${repeat(
    3,
    24,
    `<path d="M14 45V21l12-9 12 9v24" fill="#da9a66"/>
  <path d="M14 22l12-10 12 10" stroke="#86492b" stroke-width="2.5" fill="none"/>
  <path d="M18 23h17v8H18" fill="#445e72"/><path d="M26 23v8M18 27h17" stroke="#91acb8"/>`,
  )}
  <path d="M10 46V33h80v13" fill="#e9ba88"/><path d="M9 33h82" stroke="#a66b43" stroke-width="3"/>
  ${repeat(9, 9, '<path d="M11 36h6v9h-6z" fill="#545256"/>')}
  <path d="M26 25h36v11H26z" fill="#304f5a"/><text font-size="6" font-weight="800" x="44" y="33" text-anchor="middle" fill="#ffe6b4">CRESTEX</text>
  ${truck(59, 48, '#af4829')}`,
  gtps: `${repeat(
    4,
    13,
    `<path d="M18 38l1-30h6l1 30" fill="#cc5137"/>
  <path d="M19 14h6m-6.5 10h7" stroke="#fff1cd" stroke-width="5"/>
  <path d="M24 8l1 30" stroke="#8c4731" opacity=".6" stroke-width="2"/>`,
  )}
  <path d="M74 39l2-36h6l1 36" fill="#b9432a"/><path d="M75 10h7m-7 11h7" stroke="#ffedba" stroke-width="5"/>
  <path d="M11 46V34l17-6 16 6v12" fill="#e5a16b"/>
  <path d="M11 34l17-6 16 6v12h44V34H44" fill="#ac724b" stroke="#885035" stroke-width="2"/>
  <path d="M46 34l11-8h25l7 8" fill="#647e86"/>
  ${repeat(8, 9, '<path d="M16 36h6v7h-6" fill="#3e5560"/>')}
  <path d="M28 47V37q0-4 4-4h6v-5m4 19V37q0-4 4-4h7v-5" fill="none" stroke="#fff0c5" stroke-width="3"/>`,
  gateway: `<path fill="#b0734f" d="M15 46V11h70v35"/><path d="M13 12h74" stroke="#78462d" stroke-width="3"/>
  ${mirror(`<path d="M18 14h22v25H18z" fill="#335563"/><path d="M18 14h16L18 38" fill="#65949f"/>
  <path d="M24 14v24m8 0V14M17 19h25m-25 6h25m-25 6h25" stroke="#dfad7d" stroke-width="1.6"/>
  <path d="M14 38h25v9H14" fill="#36525a"/><path d="M21 39v8m9-8v8" stroke="#f6d7a8" stroke-width="2"/>`)}
  <path d="M37 45V6h26v39" fill="#804729"/><path d="M41 45V14h18v31z" fill="#405964"/>
  <path d="M42 20h16m-16 6h16m-16 6h16m-16 6h16" stroke="#98b8b3" stroke-width="2"/>
  <path d="M32 5h36v11H32z" fill="#653a2a"/><text x="50" y="13" text-anchor="middle" font-size="6" font-weight="800" fill="#ffde92">GATEWAY</text>
  <path d="M12 38h26" stroke="#25666a" stroke-width="5"/><path d="M62 38h26" stroke="#c54a2c" stroke-width="5"/>
  <path d="M36 45h28m-31 3h34" stroke="#deb083" stroke-width="2"/>
  ${palm(12, 47, 0.83)}${car(81, 48, '#ffba3b', 0.9)}`,
  pepsi: `${repeat(
    3,
    9,
    `<path d="M58 40V18a4 4 0 0 1 8 0v22" fill="#80a2a5"/>
  <path d="M60 36V18" stroke="#d4e2cf" stroke-width="2"/><path d="M58 20h8m-8 6h8" stroke="#566971" stroke-width="2"/>`,
  )}
  <path d="M12 44V29h76v15" fill="#577d97"/><path d="M8 32l10-16h35l12 16" fill="#345573"/>
  <path d="M12 32h77" stroke="#fae9bd" stroke-width="3"/>
  <path d="M16 46V27h37v19" fill="#93b5ba"/><path d="M22 46V33h25v13" fill="#395566"/>
  <circle cx="34" cy="20" r="14" fill="#fff5dc"/><path d="M23 21a11.3 11.3 0 0 1 20-8q-5 8-20 8" fill="#db3c30"/>
  <path d="M25 27a11.5 11.5 0 0 0 20-10q-12 1-20 10" fill="#1b5992"/>
  ${truck(60, 48, '#1c5497')}<circle cx="68" cy="41" r="3.4" fill="#fff0d8"/><path d="M65 41a3 3 0 0 1 5-2" fill="#d53f2d"/>
  ${tree(12, 46, 0.62)}`,

  station: `<path fill="#bd5933" d="M11 46V23h78v23"/>
  <path d="M9 24l7-7h68l7 7" fill="#83452b"/>
  ${repeat(9, 9, '<path d="M12 43v-9q3-9 6 0v9" fill="#50392f" stroke="#ffdfae" stroke-width="2"/>')}
  <path d="M10 25h80M10 44h80" stroke="#ffde9e" stroke-width="2"/>
  <path fill="#a54828" d="M31 46V17L50 4l19 13v29"/>
  <path d="M29 18L50 3l21 15M33 16v30m34 0V16" stroke="#ffc78c" stroke-width="3" fill="none"/>
  <path fill="#573427" stroke="#ffebc0" stroke-width="3" d="M41 46V35a9 9 0 0 1 18 0v11"/>
  <path d="M31 23h38M38 42V29m24 0v13" stroke="#ffcc95" stroke-width="2"/>
  <path fill="#ffe7a0" d="M39 16h22v5H39z"/><path d="M42 18.5h16" stroke="#80502c" stroke-width="1.8"/>
  <path fill="#2a3539" d="M10 40h4v-8h-2v-3h8v3h-2v8h5v-5h4v5h5V29h12v15H10"/>
  <path fill="#f4c878" d="M34 32h7v7h-7"/><path d="M30 29h16M9 43h36" stroke="#db422b" stroke-width="3"/>
  ${repeat(3, 10, '<circle cx="16" cy="45" r="4" fill="#2c3637"/><circle cx="16" cy="45" r="2" fill="#db5234"/>')}
  ${palm(87, 46, 1)}`,
  gts: `${palm(16, 44, 0.89)}${palm(84, 44, 0.86)}
  <ellipse cx="50" cy="46" rx="42" ry="5" fill="#74a04a"/><ellipse cx="50" cy="44" rx="27" ry="4" fill="#4e5759"/>
  <ellipse cx="50" cy="41" rx="26" ry="4" fill="#f9dda9"/>
  ${[
    [50, 12, '#28769f'],
    [35, 23, '#c94c43'],
    [65, 20, '#e9a329'],
  ]
    .map(
      ([x, y, c]) => `<g transform="translate(${x} 40) scale(1 ${(40 - Number(y)) / 24})">
  <rect x="-7" y="-24" width="14" height="24" fill="${c}"/>
  <path d="M-4-22v20" stroke="#fffae0" stroke-width="3" opacity=".35"/>
  <path d="M-7-18h14m-14 6h14M-7-6H7" stroke="#6d3926" opacity=".4" stroke-width="1.5"/>
  <path d="M-8-24H8M-8 0H8" stroke="#deb47e" stroke-width="3"/><path d="M-3-27h6" stroke="#776752" stroke-width="3"/></g>`,
    )
    .join('')}
  <path d="M52 42l-9-30q-3-9 0-10 4-1 3 10z" fill="#526271"/>
  <path d="M44 5l1 5" stroke="#ffdaaa" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M26 20q0-16 18-13" stroke="#cc4836" stroke-width="2" fill="none"/>`,
  airport: `<g transform="rotate(-14 50 15)">
  <path d="M42 14L30 3h9l18 11" fill="#739195"/>
  <path d="M17 12h56q8 0 11 5-1 4-17 4H30q-10 0-13-9" fill="#fffdf2" stroke="#9f9b83" stroke-width="1.2"/>
  <path d="M15 3h7l10 10H19z" fill="#24634e"/><path d="M27 18h53" stroke="#38826c" stroke-width="1.7"/>
  <path d="M46 18L32 28h9l20-10M72 14h6l3 3h-9" fill="#436b70"/>
  ${repeat(8, 4, '<circle cx="35" cy="15" r="1.2" fill="#447778"/>')}</g>
  <path d="M12 46V33h76v13M23 33v-5h54v5" fill="#ae8873"/>
  <path d="M15 46V34h70v12" fill="#395f6b"/>${repeat(9, 8, '<path d="M18 34h4v12h-4" fill="#6ca6ae"/>')}
  <path d="M9 33h82M19 28h62M8 40h84" stroke="#efc58f" stroke-width="3"/>
  <path d="M5 43h24m-8-1v6m-10-6v6m61-5h24m-8-1v6m-10-6v6" stroke="#885b36" stroke-width="2.6"/>
  <path d="M31 48v-9h38v9M43 39v9m14-9v9" stroke="#fdefc7" stroke-width="3" fill="none"/>
  ${car(53, 48, '#ef9f26', 0.77)}`,
  uaf: `<path fill="#b95335" d="M9 46V24h26v-8h30v8h26v22z"/>
  <path d="M8 24h84M8 45h84M31 30h38" stroke="#79382b" stroke-width="2.5"/>
  ${mirror(`<path fill="#d66c40" d="M8 46V20h17v26z"/>
  ${repeat(3, 8, '<path fill="#503429" d="M12 42V31l3-4 3 4v11z" stroke="#f2ad76" stroke-width="1.6"/>')}
  <path d="M7 20h19m-18 3h17" stroke="#8e402e" stroke-width="2"/>
  <path d="M32 46V15h8v31z" fill="#e17a51"/><path d="M32 13q0-5 4-7 4 2 4 7z" fill="#a44429"/>
  <path d="M30 14h12M30 24h12M30 30h12" stroke="#763726" stroke-width="2"/>
  <path d="M35 16v6m2-6v6m-2 10v10m2-10v10" stroke="#81402f" stroke-width="1.5"/>`)}
  ${repeat(3, 6, '<path fill="#512d2a" d="M42 27v-6l2-2 2 2v6"/>')}
  <path fill="#582e27" stroke="#ed9466" stroke-width="2" d="M43 46v-9l7-5 7 5v9"/>
  <path d="M39 46h22m-24 3h26" stroke="#9b4c34" stroke-width="2"/>
  <path d="M50 2v15" stroke="#68442e" stroke-width="1.6"/><path fill="#176347" d="M51 2q5 3 10 0v8q-5 3-10 0"/>
  <path d="M56 5a2.5 2.5 0 1 0 3 3q-4 1-3-3" fill="#fff2c6"/>
  ${tree(9, 47, 0.6)}${tree(91, 47, 0.56)}`,
  museum: `<path d="M23 46V13h54v33" fill="#cf7043"/><path d="M34 46V8h32v38" fill="#b15133"/>
  <path d="M22 13h12M66 13h12M33 8h34" stroke="#843e2c" stroke-width="3"/>
  ${mirror(`<path d="M25 17h7v24h-7z" fill="#78432e"/>
  <path d="M28.5 18v23M25 21h7m-7 4h7m-7 9h7m-7 4h7" stroke="#eb9a6c" stroke-width="1.3"/>
  <path d="M24 29h9m-9 13h9M23 17h10" stroke="#ffdfa2" stroke-width="2"/>`)}
  <path d="M39 46V27a11 11 0 0 1 22 0v19" fill="#34474e" stroke="#fbe0ae" stroke-width="2"/>
  <path d="M50 46V17m-7 4 7 8 7-8m-17 7h20" stroke="#d08e5e" stroke-width="1.7"/>
  <path fill="#643927" d="M35 29h30v8H35z"/><text font-size="5.6" text-anchor="middle" x="50" y="35" font-weight="800" fill="#ffe4a7">MUSEUM</text>
  <path d="M33 46h34m-37 3h40" stroke="#a46248" stroke-width="2"/>
  ${palm(15, 46, 1.05)}${tree(82, 46, 0.78)}
  <path d="M68 38h19v7H68z" fill="#c98337"/><path d="M67 38h21m-21 6h21" stroke="#844121" stroke-width="2"/>
  <circle cx="72" cy="46" r="3" fill="#363834"/><circle cx="84" cy="46" r="3" fill="#363834"/>`,
  council: `<path fill="#ce6a42" d="M10 46V26h27v-9h26v9h27v20z"/>
  <path d="M9 26h82M10 45h80" stroke="#8e4633" stroke-width="2.5"/>
  ${mirror(`<path d="M12 26v-5m18 5v-5" stroke="#c06240" stroke-width="3"/>
  ${repeat(3, 7, '<path fill="#62382b" stroke="#ffe3af" stroke-width="1.5" d="M12 43V33l2.5-3 2.5 3v10"/>')}
  <path d="M33 46V12h9v34" fill="#b94e32"/><path d="M36 41V25h3v16M34 12h7v8h-7" fill="#572f2b"/>
  <path d="M30 12h15m-13 9h11m-11 11h11m-11 12h11" stroke="#ffedbd" stroke-width="2"/>
  <path d="M32 11q0-6 5.5-9 5.5 3 5.5 9" fill="#a6432a"/>
  <path d="M37.5 13v7" stroke="#ffc992" stroke-width="1.8"/>`)}
  <path d="M42 22h16m-16 10h16m-16 12h16" stroke="#ffe2a9" stroke-width="2"/>
  ${repeat(3, 5, '<path d="M43 30v-4l2-2 2 2v4m-4 13v-7l2-2 2 2v7" fill="#56332c"/>')}
  <path d="M37 47h26m-30 2h34" stroke="#954831" stroke-width="2"/>
  ${tree(10, 47, 0.73)}${tree(90, 47, 0.8)}`,
}
shapes.tanki = shapes.baber
const arcade = repeat(7, 9, '<path d="M20 46V32q3-7 6 0v14" fill="#35504c"/>')
const minaret =
  '<path d="M12 46V15h7v31M10 17h11v3H10" fill="#fff0c9"/><path d="M10 15q0-4 5-8 6 4 6 8" fill="#318474"/>'
const towers = mirror(minaret)
Object.assign(shapes, {
  gulshanMadina: towers + dome.replace('#218075', '#f9ecbf') + palm(80, 48, 0.82),
  hassanPark: green(at(27, 17, 0.51, dome)).replace('#7da645', '#be9256'),
  wakeelPark: green(palm(42, 41, 1.35) + tree(57, 43, 0.99)),
  universityTown: lane(['#cdb18a', '#f3d7a6', '#c7835b'], true),
  muslimTown: lane(['#af704d', '#d48557', '#e6cda9']) + tree(87, 47, 0.9),
  sandal: campus(
    '<path d="M36 47V14h28v33" fill="#f6dcba"/><path fill="#875531" d="M41 47V26h18v21M33 13h34v5H33"/>',
  ),
  gmHospital: clinic('#b16647', '#9e3030'),
  golMasjid: green(at(20, 12, 0.68, dome) + at(9, 1, 0.91, minaret)),
  gct: campus(
    '<path fill="#eeb887" d="M29 47V14h42v33"/><path fill="#884d41" d="M38 47V23h24v24M23 13h54v6H23"/>',
  ),
  modelBazaar:
    repeat(
      4,
      19,
      '<path d="M10 47V25l10-8 10 8v22" fill="#bd613d"/><path d="M13 47V28h14v19" fill="#523f36"/><path d="M9 26l11-9 11 9" stroke="#ffe6bc" stroke-width="3" fill="none"/>',
    ) + car(68, 48, '#fff0cb', 1.2),
  rehmatRows: green(tree(48, 42, 1.52) + palm(62, 46), true),
  garvaish:
    '<path fill="#ad5539" d="M9 47V21h82v26"/>' +
    arcade +
    '<path d="M35 47V18l8-8h14l8 8v29" fill="#f2cf91"/><path d="M40 47V22h20v25M33 17h34l-8-9H41" fill="#733e34"/>' +
    palm(18, 46) +
    palm(83, 46),
  edenbilal: shapes.edenmosque + palm(12, 45),
  najaf: lane(['#c2b59a', '#eca373', '#fbde9b'], true) + car(35, 49, '#c3502a', 1.4),
  lasalle:
    '<path fill="#f9dd95" d="M7 46V20h86v26"/>' +
    arcade +
    '<path fill="#117870" d="M6 18h88v5H6m28-9h32v30q-16 6-32 0"/><path fill="none" stroke="#ffe1ac" stroke-width="3" d="M34 16q16 7 32 0M34 30q16 7 32 0"/>' +
    tree(19, 46, 0.88),
  innerRing:
    green(tree(49, 40, 1.13)) + '<path d="M50 36v13M13 42h74" stroke="#f5deb2" stroke-width="2"/>',
  dogar: green(
    '<ellipse cx="50" cy="42" rx="9" ry="4" stroke="#f0d4a3" stroke-width="4" fill="#57adb4"/>',
    true,
  ),
  iqbalTank:
    '<path d="M34 47V21m32 26V21M34 31h32M34 41h32" stroke="#936449" stroke-width="4"/><path fill="#b7976a" d="M24 10h52v15H24"/><path stroke="#f2dcaa" stroke-width="3" d="M23 10h54M23 24h54"/>' +
    tree(24, 47, 0.82),
  ghosia:
    '<path fill="#fff4d7" d="M13 47V23h74v24"/>' +
    arcade +
    towers +
    '<path d="M23 26h54l5 6H18" fill="#348a68"/>',
  canalLake: green(gazebo + palm(71, 42, 1.35)) + '<path d="M5 49q34-12 87-6l-8 7z" fill="#49a5ac"/>',
})
export function art(model: string) {
  return `<svg viewBox="0 0 100 54" aria-hidden="true">
  <circle cx="50" cy="33" r="31" fill="#f6dcaf" opacity=".62"/>
  <path fill="#e3be86" opacity=".67" d="M10 47V34h7v-5h4v9h5v-9h11v5h12v-4h11v4h11v-9h7v8h9v14"/>
  <ellipse cx="50" cy="48" rx="46" ry="4" fill="#c9b992"/>
  <path fill="#67935d" d="M6 46a6 6 0 0 1 6-7 6 6 0 0 1 12 0 8 8 0 0 1 10 8M65 47a7 7 0 0 1 9-8 6 6 0 0 1 11 1 7 7 0 0 1 8 7"/>
  ${shapes[model] ?? shapes.garden}</svg>`
}
