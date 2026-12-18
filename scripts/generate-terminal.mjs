// Adapted from hereisVaibhav/termfolio (MIT); see licenses/termfolio-MIT.txt.
// Run from any directory: node scripts/generate-terminal.mjs
import { readFile, rm, writeFile } from 'node:fs/promises';
const config = JSON.parse(await readFile(new URL('../profile.json', import.meta.url), 'utf8'));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ARTS={
computer:[[".#############.", ".#...........#.", ".#.#.........#.", ".#..#........#.", ".#.#..###....#.", ".#...........#.", ".#############.", "......###......", "......###......", "...#########...", "..###########.."], [".#############.", ".#...........#.", ".#.#.........#.", ".#..#........#.", ".#.#.........#.", ".#...........#.", ".#############.", "......###......", "......###......", "...#########...", "..###########.."]],
inv:[["..#.....#..","...#...#...","..#######..",".##.###.##.","###########","#.#######.#","#.#.....#.#","...##.##..."],["..#.....#..","#..#...#..#","#.#######.#","###.###.###","###########",".#########.","..#.....#..",".#.......#."]],
rocket:[["....#....","...###...","..#####..","..#.#.#..","..#####..",".#######.",".#######.","#.#####.#","#.#####.#","..#...#..","...###...","....#...."],["....#....","...###...","..#####..","..#.#.#..","..#####..",".#######.",".#######.","#.#####.#","#.#####.#","..#.#.#..","...###...","...###..."]],
ghost:[["...#####...","..#######..",".#########.",".#..###..#.",".#..###..#.",".#########.",".#########.",".#########.",".##.###.##.",".#...#...#."],["...#####...","..#######..",".#########.",".#..###..#.",".#..###..#.",".#########.",".#########.",".#########.",".#.#####.#.","...#...#..."]],
robot:[[".....#.....","....###....","..#######..",".#########.",".##.###.##.",".#########.",".##.....##.",".#########.","..#.....#..",".##.....##."],["......#....",".....###...","..#######..",".#########.",".##.###.##.",".#########.",".##.....##.",".#########.",".#.......#.","##.......##"]],
heart:[["..###.###..",".#########.","###########","###########",".#########.","..#######..","...#####...","....###....",".....#....."],["...........","..##...##..",".#########.",".#########.",".#########.","..#######..","...#####...","....###....",".....#....."]],
coffee:[["...#...#....","....#...#...","...#...#....","............",".#########..",".#########.#",".#########.#","..#######.#.","..#######...","...#####...."],["....#...#...","...#...#....","....#...#...","............",".#########..",".#########.#",".#########.#","..#######.#.","..#######...","...#####...."]],
ufo:[[".....###.....","....#####....",".###########.","#############","#.##.##.##.##",".###########.","...#.....#...","..#.......#.."],[".....###.....","....#####....",".###########.","#############","##.##.##.##.#",".###########.","...#.....#...",".#.........#."]]
};
function anim(k,N){if(N<2)return'';let v,kt;if(k==0){v='1;0;0';kt=`0;${1/N};1`}else if(k==N-1){v='0;1';kt=`0;${k/N}`}else{v='0;1;0;0';kt=`0;${k/N};${(k+1)/N};1`}return `<animate attributeName="opacity" calcMode="discrete" values="${v}" keyTimes="${kt}" dur="${N*.5}s" repeatCount="indefinite"/>`}
function pix(n,A){
  const fr=ARTS[n],R=fr[0].length,C=fr[0][0].length,st=Math.min(22,Math.floor(260/Math.max(R,C))),px=st-2;
  const x0=50+Math.floor((240-C*st)/2),y0=100+Math.floor((250-R*st)/2);
  let g='';
  fr.forEach((f,k)=>{
    let d='';
    f.forEach((row,r)=>{[...row].forEach((ch,c)=>{if('#Xx1█■*'.includes(ch))d+=`M${x0+c*st} ${y0+r*st}h${px}v${px}h-${px}z`})});
    g+=`<g opacity="${k?0:1}"><path fill="${A}" d="${d}"/>${anim(k,fr.length)}</g>`;
  });
  return [g,y0+R*st];
}

// Markdown content stays in the config so the image and accessible text agree.
const W=900, PAD=34, SIZE=17, LINE=27, INK='#d8dee9', MUTED='#a5afbd';
const plain=s=>s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|`/g,'');
function wrap(value, width, size=SIZE) {
  const limit=Math.max(1,Math.floor(width/(size*.63)));
  const result=[];
  let line='';
  for (const word of String(value).split(/\s+/).filter(Boolean)) {
    if (line && line.length+1+word.length>limit) {result.push(line);line='';}
    // Split long tokens as well, keeping content inside the viewBox.
    let rest=word;
    while(rest.length>limit) {
      if(line){result.push(line);line='';}
      result.push(rest.slice(0,limit));rest=rest.slice(limit);
    }
    line+=(line?' ':'')+rest;
  }
  if(line)result.push(line);
  return result;
}
let parts=[], y=76;
function text(value,x,baseline,{color=INK,size=SIZE,bold=false}={}) {
  return `<text x="${x}" y="${baseline}" fill="${color}" font-size="${size}"${bold?' font-weight="700"':''}>${esc(value)}</text>`;
}
function paragraph(value,{x=PAD,width=W-PAD-x,color=INK,size=SIZE,bold=false,gap=10}={}) {
  for(const line of wrap(value,width,size)) {parts.push(text(line,x,y,{color,size,bold}));y+=LINE;}
  y+=gap;
}
function command(value) {
  y+=14;
  parts.push(`<rect x="${PAD}" y="${y-23}" width="${W-PAD*2}" height="39" rx="6" fill="${config.accent}" fill-opacity="0.12"/>`);
  parts.push(text(`${config.username}@github: ${value}`,PAD+14,y+2,{color:config.accent,bold:true}));
  y+=48;
}
function markdown(body) {
  for(const block of body.split(/\n\s*\n/)) {
    const lines=block.split('\n');
    const entry=block.match(/^(?:\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*): (.+)$/);
    if(entry) {
      const [,linkedLabel,url,boldLabel,description]=entry;
      const label=linkedLabel||boldLabel;
      if(wrap(`${label}: ${description}`,W-2*PAD).length===1) {
        const labelSvg=text(label,PAD,y,{color:config.accent,bold:true});
        parts.push(url?`<a href="${esc(url)}">${labelSvg}</a>`:labelSvg);
        parts.push(text(`: ${description}`,PAD+label.length*SIZE*.61,y));
        y+=LINE+14;
      } else {
        paragraph(`${label}:`,{color:config.accent,bold:true,gap:0});
        paragraph(description,{gap:14});
      }
    } else if(lines.every(l=>l.startsWith('|'))) {
      for(const line of lines.slice(2)) {
        const [label,value]=line.split('|').slice(1,-1).map(s=>s.trim());
        paragraph(label,{color:config.accent,bold:true,gap:0});
        paragraph(value,{x:PAD+16,gap:14});
      }
    } else if(block.startsWith('### ')) {
      paragraph(plain(block.slice(4)),{color:config.accent,bold:true,size:20,gap:4});
    } else if(block.startsWith('- ')) {
      for(const line of lines)paragraph('› '+plain(line.replace(/^- /,'')),{gap:10});
    } else {
      paragraph(plain(block),{color:block.startsWith('`')?MUTED:INK,bold:block.startsWith('**'),gap:14});
    }
  }
}
function slug(label) {
  return String(label).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'link';
}
function build() {
  parts = []; y = 64;
  command('cat ~/whoami');
  const hasArt = config.art !== 'none';
  const [art, artEnd] = hasArt ? pix(config.art, config.accent) : ['', 0];
  parts.push(art);
  const x = hasArt ? 340 : PAD;
  y = 120;
  paragraph(`${config.username}@github`, { x, color: config.accent, bold: true, gap: 10 });
  for (const [label, value] of config.details) {
    paragraph(label, { x, color: config.accent, size: 14, bold: true, gap: 0 });
    paragraph(value, { x, gap: 9 });
  }
  y = Math.max(y, artEnd + 30);
  const colors = ['#ff7b72', '#ffa657', '#e3b341', '#3fb950', '#56d4dd', '#79c0ff', '#d2a8ff', '#c9d1d9'];
  parts.push(colors.map((c, i) => `<rect x="${x + i * 28}" y="${y}" width="28" height="12" fill="${c}"/>`).join(''));
  y += 49;
  if (config.intro) paragraph(plain(config.intro));
  if (config.plan?.length) { command('cat ~/.plan'); config.plan.forEach(l => paragraph(l)); }
  for (const section of config.sections ?? []) { command(`cat ${section.title}`); markdown(section.markdown); }
  if (config.attribution) paragraph(`Terminal artwork adapted from ${config.attribution.label}.`, { color: MUTED, size: 14, gap: 14 });
  paragraph(`${config.username}@github:~$`, { color: config.accent, bold: true, gap: 0 });
  const cursorX = PAD + (`${config.username}@github:~$`.length + 1) * SIZE * 0.61;
  parts.push(`<rect x="${cursorX}" y="${y - LINE - 17}" width="10" height="20" fill="${config.accent}"><animate attributeName="opacity" values="1;0;1" dur="1.2s" repeatCount="indefinite"/></rect>`);
  const H = y + 22;
  const desc = plain([config.intro, ...(config.sections ?? []).map(s => s.title + ' ' + s.markdown)].join('\n'));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title description" font-family="'SF Mono','Fira Code',Consolas,Menlo,monospace">
<title id="title">${esc(config.username)} — terminal profile</title>
<desc id="description">${esc(desc)}</desc>
<rect width="${W}" height="${H}" rx="12" fill="#0d1117" stroke="#30363d"/>
<path d="M0 12a12 12 0 0 1 12-12h876a12 12 0 0 1 12 12v28H0z" fill="#161b22"/>
<circle cx="26" cy="20" r="7" fill="#ff5f56"/><circle cx="50" cy="20" r="7" fill="#ffbd2e"/><circle cx="74" cy="20" r="7" fill="#27c93f"/>
${text(`${config.username}@github: ~ — zsh`, 300, 25, { color: MUTED, size: 13 })}
${parts.join('\n')}
</svg>`;
}
function buildLinkButton(link) {
  const labelWidth = link.label.length * 15 * 0.61;
  const arrowX = Math.round(30 + labelWidth + 10);
  const bw = arrowX + 23;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${bw}" height="40" viewBox="0 0 ${bw} 40" role="img" aria-label="${esc(link.label)}" font-family="'SF Mono','Fira Code',Consolas,Menlo,monospace">
<rect x="1" y="1" width="${bw - 2}" height="38" rx="8" fill="#0d1117"/>
<rect x="1" y="1" width="${bw - 2}" height="38" rx="8" fill="${config.accent}" fill-opacity="0.08" stroke="${config.accent}" stroke-opacity="0.55" stroke-width="1.5"/>
${text('›', 14, 25, { color: config.accent, size: 15, bold: true })}
${text(link.label, 30, 25, { color: INK, size: 15, bold: true })}
${text('↗', arrowX, 25, { color: config.accent, size: 15, bold: true })}
</svg>`;
}
if (!/^[a-zA-Z0-9-]+$/.test(config.username)) throw new Error('Invalid GitHub username');
if (!/^#[0-9a-f]{6}$/i.test(config.accent)) throw new Error('Accent must be a six-digit hex color');
if (config.art !== 'none' && !ARTS[config.art]) throw new Error('Unknown artwork');
const svg = build();
const linkButtons = (config.introLinks ?? []).map(l => ({ ...l, file: `assets/link-${slug(l.label)}.svg`, svg: buildLinkButton(l) }));
const linkRow = (config.introLinks ?? []).map(l => `[${l.label}](${l.url})`).join(' · ');
const allText = [`## ${config.username}@github: cat ~/whoami`, ...config.details.map(([k, v]) => `**${k}:** ${v}`), config.intro, linkRow, ...(config.sections ?? []).map(s => `## ${config.username}@github: cat ${s.title}\n\n${s.markdown}`)].filter(Boolean).join('\n\n');
const attribution = config.attribution ? `\n\nTerminal artwork adapted from [${config.attribution.label}](${config.attribution.url}).` : '';
const buttonRowHtml = linkButtons.length
  ? `\n<p>\n${linkButtons.map(b => `  <a href="${esc(b.url)}"><img src="${b.file}" alt="${esc(b.label)}" height="38" /></a>`).join('\n')}\n</p>\n`
  : '';
const readme = `<!-- Generated from profile.json by scripts/generate-terminal.mjs. -->
<img src="assets/terminal.svg" alt="${esc(config.username)} — terminal profile with experience, projects and tech stack. Expand the text version below for accessible text and clickable links." width="100%" />
${buttonRowHtml}
<details>
<summary>Text version &amp; clickable project links</summary>

${allText}${attribution}

</details>
`;
await rm(new URL('../assets/terminal-top.svg', import.meta.url), { force: true });
await rm(new URL('../assets/terminal-bottom.svg', import.meta.url), { force: true });
await writeFile(new URL('../assets/terminal.svg', import.meta.url), svg + '\n');
for (const btn of linkButtons) {
  await writeFile(new URL(`../${btn.file}`, import.meta.url), btn.svg + '\n');
}
await writeFile(new URL('../README.md', import.meta.url), readme);
console.log(`Generated assets/terminal.svg, ${linkButtons.length} link button SVGs, and README.md`);
