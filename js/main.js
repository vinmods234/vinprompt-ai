// main.js - shared utilities for VinPrompts (with previews & embed)

function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function escapeAttr(s){ return String(s).replace(/"/g,'&quot;'); }
function truncate(s,len=120){ return s.length>len? s.slice(0,len-1)+'…': s; }

async function fetchPrompts(){
  try{
    const r = await fetch('data/prompts.json', {cache:'no-store'});
    if(!r.ok) throw new Error('Failed to fetch prompts');
    const data = await r.json();
    return data.map(p => ({...p, category: Array.isArray(p.category)?p.category:[p.category]}));
  }catch(e){
    console.warn('Could not load prompts.json, using fallback', e);
    return [
      {id:1,title:'Cinematic Neon City',text:'ultra-detailed cyberpunk city at night, neon reflections, fog, volumetric lighting --v5',category:['cinematic','neon'], preview:'assets/previews/p1.svg'},
      {id:2,title:'3D Metallic Robot',text:'high-poly 3D render of a futuristic robot, chrome metal, rim lighting --ar 3:4',category:['3d','metallic'], preview:'assets/previews/p2.svg'},
      {id:3,title:'Dreamy Fantasy Landscape',text:'epic fantasy valley with waterfalls, floating islands, painterly, wide-angle --v5',category:['fantasy','landscape'], preview:'assets/previews/p3.svg'},
      {id:4,title:'Neon Portrait',text:'portrait of a woman with neon face paint, cinematic rim light, shallow depth of field --ar 2:3',category:['portrait','neon'], preview:'assets/previews/p4.svg'}
    ];
  }
}

function renderGrid(prompts, containerId='grid'){
  const grid = document.getElementById(containerId);
  if(!grid) return;
  grid.innerHTML = '';
  if(prompts.length === 0){ grid.innerHTML = '<div class="muted">No prompts found.</div>'; return; }
  prompts.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'prompt-card';
    card.innerHTML = `<img class="preview" src="${escapeAttr(p.preview||'assets/previews/p1.svg')}" alt="preview">
                      <h4>${escapeHtml(p.title)}</h4>
                      <p class="muted">${escapeHtml((p.category||[]).join(', '))}</p>
                      <p class="prompt-text">${escapeHtml(p.text)}</p>
                      <div class="card-actions">
                        <button class="btn btn-small copy-btn" data-text="${escapeAttr(p.text)}">Copy</button>
                        <button class="btn btn-small btn-ghost" onclick="showExample(this)">Example</button>
                      </div>`;
    grid.appendChild(card);
  });
  wireCopyButtons(grid);
}

function wireCopyButtons(container){
  container.querySelectorAll('.copy-btn').forEach(btn=>{
    btn.onclick = async function(){
      const text = this.dataset.text || '';
      try{
        await navigator.clipboard.writeText(text);
        const prev = this.textContent;
        this.textContent = 'Copied!';
        setTimeout(()=> this.textContent = prev, 1200);
      }catch(e){ alert('Copy failed — select and copy manually.'); }
    };
  });
}

function showExample(btn){
  alert('Preview images are placeholders. Later we can add real generated previews or sample renders.');
}

function uniqueCategories(prompts){
  const s = new Set();
  prompts.forEach(p => p.category.forEach(c => s.add(c)));
  return Array.from(s).sort();
}

function renderCategoryOptions(prompts){
  const sel = document.getElementById('categorySelect');
  if(!sel) return;
  const cats = uniqueCategories(prompts);
  sel.innerHTML = '<option value="">All Categories</option>' + cats.map(c=>`<option value="${c}">${c}</option>`).join('');
}

function renderFilters(prompts){
  const f = document.getElementById('filters');
  if(!f) return;
  const cats = uniqueCategories(prompts);
  f.innerHTML = cats.map(c=>`<button class="btn btn-small" onclick="applyFilter('${c}')">${c}</button>`).join(' ');
}

function applyFilter(cat){
  const q = document.getElementById('search') ? document.getElementById('search').value.trim().toLowerCase() : '';
  const items = filterPrompts(window.allPrompts || [], q, cat);
  renderGrid(items);
}

function filterPrompts(list, q='', cat=''){
  q = (q||'').toLowerCase();
  return list.filter(p=>{
    const hay = (p.title + ' ' + p.text + ' ' + (p.category||[]).join(' ')).toLowerCase();
    const catMatch = !cat || (p.category||[]).map(x=>x.toLowerCase()).includes(cat.toLowerCase());
    return catMatch && hay.includes(q);
  });
}