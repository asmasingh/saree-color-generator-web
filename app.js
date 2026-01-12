
// Utility: color conversions & contrast
function hexToRgb(hex){hex=hex.replace('#','');if(hex.length===3){hex=hex.split('').map(c=>c+c).join('')}const num=parseInt(hex,16);return {r:(num>>16)&255,g:(num>>8)&255,b:num&255}}
function rgbToHex({r,g,b}){const toHex=v=>v.toString(16).padStart(2,'0');return `#${toHex(r)}${toHex(g)}${toHex(b)}`}
function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b);let h,s,l=(max+min)/2;if(max===min){h=s=0}else{const d=max-min;s=l>0.5?d/(2-max-min):d/(max+min);switch(max){case r:h=(g-b)/d+(g<b?6:0);break;case g:h=(b-r)/d+2;break;case b:h=(r-g)/d+4;break}h/=6}return {h:Math.round(h*360),s:Math.round(s*100),l:Math.round(l*100)}}
function hslToRgb(h,s,l){h/=360;s/=100;l/=100;const hue2rgb=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p};let r,g,b;if(s===0){r=g=b=l}else{const q=l<0.5?l*(1+s):l+s-l*s;const p=2*l-q;r=hue2rgb(p,q,h+1/3);g=hue2rgb(p,q,h);b=hue2rgb(p,q,h-1/3)}return {r:Math.round(r*255),g:Math.round(g*255),b:Math.round(b*255)}}
function adjustHsl(hex,{dh=0,ds=0,dl=0}){const {r,g,b}=hexToRgb(hex);let {h,s,l}=rgbToHsl(r,g,b);h=(h+dh+360)%360;s=clamp(s+ds,0,100);l=clamp(l+dl,0,100);return rgbToHex(hslToRgb(h,s,l))}
function luminance(hex){const {r,g,b}=hexToRgb(hex);const a=[r,g,b].map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2]}
function contrastRatio(hex1,hex2){const L1=luminance(hex1),L2=luminance(hex2);const lighter=Math.max(L1,L2),darker=Math.min(L1,L2);return (lighter+0.05)/(darker+0.05)}
function textOn(hex){return contrastRatio(hex,'#000000')>4.5?'#000000':'#FFFFFF'}

// Industry themes and base palettes
const THEMES = [
  { id:'festive', name:'Festive Traditional', season:['festive','wedding','any'], finish:['sheen','metallic','matte'],
    palettes:[['#D40078','#F2C200','#7B8D42','#B01C1C','#F2E7C9'],['#800000','#D89C09','#6B733C','#F2E7C9','#000000']]},
  { id:'minimal', name:'Modern Minimal (Urban Office)', season:['any'], finish:['matte','sheen'],
    palettes:[['#A8A8A8','#3E3E3E','#3A8C8C','#F7F7F0'],['#D8A7A0','#B8A9A5','#8E8D89','#FFF8EC']]},
  { id:'heritage', name:'Heritage / Handloom (Ajrakh/Kalamkari)', season:['any','festive'], finish:['matte','sheen'],
    palettes:[['#002B5B','#C04A1C','#000000','#D9C5A3','#5A1A1A'],['#004F59','#C9920E','#4A2F28','#FBF4D4']]},
  { id:'pastel', name:'Summer Pastels', season:['summer','any'], finish:['matte','sheen'],
    palettes:[['#B8F5D0','#A7D7F9','#C9B5F4','#F7C8D0'],['#F7B69B','#F7F4A8','#D9C7F8','#FFFFFF']]},
  { id:'bold', name:'Bold & High Contrast', season:['any'], finish:['sheen','matte'],
    palettes:[['#000000','#1E5CF5','#FF2F92','#CACACA'],['#047C5B','#FFD231','#0A1A4A','#FFFFFD']]},
  { id:'eu', name:'Export – EU/Netherlands Neutrals', season:['export','any'], finish:['matte','sheen'],
    palettes:[['#A7B9A8','#D9C9B3','#C76D42','#F5F2EC','#5A6E87'],['#5A6E87','#A46F55','#C7C5C5','#F5F2EC','#A7B9A8']]},
  { id:'bridal', name:'Luxury / Bridal', season:['wedding','festive','any'], finish:['metallic','sheen'],
    palettes:[['#5E0B15','#C8A951','#5A2E7A','#FAF6ED'],['#0C5C4D','#A1122A','#D2AF57','#F3E7CE']]},
  { id:'natural', name:'Indigo / Natural Dye Inspired', season:['any','festive'], finish:['matte'],
    palettes:[['#052A44','#A1352A','#BE8C07','#EFE6DA','#6D7D4D'],['#6D7D4D','#5A4636','#FAF9F3','#052A44','#BE8C07']]}
];

const ROLE_LABELS = ['Body/Base','Border/Secondary','Pallu/Accent','Blouse/Highlight','Extra 1','Extra 2'];

// Generate a palette respecting count + finish + season
function generatePalette({themeId, season, finish, count}){
  const theme = THEMES.find(t=>t.id===themeId) || THEMES[0];
  // Filter by season/finish loosely
  let options = theme.palettes.slice();
  // Seed from a base palette
  let base = options[Math.floor(Math.random()*options.length)].slice();
  // Ensure at least 'count' colors by adding tones
  while(base.length < count){
    const pick = base[Math.floor(Math.random()*base.length)];
    const variant = adjustHsl(pick,{dl:(Math.random()>0.5?8:-8), ds:(Math.random()>0.5?6:-6)});
    if(!base.includes(variant)) base.push(variant);
  }
  // If more than count, trim keeping contrast variety
  // Sort by luminance, then pick spread
  const sorted = base.map(c=>({c, L:luminance(c)})).sort((a,b)=>a.L-b.L).map(o=>o.c);
  const selected = [];
  for(let i=0;i<sorted.length;i++){
    const candidate = sorted[i];
    if(selected.length===0){selected.push(candidate);continue}
    const last = selected[selected.length-1];
    if(contrastRatio(candidate,last) >= 1.6 || selected.length<2){
      selected.push(candidate);
    }
  }
  // If still not enough, fill from remaining by max contrast to current mean
  while(selected.length < count){
    const remaining = base.filter(c=>!selected.includes(c));
    if(remaining.length===0){break}
    const meanL = selected.reduce((s,c)=>s+luminance(c),0)/selected.length;
    let best=remaining[0], bestScore=-1;
    for(const r of remaining){
      const score = Math.abs(luminance(r)-meanL);
      if(score>bestScore){best=r;bestScore=score}
    }
    selected.push(best);
  }

  // Apply finish: metallic/sheens => brighten highlight, deepen base
  if(finish==='metallic' || finish==='sheen'){
    selected[0] = adjustHsl(selected[0], {dl:-10});
    if(selected[3]) selected[3] = adjustHsl(selected[3], {dl:10, ds:-4});
  }

  // Truncate or slice to exact count
  const final = selected.slice(0,count);
  return final;
}

function usageMapping(colors){
  const map = [];
  for(let i=0;i<colors.length;i++){
    const role = ROLE_LABELS[i] || `Extra ${i-3}`;
    map.push({role, color: colors[i]});
  }
  return map;
}

function renderPalette(colors){
  const out = document.getElementById('palette-out');
  out.innerHTML = '';
  colors.forEach((hex, idx)=>{
    const card = document.createElement('div');
    card.className = 'card';

    const sw = document.createElement('div');
    sw.className = 'swatch';
    sw.style.background = hex;

    const role = document.createElement('div');
    role.className = 'role';
    role.textContent = ROLE_LABELS[idx] || `Extra ${idx-3}`;
    role.style.color = '#ffffff';

    const hexTag = document.createElement('div');
    hexTag.className = 'hex';
    const txt = textOn(hex);
    hexTag.style.color = txt;
    hexTag.style.background = txt==='#000000'? '#ffffff90':'#00000070';
    hexTag.textContent = hex.toUpperCase();

    const tools = document.createElement('div');
    tools.className = 'tools';

    const btnCopy = document.createElement('button');
    btnCopy.className = 'tool-btn';
    btnCopy.textContent = 'Copy HEX';
    btnCopy.addEventListener('click',()=>{navigator.clipboard.writeText(hex.toUpperCase())});

    const btnLock = document.createElement('button');
    btnLock.className = 'tool-btn';
    btnLock.textContent = 'Lock';
    btnLock.addEventListener('click',()=>{
      btnLock.classList.toggle('lock');
      btnLock.textContent = btnLock.classList.contains('lock') ? 'Locked' : 'Lock';
      sw.dataset.locked = btnLock.classList.contains('lock') ? '1' : '';
    });

    sw.appendChild(role);
    sw.appendChild(hexTag);
    card.appendChild(sw);
    tools.appendChild(btnCopy);
    tools.appendChild(btnLock);
    card.appendChild(tools);

    out.appendChild(card);
  });
}

function renderUsage(colors){
  const usage = usageMapping(colors);
  const out = document.getElementById('usage-out');
  out.innerHTML = '<h3>Saree Usage Plan</h3>';
  const grid = document.createElement('div');
  grid.className = 'usage-grid';
  usage.forEach(u=>{
    const item = document.createElement('div');
    item.className = 'usage-item';
    item.innerHTML = `<strong>${u.role}</strong><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${u.color};vertical-align:middle;margin-right:6px"></span><code>${u.color.toUpperCase()}</code>`;
    grid.appendChild(item);
  })
  out.appendChild(grid);
}

function currentSelections(){
  const themeId = document.getElementById('theme').value;
  const season = document.getElementById('season').value;
  const finish = document.querySelector('input[name="finish"]:checked').value;
  const count = parseInt(document.getElementById('count').value,10);
  return {themeId, season, finish, count};
}

function populateThemes(){
  const sel = document.getElementById('theme');
  THEMES.forEach(t=>{
    const opt = document.createElement('option');
    opt.value = t.id; opt.textContent = t.name; sel.appendChild(opt);
  });
}

function generateAndRender(){
  const opts = currentSelections();
  let colors = generatePalette(opts);

  // respect locks
  const out = document.getElementById('palette-out');
  const existing = Array.from(out.querySelectorAll('.swatch'));
  if(existing.length){
    existing.forEach((sw,i)=>{
      if(sw.dataset.locked==='1' && colors[i]){
        colors[i] = sw.style.backgroundColor.startsWith('rgb') ? rgbToHexInline(sw.style.backgroundColor) : colors[i];
      }
    })
  }

  renderPalette(colors);
  renderUsage(colors);
  window.__palette = colors; // save
}

function rgbToHexInline(rgb){
  // rgb(12, 34, 56)
  const m = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if(!m) return '#000000';
  return rgbToHex({r:parseInt(m[1]), g:parseInt(m[2]), b:parseInt(m[3])});
}

function exportPNG(){
  const colors = window.__palette || [];
  if(!colors.length) return;
  const canvas = document.getElementById('export-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  // bg
  ctx.fillStyle = '#0f1116';
  ctx.fillRect(0,0,W,H);
  // title
  ctx.fillStyle = '#e8ebf1';
  ctx.font = '28px Inter, system-ui, sans-serif';
  ctx.fillText('Saree Color Palette', 40, 60);
  // draw swatches
  const pad = 40; const gap = 24; const swW = (W - pad*2 - gap*(colors.length-1))/colors.length; const swH = 360;
  for(let i=0;i<colors.length;i++){
    const x = pad + i*(swW+gap); const y = 120;
    ctx.fillStyle = colors[i];
    ctx.beginPath(); ctx.roundRect(x,y,swW,swH,16); ctx.fill();
    const txt = textOn(colors[i]);
    ctx.fillStyle = txt;
    ctx.font = '16px Inter, system-ui, sans-serif';
    ctx.fillText((ROLE_LABELS[i]||'Extra').toUpperCase(), x+12, y+28);
    ctx.font = '18px ui-monospace, Menlo, monospace';
    ctx.fillText(colors[i].toUpperCase(), x+12, y+swH-16);
  }
  // footer
  const now = new Date();
  ctx.fillStyle = '#9aa3b2';
  ctx.font = '14px Inter, system-ui, sans-serif';
  ctx.fillText(`Finish: ${document.querySelector('input[name="finish"]:checked').value} · Theme: ${document.getElementById('theme').selectedOptions[0].text}`, 40, H-60);
  ctx.fillText(`Generated ${now.toLocaleString()}`, 40, H-34);

  const link = document.createElement('a');
  link.download = 'saree_palette.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function downloadJSON(){
  const data = { palette: window.__palette||[], theme: document.getElementById('theme').value, count: parseInt(document.getElementById('count').value,10)};
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'saree_palette.json'; a.click();
  URL.revokeObjectURL(url);
}

function copyAll(){
  const colors = (window.__palette||[]).map(c=>c.toUpperCase()).join(', ');
  if(colors) navigator.clipboard.writeText(colors);
}

function nudge(deltaL){
  const colors = (window.__palette||[]).map(c=>adjustHsl(c,{dl:deltaL}));
  renderPalette(colors); renderUsage(colors); window.__palette = colors;
}

// Init
window.addEventListener('DOMContentLoaded',()=>{
  populateThemes();
  document.getElementById('count').addEventListener('input', (e)=>{
    document.getElementById('count-val').textContent = e.target.value;
  });
  document.getElementById('btn-generate').addEventListener('click', generateAndRender);
  document.getElementById('btn-random').addEventListener('click', ()=>{
    const themeSel = document.getElementById('theme');
    const idx = Math.floor(Math.random()*THEMES.length);
    themeSel.selectedIndex = idx; generateAndRender();
  });
  document.getElementById('btn-export').addEventListener('click', exportPNG);
  document.getElementById('btn-download-json').addEventListener('click', downloadJSON);
  document.getElementById('btn-copy-all').addEventListener('click', copyAll);
  document.getElementById('btn-tone-up').addEventListener('click', ()=>nudge(6));
  document.getElementById('btn-tone-down').addEventListener('click', ()=>nudge(-6));
  document.getElementById('btn-github').href = 'https://pages.github.com/';

  // Default render
  document.getElementById('theme').value = 'festive';
  generateAndRender();
});
