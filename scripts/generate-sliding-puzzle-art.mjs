import { mkdir, writeFile } from 'node:fs/promises';

// Small, original vector illustrations. The three layouts keep every visible
// detail inside the image tiles; the bottom-right square is always empty.
const motifs = [
  ['sun', '#f4a51c', '<circle cx="50" cy="50" r="24" fill="#ffd450"/><g stroke="#f4a51c" stroke-width="6" stroke-linecap="round"><path d="M50 4v13M50 83v13M4 50h13M83 50h13M17 17l10 10M73 73l10 10M83 17 73 27M27 73 17 83"/></g><circle cx="42" cy="47" r="2"/><circle cx="58" cy="47" r="2"/><path d="M43 57q7 8 14 0" fill="none" stroke="#9b6023" stroke-width="2"/>'],
  ['flower', '#ec7297', '<path d="M50 55v40M50 75q-20-20-27-5M50 81q16-21 27-9" fill="none" stroke="#5d9d59" stroke-width="6" stroke-linecap="round"/><g fill="#f58eaa"><ellipse cx="50" cy="19" rx="13" ry="21"/><ellipse cx="50" cy="65" rx="13" ry="21"/><ellipse cx="27" cy="42" rx="21" ry="13"/><ellipse cx="73" cy="42" rx="21" ry="13"/></g><circle cx="50" cy="42" r="16" fill="#ffd35e"/>'],
  ['butterfly', '#9c81d2', '<ellipse cx="30" cy="35" rx="22" ry="25" fill="#cf9fe5"/><ellipse cx="70" cy="35" rx="22" ry="25" fill="#cf9fe5"/><ellipse cx="31" cy="68" rx="18" ry="17" fill="#f6ac6c"/><ellipse cx="69" cy="68" rx="18" ry="17" fill="#f6ac6c"/><path d="M47 22Q35 4 25 9M53 22Q65 4 75 9" fill="none" stroke="#624984" stroke-width="3"/><ellipse cx="50" cy="50" rx="7" ry="30" fill="#624984"/><g fill="#fff7de"><circle cx="28" cy="36" r="6"/><circle cx="72" cy="36" r="6"/></g>'],
  ['tree', '#65a878', '<path d="M44 55h12v39H44z" fill="#a96c44"/><circle cx="50" cy="31" r="27" fill="#74b879"/><circle cx="31" cy="46" r="21" fill="#65a878"/><circle cx="69" cy="46" r="21" fill="#65a878"/><g fill="#ed716c"><circle cx="33" cy="35" r="5"/><circle cx="62" cy="26" r="5"/><circle cx="68" cy="49" r="5"/></g>'],
  ['house', '#df8265', '<path d="M14 43 50 12l36 31v45H14z" fill="#ffd995"/><path d="M8 46 50 8l42 38" fill="none" stroke="#db8069" stroke-width="11" stroke-linejoin="round"/><rect x="41" y="58" width="19" height="30" rx="3" fill="#ac7358"/><rect x="20" y="49" width="15" height="15" rx="3" fill="#9dd5e3"/><rect x="65" y="49" width="15" height="15" rx="3" fill="#9dd5e3"/>'],
  ['rocket', '#689fd4', '<path d="M50 8Q79 30 63 75H37Q21 30 50 8Z" fill="#e9f1f3" stroke="#629ac8" stroke-width="4"/><circle cx="50" cy="39" r="10" fill="#8acbdd"/><path d="M37 58 22 75l16-3M63 58l15 17-16-3" fill="#e6706b"/><path d="M42 77 50 96l8-19" fill="#ffc55f"/>'],
  ['boat', '#5aabd0', '<path d="M14 62h72L73 84H27Z" fill="#e98565"/><path d="M49 10v52M46 15 18 55h28M53 17l27 38H53" fill="#f8e6ab" stroke="#6c9ebd" stroke-width="3"/><path d="M8 88q10-8 20 0t20 0 20 0 20 0" fill="none" stroke="#5aabd0" stroke-width="5"/>'],
  ['fish', '#ef9968', '<path d="M72 50 92 29v42Z" fill="#ef9968"/><ellipse cx="43" cy="50" rx="34" ry="25" fill="#ffc477"/><path d="M40 26 52 10l10 21M40 74l12 16 10-21" fill="#ef9968"/><circle cx="27" cy="43" r="4" fill="#473b48"/><path d="M16 57q9 7 15 0" fill="none" stroke="#d77b62" stroke-width="3"/><path d="M50 36q11 13 0 27M61 35q11 14 0 30" fill="none" stroke="#ef9968" stroke-width="3"/>'],
  ['cat', '#d9996b', '<path d="M18 42 21 9l21 18M82 42 79 9 58 27" fill="#d9996b"/><circle cx="50" cy="53" r="34" fill="#eab480"/><path d="M25 26 22 15l13 13M75 26l3-11-13 13" fill="#f5a2a3"/><ellipse cx="38" cy="51" rx="4" ry="6" fill="#4d4651"/><ellipse cx="62" cy="51" rx="4" ry="6" fill="#4d4651"/><path d="m45 63 5 4 5-4M50 67q-5 8-11 0M50 67q5 8 11 0" fill="none" stroke="#7c5a5a" stroke-width="2"/><path d="M30 65 9 60M30 69 9 73M70 65l21-5M70 69l21 4" fill="none" stroke="#7c5a5a" stroke-width="2"/>'],
  ['dog', '#bd8b69', '<ellipse cx="19" cy="47" rx="15" ry="27" fill="#a87359"/><ellipse cx="81" cy="47" rx="15" ry="27" fill="#a87359"/><circle cx="50" cy="53" r="35" fill="#dfb38c"/><circle cx="38" cy="47" r="4" fill="#453e3b"/><circle cx="62" cy="47" r="4" fill="#453e3b"/><ellipse cx="50" cy="62" rx="10" ry="7" fill="#634e49"/><path d="M50 69q-8 13-16 2M50 69q8 13 16 2" fill="none" stroke="#634e49" stroke-width="3"/>'],
  ['star', '#efb543', '<path d="m50 5 13 30 32 3-25 21 8 32-28-17-28 17 8-32L5 38l32-3Z" fill="#ffd66d" stroke="#efb543" stroke-width="4"/><circle cx="40" cy="49" r="3"/><circle cx="60" cy="49" r="3"/><path d="M42 60q8 8 16 0" fill="none" stroke="#a97937" stroke-width="3"/>'],
  ['heart', '#e8798b', '<path d="M50 87Q7 60 9 34q2-24 25-23 13 1 16 13 3-12 16-13 23-1 25 23 2 26-41 53Z" fill="#f296a3" stroke="#e8798b" stroke-width="4"/><path d="M27 34q2-9 10-9" fill="none" stroke="#fff4e8" stroke-width="5" stroke-linecap="round"/>'],
  ['balloon', '#e87c8e', '<ellipse cx="50" cy="36" rx="25" ry="32" fill="#f08c9b"/><path d="M43 67h14l-7 9Z" fill="#d66b80"/><path d="M50 76q-12 11 0 15t-2 7" fill="none" stroke="#947f92" stroke-width="2"/><path d="M39 17q-7 7-5 15" fill="none" stroke="#fff1e0" stroke-width="5" stroke-linecap="round"/>'],
  ['apple', '#dc6968', '<path d="M50 28Q24 10 16 40q-6 34 20 49 9 5 14-1 5 6 14 1 26-15 20-49-8-30-34-12Z" fill="#eb7771"/><path d="M50 27q1-18 10-22M50 20q-15-17-27-10 5 16 27 16" fill="#7cb06b" stroke="#689261" stroke-width="3"/><path d="M26 40q-6 10-3 19" fill="none" stroke="#ffb5a5" stroke-width="5" stroke-linecap="round"/>'],
  ['strawberry', '#dd6772', '<path d="M50 28Q15 16 18 47q3 27 32 46 29-19 32-46 3-31-32-19Z" fill="#ed7880"/><path d="M25 25q12-3 25 5 13-8 25-5L61 40 50 32 39 40Z" fill="#68a36b"/><path d="M50 29q-2-14 3-23" fill="none" stroke="#68a36b" stroke-width="4"/><g fill="#ffe4a0"><ellipse cx="37" cy="51" rx="2" ry="4"/><ellipse cx="59" cy="48" rx="2" ry="4"/><ellipse cx="50" cy="67" rx="2" ry="4"/><ellipse cx="67" cy="63" rx="2" ry="4"/></g>'],
  ['turtle', '#78ad76', '<ellipse cx="50" cy="54" rx="32" ry="28" fill="#7ab27d"/><circle cx="84" cy="47" r="14" fill="#a9cf89"/><ellipse cx="29" cy="84" rx="9" ry="13" fill="#a9cf89"/><ellipse cx="68" cy="84" rx="9" ry="13" fill="#a9cf89"/><path d="M21 51 9 43l5 23 10-5" fill="#a9cf89"/><path d="M50 29 36 45l7 18h20l7-18Z" fill="#a1ca86" stroke="#69a46d" stroke-width="3"/><circle cx="87" cy="44" r="2"/><path d="M85 54q5 4 9 0" fill="none" stroke="#5d8760" stroke-width="2"/>'],
  ['car', '#e77b68', '<path d="M15 49 28 26h44l13 23 4 3v26H11V52Z" fill="#ec8d74"/><path d="M31 30h38l10 19H21Z" fill="#a9d8e2"/><circle cx="27" cy="77" r="10" fill="#555c70"/><circle cx="73" cy="77" r="10" fill="#555c70"/><circle cx="27" cy="77" r="4" fill="#d7dee0"/><circle cx="73" cy="77" r="4" fill="#d7dee0"/><rect x="16" y="53" width="11" height="7" rx="2" fill="#fff3c9"/><rect x="73" y="53" width="11" height="7" rx="2" fill="#fff3c9"/>'],
  ['train', '#679bc7', '<rect x="16" y="31" width="68" height="47" rx="10" fill="#75aad2"/><path d="M28 34h44v26H28z" fill="#c4e7e8"/><path d="M50 34v26" stroke="#75aad2" stroke-width="4"/><circle cx="31" cy="78" r="9" fill="#545f74"/><circle cx="69" cy="78" r="9" fill="#545f74"/><path d="M12 89h76" stroke="#696b76" stroke-width="4" stroke-linecap="round"/><path d="M43 15h14v16H43z" fill="#e99a68"/>'],
  ['cupcake', '#bc88c8', '<path d="M25 51h50L66 91H34Z" fill="#d4a0d4"/><path d="M18 52q-2-15 13-18 1-15 19-16 18 1 19 16 15 3 13 18Z" fill="#fff0d4" stroke="#ca9ec6" stroke-width="3"/><circle cx="50" cy="16" r="8" fill="#e5798e"/><path d="M35 64h30M38 74h24" stroke="#ac79b9" stroke-width="3"/><g fill="#f2a474"><circle cx="35" cy="42" r="2"/><circle cx="61" cy="39" r="2"/></g>'],
  ['snowman', '#8eb8cf', '<circle cx="50" cy="67" r="27" fill="#f8fcf8" stroke="#9dbfca" stroke-width="3"/><circle cx="50" cy="30" r="19" fill="#f8fcf8" stroke="#9dbfca" stroke-width="3"/><path d="M32 17h36M38 17V4h24v13" fill="#777292" stroke="#777292" stroke-width="4"/><path d="m50 32 17 4-17 2" fill="#ef9e69"/><circle cx="44" cy="27" r="2"/><circle cx="57" cy="27" r="2"/><path d="M24 61 6 47M76 61l18-14" stroke="#a9795c" stroke-width="4"/><g fill="#777292"><circle cx="50" cy="58" r="3"/><circle cx="50" cy="72" r="3"/></g>'],
];

const tiles = { 3: [1, 4, 7], 4: [0, 1, 3, 4], 5: [1, 3, 4, 5, 7] };
const accents = [
  '<circle cx="0" cy="0" r="10" fill="none" stroke="currentColor" stroke-width="4"/>',
  '<path d="M-12 8 0-12 12 8Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
  '<path d="M-12 0h24M0-12v24" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  '<path d="M-11 9q11-24 22 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
];

const art = (level, motif, index) => {
  const [name, color, icon] = motif;
  const cells = tiles[level].map((tile, cellIndex) => {
    const x = (tile % 3) * 100;
    const y = Math.floor(tile / 3) * 100;
    const tone = cellIndex % 2 ? '#f5ead2' : '#fff1d9';
    const accent = accents[(index + cellIndex) % accents.length];
    return `<rect x="${x}" y="${y}" width="100" height="100" fill="${tone}"/><g color="${color}" opacity=".55" transform="translate(${x + 23} ${y + 22})">${accent}</g><circle cx="${x + 78}" cy="${y + 77}" r="5" fill="${color}" opacity=".48"/>`;
  }).join('');
  const placement = level === 3 ? 'translate(108 109) scale(.84)' : level === 4 ? 'translate(19 19) scale(1.62)' : 'translate(105 105) scale(.90)';
  const extra = level === 3
    ? `<path d="M150 35Q115 80 150 125T150 215Q185 250 150 270" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" opacity=".55"/>`
    : level === 5
      ? `<g stroke="${color}" stroke-width="9" opacity=".7"><path d="M150 52v196M52 150h196"/></g><g fill="${color}" opacity=".8"><circle cx="150" cy="52" r="17"/><circle cx="52" cy="150" r="17"/><circle cx="248" cy="150" r="17"/><circle cx="150" cy="248" r="17"/></g>`
      : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="${name}"><rect width="300" height="300" fill="#fff8e4"/>${cells}${extra}<g transform="${placement}">${icon}</g></svg>\n`;
};

const target = new URL('../public/img/games/sliding-puzzle/levels/', import.meta.url);
await mkdir(target, { recursive: true });
for (const level of [3, 4, 5]) {
  for (const [index, motif] of motifs.entries()) {
    await writeFile(new URL(`${motif[0]}-${level}.svg`, target), art(level, motif, index));
  }
}
