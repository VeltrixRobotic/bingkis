const baseColors=[
{name:"Black",hex:"#292929"},{name:"White",hex:"#f5f1e8"},{name:"Red",hex:"#ed3b43"},{name:"Pink",hex:"#f45b91"},
{name:"Baby Pink",hex:"#f6b8cf"},{name:"Blue",hex:"#6096d4"},{name:"Light Blue",hex:"#a9d7e9"},{name:"Mint",hex:"#a7e4d5"},
{name:"Green",hex:"#55b86c"},{name:"Yellow",hex:"#f5d34d"},{name:"Orange",hex:"#f39a50"},{name:"Purple",hex:"#9b75c9"}
];
const letterColors=baseColors;
const nameInput=document.getElementById('name'),preview=document.getElementById('preview'),settings=document.getElementById('settings');
let layout='vertical',items=[];
function contrast(hex){let c=hex.replace('#','');let r=parseInt(c.substr(0,2),16),g=parseInt(c.substr(2,2),16),b=parseInt(c.substr(4,2),16);return (r*299+g*587+b*114)/1000>155?'#222':'#fff'}
function makeItems(){let name=nameInput.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);if(nameInput.value!==name)nameInput.value=name;
items=Array.from(name).map((letter,i)=>items[i]||{letter,base:'#292929',ink:'#f5f1e8'});items.forEach((it,i)=>it.letter=name[i]);document.getElementById('count').value=items.length+' letters';render()}
function swatches(colors,which,index){return `<div class="color-row"><span class="color-label">${which==='base'?'Base colour':'Letter colour'}</span>${colors.map(c=>`<button class="swatch ${items[index][which==='base'?'base':'ink']===c.hex?'selected':''}" title="${c.name}" aria-label="${c.name}" style="background:${c.hex}" data-index="${index}" data-which="${which}" data-color="${c.hex}"></button>`).join('')}</div>`}
function render(){preview.className='finished '+layout;preview.innerHTML=items.map((it,i)=>`<div class="piece" style="background:${it.base};border-color:${it.base}"><div class="face" style="background:${it.base};color:${it.ink}">${it.letter}</div></div>${i<items.length-1?'<div class="join"></div>':''}`).join('');
settings.innerHTML=items.map((it,i)=>`<div class="letter-box"><div class="letter-head"><div class="mini" style="background:${it.base};color:${it.ink}">${it.letter}</div><span>Letter ${i+1} — ${it.letter}</span></div>${swatches(baseColors,'base',i)}${swatches(letterColors,'ink',i)}</div>`).join('');
settings.querySelectorAll('.swatch').forEach(btn=>btn.addEventListener('click',()=>{let i=+btn.dataset.index,which=btn.dataset.which==='base'?'base':'ink';items[i][which]=btn.dataset.color;render()} )}
nameInput.addEventListener('input',makeItems);document.getElementById('vertical').onclick=()=>{layout='vertical';toggle();render()};document.getElementById('horizontal').onclick=()=>{layout='horizontal';toggle();render()};
function toggle(){document.getElementById('vertical').classList.toggle('active',layout==='vertical');document.getElementById('horizontal').classList.toggle('active',layout==='horizontal')}
document.getElementById('order').onclick=()=>{if(!items.length){alert('Please enter a name first.');return}let msg=`Hi Bingkis! I would like to order a custom 3D clicker.%0AName: ${items.map(x=>x.letter).join('')}%0AArrangement: ${layout}%0AQuantity: ${document.getElementById('qty').value}%0AColours:%0A${items.map((x,i)=>`${i+1}. ${x.letter} — Base ${baseColors.find(c=>c.hex===x.base)?.name||x.base}, Letter ${letterColors.find(c=>c.hex===x.ink)?.name||x.ink}`).join('%0A')}`;window.open('https://wa.me/601110081999?text='+msg,'_blank')};
makeItems();