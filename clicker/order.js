(() => {
  const basePalette = [
    {name:"Hot Pink",hex:"#F04478"},{name:"Neon Lime",hex:"#D5F05A"},{name:"Yellow",hex:"#F5C842"},
    {name:"Peach",hex:"#F5B47D"},{name:"Black",hex:"#242323"},{name:"Mint Green",hex:"#71C6A8"},{name:"Baby Pink",hex:"#F6A7C8"}
  ];
  const letterPalette = [
    {name:"Lime Green",hex:"#D5F05A"},{name:"Hot Pink",hex:"#F04478"},{name:"Yellow",hex:"#F5C842"},
    {name:"Mint",hex:"#B7E7E2"},{name:"Blue",hex:"#276C9E"},{name:"Black",hex:"#242323"},
    {name:"Purple",hex:"#9A69B6"},{name:"Pink",hex:"#F6A7C8"},{name:"Peach",hex:"#F5B47D"},
    {name:"Red Pink",hex:"#E83E67"},{name:"Cream",hex:"#F7F5EC"},{name:"Light Brown",hex:"#B58A50"},{name:"Teal",hex:"#71C6A8"}
  ];
  // Valid inner plate + raised letter pairs from the supplied colour-combination chart.
  const validPairs = [
    ["#D5F05A","#F04478"],["#F04478","#D5F05A"],["#F5C842","#276C9E"],["#F5C842","#F04478"],
    ["#B7E7E2","#F6A7C8"],["#276C9E","#F5C842"],["#242323","#E83E67"],["#9A69B6","#D5F05A"],
    ["#F6A7C8","#B7E7E2"],["#9A69B6","#F6A7C8"],["#F6A7C8","#F5C842"],["#D5F05A","#F6A7C8"],
    ["#F5B47D","#71C6A8"],["#F6A7C8","#9A69B6"],["#E83E67","#71C6A8"],["#9A69B6","#B7E7E2"],
    ["#E83E67","#F5C842"],["#276C9E","#B58A50"],["#F7F5EC","#D5F05A"],["#242323","#B7E7E2"]
  ];
  const $ = id => document.getElementById(id);
  let pieces = [], layout = "vertical";
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pick = arr => arr[Math.floor(Math.random()*arr.length)].hex;
  const colorName = hex => [...basePalette,...letterPalette].find(c=>c.hex===hex)?.name || hex;
  const validLettersForPlate = plate => [...new Set(validPairs.filter(pair=>pair[0]===plate).map(pair=>pair[1]))];
  const validPlatesForLetter = letter => [...new Set(validPairs.filter(pair=>pair[1]===letter).map(pair=>pair[0]))];
  function randomValidPair(){const pair=validPairs[Math.floor(Math.random()*validPairs.length)];return {plate:pair[0],letterColor:pair[1]};}
  function makePieces(){
    const raw=$("name").value.toUpperCase(); $("name").value=raw;
    const letters=(raw.match(/[A-Z]/g)||[]).slice(0,16);
    pieces=letters.map(letter=>{const pair=randomValidPair();return {letter,outer:pick(basePalette),...pair};});
    render();
  }
  function renderPreview(){
    $("preview").className="connected-preview "+layout;
    $("preview").innerHTML=pieces.map(p=>`<div class="clicker-piece" style="--base:${p.outer};--plate:${p.plate};--letter:${p.letterColor}" aria-hidden="true"><span class="letter-plate"><span class="piece-letter">${escapeHtml(p.letter)}</span></span></div>`).join("");
  }
  function swatch(color,chosen,kind,index,disabled=false){
    const label=colorName(color);
    return `<button type="button" class="swatch ${chosen?'chosen':''}" style="background:${color}" title="${label}" aria-label="${label}" data-color="${color}" data-kind="${kind}" data-index="${index}" ${disabled?'disabled':''}></button>`;
  }
  function colorGroup(title,prop,kind,p,i,colors){return `<div class="color-group"><div class="color-title">${title}</div><div class="swatches">${colors.map(c=>swatch(c.hex,c.hex===p[prop],kind,i)).join("")}</div></div>`;}
  function renderSettings(){
    $("settings").innerHTML=pieces.map((p,i)=>{
      const allowedLetters=validLettersForPlate(p.plate), allowedPlates=validPlatesForLetter(p.letterColor);
      return `<article class="piece-settings"><div class="piece-head"><div class="piece-mini" style="--base:${p.outer};--plate:${p.plate};--letter:${p.letterColor}"><span class="mini-plate">${escapeHtml(p.letter)}</span></div><div><strong>Piece ${i+1} · ${escapeHtml(p.letter)}</strong><small>Choose the 3 colours independently, using valid combinations</small></div></div>
      ${colorGroup("CLICKER BASE COLOUR","outer","outer",p,i,basePalette)}
      <div class="color-group"><div class="color-title">LETTER BASE COLOUR · compatible options only</div><div class="swatches">${letterPalette.map(c=>swatch(c.hex,c.hex===p.plate,"plate",i,!allowedLetters.includes(c.hex))).join("")}</div></div>
      <div class="color-group"><div class="color-title">LETTER COLOUR · compatible options only</div><div class="swatches">${letterPalette.map(c=>swatch(c.hex,c.hex===p.letterColor,"letterColor",i,!validPairs.some(pair=>pair[0]===p.plate&&pair[1]===c.hex))).join("")}</div></div>
      </article>`;
    }).join("");
    $("settings").querySelectorAll("[data-color]").forEach(el=>el.addEventListener("click",()=>{
      const p=pieces[Number(el.dataset.index)], kind=el.dataset.kind, color=el.dataset.color;
      if(kind==="plate") {p.plate=color; if(!validLettersForPlate(color).includes(p.letterColor)) p.letterColor=pick(validLettersForPlate(color).map(hex=>({hex})));}
      else if(kind==="letterColor") {p.letterColor=color; if(!validPlatesForLetter(color).includes(p.plate)) p.plate=pick(validPlatesForLetter(color).map(hex=>({hex})));}
      else p.outer=color;
      render();
    }));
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
  $("quantity").addEventListener("change",renderSummary);
  $("randomize").addEventListener("click",()=>{pieces=pieces.map(p=>{const pair=randomValidPair();return {...p,outer:pick(basePalette),...pair};});render();});
  $("order").addEventListener("click",()=>{
    if(!pieces.length){alert("Please enter a name first.");return;}
    const name=pieces.map(p=>p.letter).join("");
    const design=pieces.map((p,i)=>`${i+1}. ${p.letter}: clicker base ${colorName(p.outer)}, letter base ${colorName(p.plate)}, letter ${colorName(p.letterColor)}`).join("\n");
    const message=`Hi Bingkis! I'd like to order a custom 3D letter clicker.\nName: ${name}\nArrangement: ${layout}\nQuantity: ${$("quantity").value}\nColour design:\n${design}`;
    window.open("https://wa.me/601110081999?text="+encodeURIComponent(message),"_blank");
  });
  makePieces();
})();