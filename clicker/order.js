(() => {
  const palette = [
    {name:"Lime Green",hex:"#D5F05A"},{name:"Hot Pink",hex:"#F04478"},{name:"Yellow",hex:"#F5C842"},
    {name:"Mint",hex:"#B7E7E2"},{name:"Blue",hex:"#276C9E"},{name:"Black",hex:"#242323"},
    {name:"Purple",hex:"#9A69B6"},{name:"Pink",hex:"#F6A7C8"},{name:"Peach",hex:"#F5B47D"},
    {name:"Red Pink",hex:"#E83E67"},{name:"Cream",hex:"#F7F5EC"},{name:"Light Brown",hex:"#B58A50"},
    {name:"Teal",hex:"#71C6A8"}
  ];
  const $ = id => document.getElementById(id);
  let pieces = [], layout = "vertical";
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const randomColor = () => palette[Math.floor(Math.random()*palette.length)].hex;
  const colorName = hex => palette.find(c=>c.hex===hex)?.name || hex;
  function makePieces(){
    const raw=$("name").value.toUpperCase(); $("name").value=raw;
    const letters=(raw.match(/[A-Z]/g)||[]).slice(0,16);
    pieces=letters.map(letter=>({letter,outer:randomColor(),plate:randomColor(),letterColor:randomColor()}));
    render();
  }
  function renderPreview(){
    $("preview").className="connected-preview "+layout;
    $("preview").innerHTML=pieces.map(p=>`<div class="clicker-piece" style="--base:${p.outer};--plate:${p.plate};--letter:${p.letterColor}" aria-hidden="true"><span class="letter-plate"><span class="piece-letter">${escapeHtml(p.letter)}</span></span></div>`).join("");
  }
  function swatch(color,chosen,kind,index){
    const label=colorName(color);
    return `<button type="button" class="swatch ${chosen?'chosen':''}" style="background:${color}" title="${label}" aria-label="${label}" data-color="${color}" data-kind="${kind}" data-index="${index}"></button>`;
  }
  function colorGroup(title,prop,kind,p,i){return `<div class="color-group"><div class="color-title">${title}</div><div class="swatches">${palette.map(c=>swatch(c.hex,c.hex===p[prop],kind,i)).join("")}</div></div>`;}
  function renderSettings(){
    $("settings").innerHTML=pieces.map((p,i)=>`<article class="piece-settings">
      <div class="piece-head"><div class="piece-mini" style="--base:${p.outer};--plate:${p.plate};--letter:${p.letterColor}"><span class="mini-plate">${escapeHtml(p.letter)}</span></div><div><strong>Piece ${i+1} · ${escapeHtml(p.letter)}</strong><small>Customise the 3 colours below</small></div></div>
      ${colorGroup("CLICKER BASE COLOUR","outer","outer",p,i)}
      ${colorGroup("LETTER BASE COLOUR","plate","plate",p,i)}
      ${colorGroup("LETTER COLOUR","letterColor","letterColor",p,i)}
    </article>`).join("");
    $("settings").querySelectorAll("[data-color]").forEach(el=>el.addEventListener("click",()=>{pieces[Number(el.dataset.index)][el.dataset.kind]=el.dataset.color;render();}));
  }
  function renderSummary(){
    const name=pieces.map(p=>p.letter).join("");
    const detail=pieces.map((p,i)=>`${i+1}. ${p.letter} — clicker base: ${colorName(p.outer)}, letter base: ${colorName(p.plate)}, letter: ${colorName(p.letterColor)}`).join("<br>");
    $("summary").innerHTML=`<strong>Design summary</strong><br>Name: ${escapeHtml(name||"—")} · Pieces: ${pieces.length} · Quantity: ${$("quantity").value}<br>Arrangement: ${layout==="vertical"?"Vertical":"Horizontal"}<br>${detail||"Enter a name to begin."}`;
  }
  function render(){renderPreview();renderSettings();renderSummary();$("vertical").classList.toggle("active",layout==="vertical");$("horizontal").classList.toggle("active",layout==="horizontal");}
  $("name").addEventListener("input",makePieces);
  $("vertical").addEventListener("click",()=>{layout="vertical";render();});
  $("horizontal").addEventListener("click",()=>{layout="horizontal";render();});
  $("randomize").addEventListener("click",()=>{pieces=pieces.map(p=>({...p,outer:randomColor(),plate:randomColor(),letterColor:randomColor()}));render();});
  $("order").addEventListener("click",()=>{
    if(!pieces.length){alert("Please enter a name first.");return;}
    const name=pieces.map(p=>p.letter).join("");
    const design=pieces.map((p,i)=>`${i+1}. ${p.letter}: clicker base ${colorName(p.outer)}, letter base ${colorName(p.plate)}, letter ${colorName(p.letterColor)}`).join("\n");
    const message=`Hi Bingkis! I'd like to order a custom 3D letter clicker.\nName: ${name}\nArrangement: ${layout}\nQuantity: ${$("quantity").value}\nColour design:\n${design}`;
    window.open("https://wa.me/601110081999?text="+encodeURIComponent(message),"_blank");
  });
  makePieces();
})();