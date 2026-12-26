(() => {
  // Fixed base-to-letter combinations inferred from the supplied product photo.
  // Update this list if your stock combinations change.
  const combos = [
    ["Lime Green","#D5F05A","#F04478"], ["Hot Pink","#F04478","#D5F05A"],
    ["Yellow","#F5C842","#3E8EBB"], ["Yellow","#F5C842","#F04478"],
    ["Mint","#B7E7E2","#F49BC1"], ["Blue","#276C9E","#F5C842"],
    ["Black","#242323","#F04478"], ["Purple","#9A69B6","#D5F05A"],
    ["Pink","#F6A7C8","#B7E7E2"], ["Purple","#9A69B6","#FCE1E8"],
    ["Pink","#F6A7C8","#B58A50"], ["Lime Green","#D5F05A","#F6A7C8"],
    ["Peach","#F5B47D","#71C6A8"], ["Pink","#F6A7C8","#9A69B6"],
    ["Red Pink","#E83E67","#71C6A8"], ["Purple","#9A69B6","#B7E7E2"],
    ["Red Pink","#E83E67","#F5C842"], ["Blue","#276C9E","#B58A50"],
    ["White","#F7F5EC","#D5F05A"], ["Black","#242323","#B7E7E2"],
    ["Blue","#276C9E","#F5C842"], ["Pink","#F04478","#B58A50"]
  ];
  const baseColors = [...new Set(combos.map(c => c[1]))];
  const $ = id => document.getElementById(id);
  let pieces = [], selected = 0, layout = "vertical";

  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const validLettersForBase = base => [...new Set(combos.filter(c => c[1] === base).map(c => c[2]))];
  const comboOptions = base => combos.filter(c => c[1] === base);
  function randomCombo(){return combos[Math.floor(Math.random()*combos.length)];}
  function makePieces(){
    const letters = ($("name").value.toUpperCase().match(/[A-Z]/g)||[]).slice(0,16);
    $("name").value = $("name").value.toUpperCase();
    pieces = letters.map(letter => {const c=randomCombo();return {letter,base:c[1],letterColor:c[2]};});
    selected=Math.max(0,Math.min(selected,pieces.length-1));
    render();
  }
  function renderPreview(){
    $("preview").className="connected-preview "+layout;
    $("preview").innerHTML=pieces.map((p,i)=>`<button class="clicker-piece ${i===selected?'selected':''}" style="--base:${p.base};--letter:${p.letterColor}" data-piece="${i}" title="Customize ${p.letter}" aria-label="Customize letter ${p.letter}"><span class="piece-letter">${escapeHtml(p.letter)}</span></button>`).join("");
    $("preview").querySelectorAll("[data-piece]").forEach(b=>b.addEventListener("click",()=>{selected=Number(b.dataset.piece);render();}));
  }
  function swatch(color,chosen,disabled,kind,index){
    const label=colorName(color);
    return `<button type="button" class="swatch ${chosen?'chosen':''}" style="background:${color}" title="${label}" aria-label="${label}" ${disabled?'disabled':''} data-color="${color}" data-kind="${kind}" data-index="${index}"></button>`;
  }
  function colorName(hex){return combos.find(c=>c[1]===hex||c[2]===hex)?.[0]||hex;}
  function renderSettings(){
    $("settings").innerHTML=pieces.map((p,i)=>{
      const letters=validLettersForBase(p.base);
      return `<article class="piece-settings ${i===selected?'active':''}" data-select="${i}">
        <div class="piece-head"><div class="piece-mini" style="--base:${p.base};--letter:${p.letterColor};background:${p.base};color:${p.letterColor}">${escapeHtml(p.letter)}</div><div><strong>Piece ${i+1} · ${escapeHtml(p.letter)}</strong><small>Tap to select this piece</small></div></div>
        <div class="color-group"><div class="color-title">BASE COLOUR</div><div class="swatches">${baseColors.map(c=>swatch(c,c===p.base,false,'base',i)).join('')}</div></div>
        <div class="color-group"><div class="color-title">LETTER COLOUR · valid combinations only</div><div class="swatches">${[...new Set(combos.map(c=>c[2]))].map(c=>swatch(c,c===p.letterColor,!letters.includes(c),'letter',i)).join('')}</div></div>
      </article>`;
    }).join("");
    $("settings").querySelectorAll("[data-select]").forEach(el=>el.addEventListener("click",e=>{if(e.target.closest(".swatch"))return;selected=Number(el.dataset.select);render();}));
    $("settings").querySelectorAll("[data-color]").forEach(el=>el.addEventListener("click",()=>{
      const i=Number(el.dataset.index),kind=el.dataset.kind,color=el.dataset.color;
      if(kind==="base"){const options=comboOptions(color);pieces[i].base=color;if(!options.some(c=>c[2]===pieces[i].letterColor))pieces[i].letterColor=options[Math.floor(Math.random()*options.length)][2];}
      else if(validLettersForBase(pieces[i].base).includes(color))pieces[i].letterColor=color;
      selected=i;render();
    }));
  }
  function renderSummary(){
    const name=pieces.map(p=>p.letter).join("");
    const detail=pieces.map((p,i)=>`${i+1}. ${p.letter} — base ${colorName(p.base)}, letter ${colorName(p.letterColor)}`).join("<br>");
    $("summary").innerHTML=`<strong>Design summary</strong><br>Name: ${escapeHtml(name||"—")} · Pieces: ${pieces.length} · Quantity: ${$("quantity").value}<br>Arrangement: ${layout==="vertical"?"Vertical":"Horizontal"}<br>${detail||"Enter a name to begin."}`;
  }
  function render(){renderPreview();renderSettings();renderSummary();$("vertical").classList.toggle("active",layout==="vertical");$("horizontal").classList.toggle("active",layout==="horizontal");}
  $("name").addEventListener("input",makePieces);
  $("vertical").addEventListener("click",()=>{layout="vertical";render();});
  $("horizontal").addEventListener("click",()=>{layout="horizontal";render();});
  $("randomize").addEventListener("click",()=>{pieces=pieces.map(p=>{const c=randomCombo();return {...p,base:c[1],letterColor:c[2]};});render();});
  $("order").addEventListener("click",()=>{
    if(!pieces.length){alert("Please enter a name first.");return;}
    const name=pieces.map(p=>p.letter).join("");
    const text=`Hi Bingkis! I'd like to order a custom 3D letter clicker.%0AName: ${encodeURIComponent(name)}%0AArrangement: ${encodeURIComponent(layout)}%0AQuantity: ${encodeURIComponent($("quantity").value)}%0AColour design:%0A${encodeURIComponent(pieces.map((p,i)=>`${i+1}. ${p.letter}: base ${colorName(p.base)}, letter ${colorName(p.letterColor)}`).join("\n"))}%0APreview: ${encodeURIComponent(name+" — "+layout)}`;
    window.open("https://wa.me/601110081999?text="+text,"_blank");
  });
  makePieces();
})();