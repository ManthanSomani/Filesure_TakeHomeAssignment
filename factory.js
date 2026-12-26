// Original decorative illustration. Repeated strokes give the walls and roofs texture.
function factory() {
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
  const hatch = (id, angle, gap, color) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><path d="M0 0V${gap}" stroke="${color}" stroke-width="1.3"/></pattern>`
  const tree = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="#73a99a" d="M-3-6Q-30-13-15-38Q-21-48-8-63Q1-88 10-62Q23-48 16-33Q29-9 3-6Z"/>
    <path d="M0 0V-57M0-18l12-16M0-29l-9-14M0-43l6-9" /></g>`
  const box = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="#f6ca8b" d="M0 0l33-10 42 13v43L43 58 0 44Z"/>
    <path fill="#fff2d5" d="M0 0l33-10 42 13-32 11Z"/>
    <path fill="url(#kraft)" d="M43 14L75 3v43L43 58Z"/>
    <path fill="#ecaa57" d="M15-4.5l7-2L64 6.7v13l-7 2.4v-13Z"/>
    <path d="M6 37l11 3M6 32l6 2M43 14v44"/></g>`
  const saw = (x,y) => `<g transform="translate(${x} ${y})">
    <path fill="#ecf4e9" d="M0 79V0l65 30v58Z"/>
    <path fill="#498779" d="M-3-2l60-13 66 27-59 19Z"/>
    <path fill="url(#roof)" d="M-3-2l60-13 66 27-59 19Z"/>
    <path d="M0 5l62 28M0 10l51 24"/>
    ${repeat(4,i=>`<g transform="translate(${7+i*13} ${30+i*1.9})"><path fill="#518e84" d="M0 0l10 1.5v27L0 27Z"/><path d="M0 10l10 1.5M0 18l10 1.5M5 1v26"/></g>`)}
  </g>`
  const stack = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="#c0d9cc" d="M-14 149L-8 0H8L14 149Z"/><path fill="url(#shade)" d="M0 149V0H8L14 149Z"/>
    <path fill="#438074" d="M-10 0h20v7h-20ZM-9 23H9v12H-9ZM-10 50H10v12H-10Z"/></g>`
  return `<svg viewBox="0 0 600 320" aria-hidden="true" fill="none" stroke="#20594f" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
  <defs>
   ${hatch('shade',30,4,'#447a6f')}${hatch('roof',65,5,'#b2cec0')}${hatch('kraft',25,4,'#ab723e')}
   ${hatch('sky',90,5,'#aac9bb')}
  </defs>
  <circle cx="377" cy="122" r="89" fill="#ffcf82" stroke="none"/>
  <g stroke="#89b2a6" stroke-width="1.2">
    <path d="M64 104h124m-109-6h25q10-17 26-11q14-27 38-4q19-4 30 15h42M148 111h66M409 77h86m-64-6q10-12 21-10q10-16 29-5q26-1 29 15h29m-38 6h20M42 164h128"/>
    <path fill="#d6e6d9" stroke="none" d="M33 230q12-40 36-34q15-30 41-8q22-49 55-29q52-21 75 14l171-13q34-32 68 4q23-8 30 13q30-14 43 16l31 50-523 9Z"/>
    <path fill="url(#sky)" stroke="none" d="M18 237l48-37 48 10 59-39 253 5 51 17 50-19 56 69Z"/>
  </g>
  <path d="M178 47q9-2 13 5q3-8 12-9m16-13q6 0 9 4q2-5 9-6m247 86q5-1 9 3q3-6 9-6"/>
  ${tree(71,245,.74)}${tree(116,246,1.1)}${tree(499,249,1.35)}${tree(552,251,.84)}
  <g transform="translate(128 106)">
    <path d="M-20 142l7-97h25l9 97M-17 89l31-42m-27 1 30 41M-18 90h36M-17 90l34 41M17 90l-34 41"/>
    <path fill="#f9f7e9" d="M-23 3h46v39Q0 52-23 42Z"/>
    <path fill="url(#shade)" d="M0 3h23v39q-6 4-23 5Z"/>
    <path fill="#508b7a" d="M-27 4L0-9 27 4Q0 10-27 4Z"/><path d="M-23 15Q0 21 23 15M-23 36Q0 42 23 36M0-9v-9"/>
  </g>
  ${stack(288,64,.92)}${stack(338,26,1.12)}
  <path fill="#c3dace" d="M161 238v-89l108-24 99 8 4 115Z"/>
  <path fill="url(#shade)" d="M161 238v-89l108-24v117Z"/>
  <path fill="#edf4e8" d="M371 252l112-23v-91l-112 23Z"/>
  <path fill="url(#shade)" d="M371 252l112-23v-91l-112 23Z"/>
  ${saw(330,126)}${saw(266,140)}${saw(202,154)}
  <path fill="#eff4e6" d="M154 196l222 32v41l-222-35Z"/>
  <path fill="#d4e7db" d="M376 228l107-26v41l-107 26Z"/>
  <path fill="#28695e" d="M146 195l56-12v15l174 25 111-26v7l-111 26-230-31Z"/>
  ${repeat(4,i=>`<path fill="#599388" d="M${171+i*49} ${206+i*7.5}l38 6v23l-38-6Z"/><path d="M${190+i*49} ${209+i*7.5}v23m-19-14l38 6"/>`)}
  <path fill="#327365" d="M393 265v-27l32-8v26ZM438 253v-26l32-8v26Z"/>
  <path d="M50 250h107m-76 8h177m-54 10h163m-89 9h138m-20 10h111m-52-33h126m-64 9h47M72 277h133m-75 9h40"/>
  ${tree(91,255,.68)}${tree(523,251,1.14)}
  ${box(124,229,.92)}${box(185,251,.7)}
  ${box(459,226,1.08)}${box(408,245,.92)}${box(454,179,.95)}
  <path d="M368 295h130m-341 4h62m109-18h33m-251-9h14m380 9h32" stroke="#86a99c"/>
</svg>`
}
