/** Draws a profile as a picture, sized for a LinkedIn or X post. */
import { BADGES, rankTitle, type Profile } from '../game/profile';
import { TRIALS } from '../trials';
import { badgeSvg, sageSvg, pine } from './drawings';

const W = 1200;
const H = 630;

const picture = async (svg: string, w: number, h: number, viewBox: string) => {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${viewBox}">${svg}</svg>`], { type: 'image/svg+xml' }));
  img.src = url;
  try {
    await img.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  return img;
};

export async function drawShareCard(p: Profile): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  const c = canvas.getContext('2d')!;
  c.scale(2, 2);
  const title = "800 90px 'Grenze Gotisch'";
  await Promise.all([title, "800 30px 'Alegreya Sans'", "700 30px 'Alegreya Sans'"].map((f) => document.fonts.load(f)));

  const trees = [[700, 300], [780, 200], [1150, 280], [1210, 190], [620, 160]].map(([x, h]) => pine(x, 470, h, '#14524b', '#0b4541')).join('');
  const back = `<rect width="1200" height="630" fill="#3b9a84"/><circle cx="960" cy="230" r="215" fill="#fbe9a6"/>${trees}<g transform="translate(960 322) scale(.6)">${sageSvg('share', 'proud')}</g><path d="M0 400C240 360 420 440 700 408C860 390 1000 400 1200 372V630H0Z" fill="#fff1c9"/>`;
  c.drawImage(await picture(back, W * 2, H * 2, `0 0 ${W} ${H}`), 0, 0, W, H);

  const text = (s: string, x: number, y: number, font: string, color: string) => {
    c.font = font;
    c.fillStyle = color;
    c.fillText(s, x, y);
  };
  text('DevTrials', 60, 76, "800 44px 'Grenze Gotisch'", '#16302c');
  // Long names shrink to fit beside Sage.
  let size = 104;
  c.font = title.replace('90', String(size));
  while (c.measureText(p.name).width > 590 && size > 40) c.font = title.replace('90', String((size -= 4)));
  text(p.name, 58, 200, c.font, '#16302c');
  const cleared = Object.keys(p.trials).length;
  const rank = rankTitle((id) => TRIALS.some((t) => t.id === id && t.code in p.trials));
  text(`${rank} · ${cleared} ${cleared === 1 ? 'trial' : 'trials'} cleared`, 60, 256, "800 34px 'Alegreya Sans'", '#16302c');
  if (p.streak.longest) text(`Longest streak: ${p.streak.longest} ${p.streak.longest === 1 ? 'day' : 'days'}`, 60, 300, "700 30px 'Alegreya Sans'", '#16302c');

  const won = BADGES.filter((b) => p.badges[b.id]);
  const w = 112;
  const arts = await Promise.all(won.map((b) => picture(badgeSvg(`share-${b.id}`, b.id), w * 2, w * 3, '0 0 200 300')));
  arts.forEach((a, i) => c.drawImage(a, 60 + i * (w + 16), 424, w, w * 1.5));
  if (!won.length) text('Broken code. Hidden bugs. Prove every one.', 60, 500, "800 34px 'Alegreya Sans'", '#16302c');

  c.textAlign = 'right';
  text(location.host + import.meta.env.BASE_URL.replace(/\/$/, ''), W - 40, 608, "700 24px 'Alegreya Sans'", '#4b5a45');
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made'))), 'image/png'));
}
