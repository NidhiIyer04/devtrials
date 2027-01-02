/**
 * The drawn world of DevTrials, as SVG markup: Sage the mountain, the pine forest, Patch the moth.
 * Everything here is our own artwork built from fixed shapes, so it is safe to inject as HTML.
 * React components that use these drawings live in art.tsx.
 */

import type { Mood } from '../game/sage';

/** Small seeded random numbers, so scenery looks the same on every visit. */
export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** One pine tree, its base at (x, y). `d` shades its right side. */
export const pine = (x: number, y: number, h: number, c: string, d?: string) =>`<path d="M${x} ${y-h}C${x+h*.1} ${y-h*.7} ${x+h*.2} ${y-h*.6} ${x+h*.24} ${y-h*.55}L${x+h*.12} ${y-h*.57}C${x+h*.2} ${y-h*.35} ${x+h*.3} ${y-h*.26} ${x+h*.36} ${y-h*.2}L${x+h*.16} ${y-h*.23}L${x+h*.4} ${y}H${x-h*.4}L${x-h*.16} ${y-h*.23}L${x-h*.36} ${y-h*.2}C${x-h*.3} ${y-h*.26} ${x-h*.2} ${y-h*.35} ${x-h*.12} ${y-h*.57}L${x-h*.24} ${y-h*.55}C${x-h*.2} ${y-h*.6} ${x-h*.1} ${y-h*.7} ${x} ${y-h}Z" fill="${c}"/>${d?`<path d="M${x} ${y-h}L${x+h*.4} ${y}H${x+h*.06}Z" fill="${d}" opacity=".55"/>`:''}`;

const SKIN: Record<Mood, [string, string]> = {calm:['#e0a07a','#c9805c'],gentle:['#e0a07a','#c9805c'],pleased:['#e0a07a','#c9805c'],proud:['#e6a47c','#cf865f'],grumpy:['#e38a63','#c56745'],furious:['#ea6a44','#bd4024'],volcano:['#f0532f','#b32d17']};
const puff = (x: number, y: number, s: number, c = '#fff6dc') => `<path class="puff" transform="translate(${x} ${y}) scale(${s})" d="M-50 20C-76 14 -74 -22 -48 -24C-46 -56 -4 -66 12 -42C38 -58 66 -34 54 -10C76 0 66 28 42 26Z" fill="${c}"/>`;
/** Sage's head as SVG markup, centred on the face. `id` must be unique on the page. */
export function sageSvg(id: string, m: Mood = 'calm', beard = true): string {
 const [sk,sd]=SKIN[m],hot=m==='furious'||m==='volcano';
 const eye=(x: number)=>{const s=x<0?-1:1;
  if(m==='pleased'||m==='proud')return`<path d="M${x-27} 2Q${x} -28 ${x+27} 2" fill="none" stroke="#16302c" stroke-width="8" stroke-linecap="round"/>`;
  if(hot)return`<path d="M${x+s*40} -26L${x-s*32} 8Q${x-s*6} 30 ${x+s*28} 16Q${x+s*44} 4 ${x+s*40} -26Z" fill="#fff6dc"/><circle cx="${x-s*3}" cy="7" r="${m==='volcano'?6:9}" fill="#16302c"/><path d="M${x+s*46} -30L${x-s*38} 9" stroke="#5c130c" stroke-width="8" stroke-linecap="round"/><path d="M${x-s*28} 26Q${x} 42 ${x+s*30} 26" stroke="${sd}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const lid=({calm:30,gentle:22,proud:8,grumpy:30} as Partial<Record<Mood, number>>)[m]!,look=({calm:-5,gentle:-3,proud:0,grumpy:-12} as Partial<Record<Mood, number>>)[m]!;
  return`<clipPath id="${id}${x<0?'l':'r'}"><path d="M${x-30} 0Q${x} -36 ${x+30} 0Q${x} 26 ${x-30} 0Z"/></clipPath><g class="sage-eye" clip-path="url(#${id}${x<0?'l':'r'})"><rect x="${x-31}" y="-36" width="62" height="62" fill="#fff6dc"/><circle cx="${x+look}" cy="0" r="14" fill="#16302c"/><circle cx="${x+look-5}" cy="-5" r="4.5" fill="#fff6dc"/><rect x="${x-32}" y="-42" width="64" height="${lid}" fill="${sd}" ${m==='grumpy'?`transform="rotate(${s*-12} ${x} -12)"`:''}/></g>`};
 const bt={calm:'translate(0 -6)',gentle:'translate(-2 6) rotate(20 80 -50) scale(.92)',pleased:'translate(0 -10)',proud:'translate(0 -36) rotate(-4 60 -50)',grumpy:'translate(-6 14) rotate(-16 34 -36)',furious:'translate(-10 12) rotate(-25 30 -36) scale(1.08)',volcano:'translate(-12 14) rotate(-30 30 -36) scale(1.14)'}[m];
 const brows=[-1,1].map(s=>`<g transform="scale(${s} 1)"><path transform="${bt}" d="${hot?'M18 -30C44 -74 82 -74 104 -66L112 -84L130 -62L152 -76L158 -52L196 -48C172 -36 156 -22 138 -24C120 -10 104 -28 84 -20C60 -10 38 -12 18 -30Z':'M24 -38C50 -74 96 -76 124 -56C146 -56 172 -44 190 -14C164 -28 150 -20 136 -24C120 -10 104 -28 84 -22C62 -14 44 -18 24 -38Z'}" fill="${s<0?'#fff6dc':'#ecdcae'}"/></g>`).join('');
 const hat=`<clipPath id="${id}h"><path d="M-172 -92C-140 -226 -92 -318 -10 -396C52 -452 150 -470 236 -396C262 -374 266 -344 248 -326C226 -372 166 -380 142 -336C132 -240 156 -170 184 -92C80 -60 -80 -60 -172 -92Z"/></clipPath><g clip-path="url(#${id}h)"><rect x="-300" y="-480" width="620" height="440" fill="#e2472c"/><path d="M60 -470C20 -330 50 -200 90 -40H330V-480Z" fill="#a92b1b"/><path d="M-60 -330Q10 -300 90 -330M-110 -240Q0 -205 130 -238" stroke="#a92b1b" stroke-width="7" fill="none" opacity=".75"/><path d="M-190 -140Q0 -86 200 -140V-60H-190Z" fill="#16302c"/><path d="M-96 -224l44 -18l14 42l-44 16z" fill="#f2b33d"/><path d="M-100 -214l12 4M-74 -240l6 12M-46 -214l12 -2M-74 -192l4 12" stroke="#16302c" stroke-width="4" stroke-linecap="round"/></g><path d="M-300 -62C-240 -122 -120 -118 0 -112C130 -118 250 -126 312 -56C240 -18 120 -50 0 -48C-120 -50 -230 -22 -300 -62Z" fill="#f05f3e"/><path d="M-300 -62C-230 -22 -120 -50 0 -48C120 -50 240 -18 312 -56C250 -70 120 -78 0 -76C-120 -78 -240 -74 -300 -62Z" fill="#a92b1b"/>`;
 const ht={calm:'',gentle:'',pleased:'',proud:'translate(0 -66) rotate(-9)',grumpy:'translate(0 8)',furious:'translate(0 -22) rotate(3)',volcano:'translate(70 -300) rotate(19) scale(.8)'}[m];
 const lava=m==='volcano'?`<g class="sage-lava"><path d="M-150 -60C-152 -150 -110 -196 -62 -210L-40 -196L-16 -212L14 -198L40 -214L64 -204C112 -190 152 -150 150 -60Z" fill="${sk}"/><path d="M40 -214L64 -204C112 -190 152 -150 150 -60H70C90 -120 70 -170 40 -214Z" fill="${sd}"/>
  <path d="M-46 -200C-70 -300 -150 -330 -130 -400C-100 -370 -90 -400 -84 -440C-50 -410 -40 -450 -20 -500C10 -450 30 -440 50 -470C70 -420 110 -420 130 -380C140 -320 70 -300 52 -200Z" fill="#e8501f"/><path d="M-36 -200C-50 -280 -96 -310 -84 -356C-60 -340 -52 -360 -44 -390C-20 -370 -10 -390 4 -420C22 -380 40 -380 56 -396C66 -360 84 -350 78 -320C64 -280 50 -260 42 -200Z" fill="#ff9a1f"/><path d="M-22 -200C-28 -260 -48 -280 -36 -310C-18 -300 -8 -320 4 -340C18 -310 34 -310 38 -290C38 -260 30 -240 28 -200Z" fill="#ffe27a"/>
  <path d="M-60 -208C-40 -190 40 -190 62 -208C70 -180 64 -150 52 -146C40 -142 40 -172 30 -172C18 -172 22 -118 6 -116C-10 -116 -6 -168 -18 -170C-30 -170 -26 -136 -40 -134C-56 -134 -66 -180 -60 -208Z" fill="#ff9a1f"/>${[[-210,-360,15],[-170,-470,10],[-250,-270,9],[190,-180,12],[-120,-540,8],[250,-120,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ff9a1f"/><circle cx="${x-r*.2}" cy="${y-r*.2}" r="${r*.5}" fill="#ffe27a"/>`).join('')}</g>`:'';
 const steam=hot?[-1,1].map(s=>`<g class="sage-steam" transform="scale(${s} 1)"><path d="M150 4L214 -12L210 26Z" fill="#fff6dc"/>${puff(246,4,.8)}${puff(306,-20,1.05)}${puff(362,-58,.62)}</g>`).join(''):'';
 const mouth=({furious:`<path d="M-66 100C-60 196 60 196 66 100Z" fill="#5c130c"/><path d="M-56 108H56L50 128H-50Z" fill="#fff6dc"/><path d="M-20 108V128M20 108V128" stroke="#dcc994" stroke-width="4"/><path d="M-36 160Q0 136 36 160Q0 186 -36 160Z" fill="#e2472c"/>`,volcano:`<path d="M-80 96C-84 230 84 230 80 96Z" fill="#5c130c"/><path d="M-70 106H70L64 130H-64Z" fill="#fff6dc"/><path d="M-26 106V130M26 106V130" stroke="#dcc994" stroke-width="4"/><path d="M-46 186Q0 150 46 186Q0 214 -46 186Z" fill="#e2472c"/>`  ,proud:`<path d="M-54 96C-50 166 50 166 54 96Z" fill="#5c130c"/><path d="M-30 138Q0 118 30 138Q0 160 -30 138Z" fill="#e2472c"/>`} as Partial<Record<Mood, string>>)[m]??'';
 return `<g>${steam}<path d="M-150 -70C-150 -150 150 -150 150 -70C178 20 150 90 90 120H-90C-150 90 -178 20 -150 -70Z" fill="${sk}"/><path d="M40 -70C120 -40 120 60 60 120H90C150 90 178 20 150 -70Z" fill="${sd}"/>${lava}
 <ellipse cx="-92" cy="36" rx="32" ry="20" fill="#e2472c" opacity="${hot?.7:.38}"/><ellipse cx="92" cy="36" rx="32" ry="20" fill="#a92b1b" opacity="${hot?.6:.4}"/>
 ${beard?'<path d="M-160 40C-90 100 90 100 160 40C176 220 210 330 250 1400H-250C-210 330 -176 220 -160 40Z" fill="#fff6dc"/><path d="M160 40C176 220 210 330 250 1400H100C120 380 120 180 160 40Z" fill="#dcc994"/><path d="M-90 170C-96 300 -110 420 -130 1400M-20 240C-16 300 -24 420 -34 1400M50 210C60 300 56 420 46 1400" stroke="#d3bd82" stroke-width="6" fill="none"/>':'<path d="M-160 44C-166 160 166 160 160 44C90 96 -90 96 -160 44Z" fill="#fff6dc"/>'}
 ${eye(-62)}${eye(62)}${hot?`<path d="M-12 -34L-8 -6M12 -34L8 -6" stroke="#8d2413" stroke-width="6" stroke-linecap="round"/>`:''}
 <path d="M-30 -8C-34 20 -52 30 -46 54C-38 82 38 82 46 54C52 30 34 20 30 -8Z" fill="${hot?'#dd5532':'#d98a66'}"/><path d="M12 0C22 26 24 50 4 74C30 76 42 66 46 54C52 30 34 20 30 -8Z" fill="${hot?'#9c2f18':'#b96a48'}"/><ellipse cx="-20" cy="42" rx="11" ry="7" fill="#f3c19e"/>
 ${mouth}<g ${hot?'transform="translate(0 -4)"':m==='grumpy'?'transform="translate(0 4)"':''}><path d="${hot||m==='grumpy'?'M0 74C-40 62 -90 74 -124 80C-160 92 -190 128 -226 130C-204 160 -150 160 -104 138C-60 128 -14 110 0 92C14 110 60 128 104 138C150 160 204 160 226 130C190 128 160 92 124 80C90 74 40 62 0 74Z':'M0 74C-50 60 -96 84 -126 62C-150 50 -190 78 -214 50C-206 118 -130 156 -60 132C-30 122 -10 106 0 92C10 106 30 122 60 132C130 156 206 118 214 50C190 78 150 50 126 62C96 84 50 60 0 74Z'}" fill="#fff6dc"/><path d="${hot||m==='grumpy'?'M0 92C14 110 60 128 104 138C150 160 204 160 226 130C180 146 140 126 100 116C60 110 20 100 0 80Z':'M0 92C10 106 30 122 60 132C130 156 206 118 214 50C200 96 130 120 70 108C36 102 14 90 0 80Z'}" fill="#dcc994"/></g>
 ${['calm','pleased','proud'].includes(m)?brows:''}<g ${ht?`transform="${ht}"`:''}><g class="sage-hat">${hat}</g></g>${['calm','pleased','proud'].includes(m)?'':brows}</g>`}

/** Patch: a moth, after the first computer bug on record (1947). Drawn around (0, 0). */
export const patchSvg = `<g>${[1,-1].map(s=>`<g transform="scale(${s} 1)"><g class="moth-wing"><path d="M10 10C70 20 150 70 142 128C134 172 70 176 44 130C26 98 12 60 10 10Z" fill="#3b9a84"/><path d="M60 92C96 92 116 118 108 138C96 152 66 140 60 92Z" fill="#16302c"/><path d="M8 -12C60 -120 190 -160 290 -128C300 -60 250 20 150 46C90 60 30 40 8 20Z" fill="#fff6dc"/><path d="M290 -128C300 -60 250 20 150 46C180 0 220 -60 290 -128Z" fill="#f2b33d"/><path d="M14 -2C80 -60 170 -100 250 -112M14 6C80 -20 150 -30 226 -40M14 14C60 16 110 20 160 22" fill="none" stroke="#16302c" stroke-width="5"/><circle cx="176" cy="-56" r="31" fill="#16302c"/><circle cx="176" cy="-56" r="19" fill="#e2472c"/><circle cx="176" cy="-56" r="9" fill="#16302c"/><path d="M8 -44C24 -80 44 -96 74 -102M26 -74l-12 -10M40 -88l-8 -14M56 -97l-2 -15" fill="none" stroke="#16302c" stroke-width="5" stroke-linecap="round"/></g></g>`).join('')}<path d="M0 -46C26 -46 26 -10 22 30C18 80 8 108 0 122C-8 108 -18 80 -22 30C-26 -10 -26 -46 0 -46Z" fill="#16302c"/><path d="M-20 20H20M-18 46H18M-13 72H13" stroke="#f2b33d" stroke-width="7"/><circle cx="-11" cy="-28" r="7" fill="#fff6dc"/><circle cx="11" cy="-28" r="7" fill="#fff6dc"/></g>`;

/** The player, walking up the beard. Drawn standing at (0, 0). */
const walkerSvg = `<ellipse cx="2" cy="2" rx="22" ry="5" fill="#b9a470"/><path d="M-13 0C-16 -30 -8 -42 0 -42S15 -30 13 0Z" fill="#e2472c"/><path d="M2 -42C10 -40 15 -28 13 0H3Z" fill="#a92b1b"/><circle cy="-48" r="10" fill="#e0a07a"/><path d="M-11 -50C-10 -66 10 -66 11 -50Z" fill="#16302c"/><path d="M14 -56L20 2" stroke="#16302c" stroke-width="4"/><path d="M12 -34L19 -30" stroke="#a92b1b" stroke-width="6" stroke-linecap="round"/>`;

/** Colours the forest turns when Sage erupts. */
const HOT: [string, string][] = [['#0b4541','#3a0a0a'],
  ['#3b9a84','#d9431f'],
  ['#1b6a60','#7a1c10'],
  ['#fbe9a6','#ffb52e'],
  ['#f0d67f','#f28a1e'],
  ['#1f6d62','#6e1a10'],
  ['#2b7d70','#8d2413'],
  ['#1b6055','#5a130c'],
  ['#14524b','#4a0f0b'],
  ['#0c3b37','#330908'],
  ['#072523','#1f0505'],
  ['#fbeeb9','#ffcf6b'],
  ['#f4e2ae','#ffc98a'],
  ['#dcc994','#e39a5c'],
  ['#d3bd82','#e0a566']];

/** The home valley: Sage's head is the mountain, and the beard is the road up. viewBox 0 0 1440 900. */
export function valleySvg(id: string, { mood = 'calm', hot = false, cards = '', walker }: { mood?: Mood; hot?: boolean; cards?: string; walker?: [number, number] } = {}): string {
 const r=rng(77); let far='',near='',sh='',stars='';
 for(let i=0;i<30;i++) far+=pine(i*52+r()*20,630+r()*25,90+r()*80,'#2b7d70');
 for(let i=0;i<46;i++) stars+=`<circle class="star" cx="${(620+r()*820)|0}" cy="${(r()*430)|0}" r="${(1+r()*1.8).toFixed(1)}" fill="#fbeeb9"/>`;
 [[650,668,80],[700,628,92],[748,592,70],[790,560,84],[1260,540,80],[1300,566,96],[1346,600,78],[1392,634,100],[1430,660,86]].forEach(([x,y,h])=>sh+=pine(x,y,h,'#0c3b37','#072523'));
 [[20,930,250],[70,985,200],[126,960,210],[1330,940,230],[1430,940,310],[1240,965,160]].forEach(([x,y,h])=>near+=pine(x,y,h,'#072523'));
 let wide='';
 for(let i=0;i<26;i++) wide+=pine(-1190+i*48+r()*18,628+r()*25,90+r()*80,'#2b7d70');
 let s = `<defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b4541"/><stop offset="1" stop-color="#3b9a84"/></linearGradient><linearGradient id="${id}beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#f4e2ae"/></linearGradient></defs>
 <rect x="-1200" y="-600" width="3840" height="601" fill="#0b4541"/><rect x="-1200" width="3840" height="900" fill="url(#${id}sky)"/><rect x="-1200" y="560" width="1201" height="340" fill="#1f6d62"/>${wide}${stars}
 <circle cx="1120" cy="250" r="292" fill="#1b6a60"/><circle cx="1120" cy="250" r="232" fill="#fbe9a6"/><circle cx="1230" cy="140" r="26" fill="#f0d67f"/><circle cx="960" cy="170" r="18" fill="#f0d67f"/><circle cx="1275" cy="220" r="13" fill="#f0d67f"/>
 <path d="M0 560C120 470 210 500 310 540C420 440 530 470 640 560V900H0Z" fill="#1f6d62"/>${far}<rect x="-1200" y="612" width="1201" height="288" fill="#1b6055"/><path d="M0 612C160 596 340 622 520 604S900 620 1440 600V900H0Z" fill="#1b6055"/>
 <path d="M560 900C600 700 720 590 850 520C920 480 1130 470 1190 510C1320 560 1430 640 1470 760V900Z" fill="#14524b"/><path d="M1110 500C1150 480 1170 500 1190 510C1320 560 1430 640 1470 760V900H1180Z" fill="#0c3b37"/>${sh}
 <path d="M858 410C850 520 850 590 770 650C660 728 420 700 250 742C130 772 40 812 -20 850V910H1010C1130 860 1230 740 1206 590C1196 520 1180 470 1180 410C1140 480 900 480 858 410Z" fill="url(#${id}beard)"/>
 <path d="M1180 410C1180 470 1196 520 1206 590C1230 740 1130 860 1010 910H800C980 850 1100 740 1100 600C1100 530 1120 480 1180 410Z" fill="#dcc994"/>
 <g fill="none" stroke="#d3bd82" stroke-width="5" stroke-linecap="round"><path d="M920 520C930 640 850 710 700 748C560 782 360 770 180 840"/><path d="M990 540C1000 690 900 780 740 820C620 850 520 850 420 880"/><path d="M1050 540C1066 690 980 800 850 870"/><path d="M890 560C880 620 840 662 760 694"/></g>
 <!--SAGE-->
 <!--CARDS-->
 <!--WALKER-->

 ${near}`;

 if (hot) for (const [a, b] of HOT) s = s.replaceAll(a, b);
 return s
  .replace('<!--SAGE-->', `<g transform="translate(1020 ${hot ? 440 : 372}) scale(${hot ? 0.9 : 0.98})">${sageSvg(id, mood, false)}</g>`)
  .replace('<!--CARDS-->', cards)
  .replace('<!--WALKER-->', walker ? `<g transform="translate(${walker[0]} ${walker[1]})">${walkerSvg}</g>` : '');
}

/** Home on a phone: the same valley, cropped to Sage and the first stretch of beard. viewBox 0 0 390 560. */
export function valleyPhoneSvg(id: string, mood: Mood, cards: string): string {
  return `<rect x="-400" y="-900" width="1200" height="1500" fill="#0b4541"/><circle cx="230" cy="276" r="190" fill="#fbe9a6"/>${(
    [[20, 476, 170], [370, 456, 190], [70, 516, 120], [-60, 500, 190], [460, 500, 210]] as [number, number, number][]
  )
    .map((a) => pine(...a, '#14524b', '#0c3b37'))
    .join('')}<path d="M130 356C110 436 40 456 -10 516C-60 540 -400 540 -400 560V760H800V560C600 540 440 500 400 476C340 456 280 416 270 356Z" fill="#fff6dc"/><path d="M270 356C280 416 340 456 400 476C440 500 600 540 800 560V760H330C360 560 300 440 270 356Z" fill="#dcc994"/><g transform="translate(200 336) scale(.52)">${sageSvg(id, mood, false)}</g>${cards}`;
}

const BEARD_LINES = '#e5d097';

/** The Realm map: one long beard to climb. viewBox 0 0 1440 2860. */
export function beardMapSvg(id: string, mood: Mood, trails: string): string {
  const H = 2860;
  const r = rng(41);
  let trees = '';
  for (let i = 0; i < 46; i++) {
    const left = i % 2;
    const y = 900 + i * 44;
    const edge = y < 1500 ? 330 - (y - 900) * 0.42 : y < 2200 ? 78 : 78 + (y - 2200) * 0.42;
    const x = Math.round(left ? edge - 50 - r() * 120 : 1440 - edge + 50 + r() * 120);
    trees += pine(x, y, 110 + r() * 90, i % 3 ? '#0c3b37' : '#072523', '#072523');
  }
  // Windows wider than the drawing get more forest on both sides.
  for (let i = 0; i < 60; i++) {
    const y = 960 + i * 34;
    trees += pine(i % 2 ? -60 - r() * 760 : 1500 + r() * 760, y, 110 + r() * 110, i % 3 ? '#0c3b37' : '#072523', '#072523');
  }
  let stars = '';
  for (let i = 0; i < 70; i++) stars += `<circle class="star" cx="${(-700 + r() * 2840) | 0}" cy="${(70 + r() * 560) | 0}" r="${(1 + r() * 2).toFixed(1)}" fill="#fbe9a6"/>`;
  return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b4541"/><stop offset=".35" stop-color="#3b9a84"/><stop offset="1" stop-color="#1b6055"/></linearGradient></defs>
 <rect x="-900" width="3240" height="${H}" fill="url(#${id}g)"/>${stars}<circle cx="820" cy="330" r="290" fill="#fbe9a6"/>
 <path d="M-900 900H0C200 700 380 660 560 640H880C1080 660 1260 720 1440 900H2340V${H}H-900Z" fill="#14524b"/>
 <path d="M592 470C560 760 150 1040 130 1500C110 1900 130 2200 330 2440C460 2600 420 2760 360 ${H}H1080C1020 2760 1000 2600 1130 2430C1310 2200 1330 1900 1310 1500C1290 1040 880 760 848 470Z" fill="#fff1c9"/>
 <path d="M848 470C880 760 1290 1040 1310 1500C1330 1900 1310 2200 1130 2430C1000 2600 1020 2760 1080 ${H}H960C900 2680 900 2560 1030 2400C1200 2180 1220 1900 1196 1520C1170 1080 860 800 848 470Z" fill="#dcc994"/>
 <g fill="none" stroke="${BEARD_LINES}" stroke-width="7" stroke-linecap="round"><path d="M620 720C560 940 260 1120 236 1500C216 1880 250 2150 440 2370"/><path d="M680 760C660 1000 440 1200 420 1560C404 1900 440 2180 560 2420"/><path d="M780 760C800 1000 1010 1200 1030 1560C1044 1900 1000 2180 880 2420"/><path d="M720 980V2300"/></g>
 ${trails}${trees}<g transform="translate(720 450) scale(.78)">${sageSvg(id, mood, false)}</g>`;
}

/** Sage's face at the top of the case board, with the beard the notes are written on. viewBox 0 0 404 404. */
export function beardTopSvg(id: string, mood: Mood): string {
  const hot = mood === 'furious' || mood === 'volcano';
  return `<rect x="32" y="-500" width="2000" height="1000" fill="${hot ? '#7a1c10' : '#3b9a84'}"/><circle cx="226" cy="230" r="178" fill="${hot ? '#ffb52e' : '#fbe9a6'}"/>
 <path d="M136 262C124 318 40 318 28 390C26 400 26 404 26 412H404V400C400 322 322 318 308 262Z" fill="#fff6dc"/><path d="M308 262C322 318 400 322 404 400V430C384 360 318 340 308 262Z" fill="#dcc994"/>
 <g transform="translate(220 ${hot ? 268 : 262}) scale(${hot ? 0.47 : 0.5})">${sageSvg(id, mood, false)}</g>`;
}

/** The header of The 75. viewBox 0 0 1440 520. */
export function seventyHeroSvg(id: string, mood: Mood): string {
  const trees: [number, number, number][] = [[760, 520, 210], [850, 520, 300], [1400, 520, 330], [1320, 520, 200], [690, 520, 140], [1500, 520, 240], [1590, 520, 300], [1700, 520, 220]];
  return `<rect x="-1200" y="-400" width="3840" height="920" fill="#3b9a84"/><circle cx="1130" cy="270" r="230" fill="#fbe9a6"/>${trees.map((a) => pine(...a, '#14524b', '#0b4541')).join('')}
 <g transform="translate(1130 372) scale(.62)">${sageSvg(id, mood)}</g><path d="M-1200 524V470H0C220 440 420 500 700 478C840 466 900 440 980 452C1100 470 1180 470 1280 452C1360 440 1400 462 1440 470H2640V524Z" fill="#fff1c9"/>`;
}

/** The proof moment: moon rays, hills and a very proud Sage. viewBox 0 0 1440 900. */
export function proofSceneSvg(id: string): string {
  const rays: string[] = [];
  for (let i = 0; i < 36; i += 2) {
    const a = (i / 36) * 2 * Math.PI;
    const b = ((i + 1) / 36) * 2 * Math.PI;
    const at = (t: number) => `${(960 + 2600 * Math.cos(t)).toFixed(0)} ${(430 + 2600 * Math.sin(t)).toFixed(0)}`;
    rays.push(`<path d="M960 430L${at(a)}L${at(b)}Z" fill="#fff6dc"/>`);
  }
  const trees: [number, number, number][] = [[700, 800, 110], [1290, 760, 150], [1380, 790, 200], [640, 830, 80], [1490, 800, 170], [-60, 820, 190]];
  return `<rect x="-1400" y="-1400" width="4240" height="3700" fill="#fbe9a6"/><g class="rays">${rays.join('')}</g>
 <path d="M-1400 760H0C300 650 520 700 760 760S1240 720 1440 690H2840V2300H-1400Z" fill="#3b9a84"/>${trees.map((a) => pine(...a, '#14524b', '#0b4541')).join('')}
 <path d="M-1400 860H0C400 800 900 850 1440 820H2840V2300H-1400Z" fill="#14524b"/><g class="proof-sage"><g transform="translate(330 500) scale(.92)">${sageSvg(id, 'proud')}</g></g>`;
}

/** The sealed gate of the first trial, in two halves so it can open. viewBox 0 0 400 836. */
export function gateSvg(id: string): string {
  const half = (side: 'left' | 'right') => {
    const x = side === 'left' ? 0 : 200;
    return `<g class="door ${side}" clip-path="url(#${id}${side})"><path d="M76 640V304C76 126 324 126 324 304V640Z" fill="${side === 'left' ? '#e2472c' : '#a92b1b'}"/><path d="M76 330H324M76 560H324" stroke="#16302c" stroke-width="16"/>${[100, 140, 260, 300]
      .filter((n) => (side === 'left' ? n < 200 : n > 200))
      .map((n) => `<circle cx="${n}" cy="330" r="4.5" fill="#f2b33d"/><circle cx="${n}" cy="560" r="4.5" fill="#f2b33d"/>`)
      .join('')}<path d="M200 170V640" stroke="#16302c" stroke-width="6"/></g><clipPath id="${id}${side}"><rect x="${x}" y="100" width="200" height="560"/></clipPath>`;
  };
  return `<rect x="-800" y="-800" width="2000" height="2200" fill="#1b6055"/><circle cx="200" cy="210" r="150" fill="#fbe9a6"/>${pine(40, 620, 260, '#14524b')}${pine(370, 620, 300, '#14524b')}${pine(-120, 620, 300, '#14524b')}${pine(530, 620, 260, '#14524b')}<rect x="-800" y="600" width="2000" height="800" fill="#14524b"/>
 <path d="M50 640V300C50 90 350 90 350 300V640Z" fill="#16302c"/><path d="M76 640V304C76 126 324 126 324 304V640Z" fill="#fbe9a6"/><g class="gate-patch" transform="translate(200 400) scale(.3)">${patchSvg}</g>
 ${half('left')}${half('right')}<g class="gate-lock"><circle cx="200" cy="440" r="50" fill="#f2b33d"/><circle cx="200" cy="428" r="14" fill="#16302c"/><path d="M193 434H207L214 468H186Z" fill="#16302c"/></g>`;
}

/** What is drawn on each badge, inside a 200 × 300 card. */
const BADGE_ART: Record<string, (id: string) => string> = {
  gate: () =>
    '<path d="M48 216V126C48 54 152 54 152 126V216Z" fill="#16302c"/><path d="M60 216V128C60 70 140 70 140 128V216Z" fill="#fbe9a6"/><path d="M60 216V128C60 104 70 90 82 84V204Z" fill="#e2472c"/><path d="M140 216V128C140 104 130 90 118 84V204Z" fill="#a92b1b"/><path d="M82 204L60 232H140L118 204Z" fill="#fff6dc"/>',
  witness: () => `<circle cx="100" cy="138" r="74" fill="#fbe9a6"/><g transform="translate(100 142) scale(.29)">${patchSvg}</g>`,
  sweep: () =>
    `<rect x="70" y="58" width="60" height="18" rx="5" fill="#f2b33d"/><path d="M76 76H124C124 92 150 92 150 116V206C150 220 142 226 130 226H70C58 226 50 220 50 206V116C50 92 76 92 76 76Z" fill="#9fd8c0"/><path d="M122 76H124C124 92 150 92 150 116V206C150 220 142 226 130 226H118C132 200 134 110 122 76Z" fill="#3b9a84"/>${[[84, 124, -20], [114, 156, 16], [82, 190, 8]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.11)">${patchSvg}</g>`).join('')}`,
  clean: () =>
    '<path d="M100 60C120 76 144 82 160 82C162 150 142 202 100 226C58 202 38 150 40 82C56 82 80 76 100 60Z" fill="#fff6dc"/><path d="M100 60C120 76 144 82 160 82C162 150 142 202 100 226Z" fill="#dcc994"/><path d="M70 142L92 166L134 116" fill="none" stroke="#1d6b58" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>',
  nohints: () =>
    '<path d="M46 78H154C164 78 170 84 170 94V160C170 170 164 176 154 176H104L74 206V176H46C36 176 30 170 30 160V94C30 84 36 78 46 78Z" fill="#fff6dc"/><g fill="#16302c"><circle cx="68" cy="127" r="9"/><circle cx="100" cy="127" r="9"/><circle cx="132" cy="127" r="9"/></g><path d="M44 212L158 62" stroke="#e2472c" stroke-width="14" stroke-linecap="round"/>',
  waker: (id) => `<circle cx="100" cy="146" r="76" fill="#ffb52e"/><g transform="translate(100 196) scale(.23)">${sageSvg(id, 'volcano', false)}</g>`,
  lanterns: () =>
    `<path d="M22 84Q100 124 178 84M34 158Q100 190 166 158" fill="none" stroke="#9fd8c0" stroke-width="4"/>${[[36, 92], [78, 104], [122, 104], [164, 92], [56, 168], [100, 176], [144, 168]]
      .map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-11 8L-6 0H6L11 8Z" fill="#e2472c"/><rect x="-10" y="8" width="20" height="25" fill="#fbe9a6"/><path d="M0 13C7 20 5 29 0 30C-5 29 -7 20 0 13Z" fill="#e2472c"/><rect x="-12" y="32" width="24" height="6" rx="2" fill="#e2472c"/></g>`)
      .join('')}`,
};

/** A badge: a small tarot card with its own picture. viewBox 0 0 200 300. */
export function badgeSvg(id: string, badge: string): string {
  const hot = badge === 'waker';
  return `<rect width="200" height="300" rx="16" fill="#fff6dc"/><rect x="9" y="9" width="182" height="282" rx="9" fill="${hot ? '#8d2413' : '#0b4541'}"/><rect x="17" y="17" width="166" height="266" rx="5" fill="none" stroke="#f2b33d" stroke-width="2.5"/>${BADGE_ART[badge]?.(id) ?? ''}`;
}
