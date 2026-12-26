(()=>{
const colors=[
{name:"Hot Pink",hex:"#f51650"},{name:"Pastel Pink",hex:"#f49ac2"},
{name:"Peach Orange",hex:"#ff9b55"},{name:"Neon Lime",hex:"#b5f51d"},
{name:"Yellow",hex:"#ffc20a"},{name:"Mint Green",hex:"#a9e8d7"},
{name:"Black",hex:"#202020"},{name:"Red",hex:"#f12d35"},
{name:"Blue",hex:"#4b85bd"},{name:"Pale Blue",hex:"#b5d9ee"}
];
const $=id=>document.getElementById(id);let layout="vertical",parts=[];
const scene=new THREE.Scene();scene.background=new THREE.Color("#fff8f3");
const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(7,8,12);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize($("stage").clientWidth,$("stage").clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;$("stage").appendChild(renderer.domElement);
const controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,0,0);
scene.add(new THREE.HemisphereLight(0xffffff,0x8a6d54,2));
const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(5,10,8);light.castShadow=true;scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:"#fff8f3",roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.4;floor.receiveShadow=true;scene.add(floor);
function roundedShape(w,h,r,scallop=0){
 const s=new THREE.Shape(),x=-w/2,y=-h/2;
 s.moveTo(x+r,y);
 const steps=56;
 for(let i=0;i<=steps;i++){let a=-Math.PI/2+i/steps*Math.PI*2;let rr=Math.min(w,h)/2-r+scallop*Math.sin(i/steps*Math.PI*2*12);let px=Math.cos(a)*rr,py=Math.sin(a)*rr;s.lineTo(px,py);}
 s.closePath();return s;
}
function makeBase(hex){
 const shape=new THREE.Shape(),n=64,w=1.35,h=1.35;
 for(let i=0;i<=n;i++){let a=i/n*Math.PI*2;let radius=.66+.035*Math.cos(a*12);let x=Math.cos(a)*radius,y=Math.sin(a)*radius;if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);}shape.closePath();
 const g=new THREE.ExtrudeGeometry(shape,{depth:.48,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.055,bevelThickness:.045,curveSegments:8});g.center();
 const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:hex,roughness:.48,metalness:0}));mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
function roundedBox(w,h,d,r,mat){let sh=new THREE.Shape();sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);sh.lineTo(w/2,h/2-r);sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);sh.lineTo(-w/2+r,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);sh.lineTo(-w/2,-h/2+r);sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);let geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSegments:2,bevelSize:.035,bevelThickness:.025});geo.center();let m=new THREE.Mesh(geo,mat);m.castShadow=true;return m}
function clear(){scene.children.filter(x=>x.userData.part).forEach(x=>scene.remove(x));}
function rebuild(){
 clear();const name=$("name").value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,10);$("name").value=name;
 parts=Array.from(name).map((letter,i)=>({letter,base:parts[i]?.base||0,ink:parts[i]?.ink||1}));
 const controlsHtml=parts.map((p,i)=>`<div class="letterRow"><div class="letterBadge">${p.letter}</div><div><label>Piece ${i+1} · Base</label><select data-i="${i}" data-type="base">${colors.map((c,j)=>`<option value="${j}" ${j===p.base?"selected":""}>${c.name}</option>`).join("")}</select></div><div><label>Letter colour</label><select data-i="${i}" data-type="ink">${colors.map((c,j)=>`<option value="${j}" ${j===p.ink?"selected":""}>${c.name}</option>`).join("")}</select></div></div>`).join("");
 $("letterControls").innerHTML=controlsHtml||'<p>Enter letters to create your clicker.</p>';
 $("letterControls").querySelectorAll("select").forEach(el=>el.onchange=e=>{let i=+e.target.dataset.i,type=e.target.dataset.type;parts[i][type]=+e.target.value;draw();});
 draw();
}
function draw(){
 clear();const n=parts.length;if(!n){$("summary").textContent="Enter a name to preview.";return;}
 const group=new THREE.Group();group.userData.part=true;scene.add(group);
 const gap=.09,total=n*1.42+(n-1)*gap;parts.forEach((p,i)=>{
  const piece=new THREE.Group();piece.userData.part=true;
  const base=makeBase(colors[p.base].hex);piece.add(base);
  const inset=roundedBox(.91,.91,.12,.1,new THREE.MeshStandardMaterial({color:colors[p.base].hex,roughness:.35}));inset.position.z=.29;piece.add(inset);
  // Raised letter represented with extruded 3D font-like bold shape; canvas texture on a thick plaque for broad browser compatibility.
  const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;const ctx=canvas.getContext("2d");ctx.clearRect(0,0,256,256);ctx.font="900 190px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";ctx.strokeStyle=colors[p.ink].hex;ctx.lineWidth=7;ctx.strokeText(p.letter,128,132);ctx.fillStyle=colors[p.ink].hex;ctx.fillText(p.letter,128,132);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const letter=new THREE.Mesh(new THREE.PlaneGeometry(.68,.68),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.45,side:THREE.DoubleSide}));letter.position.z=.39;piece.add(letter);
  // subtle connector nub and loop tab on first letter
  if(i===0){const tab=new THREE.Mesh(new THREE.BoxGeometry(.35,.25,.18),new THREE.MeshStandardMaterial({color:colors[p.base].hex}));tab.position.set(0,.76,.0);piece.add(tab);const ring=new THREE.Mesh(new THREE.TorusGeometry(.12,.035,8,24),new THREE.MeshStandardMaterial({color:colors[p.base].hex}));ring.position.set(0,.91,.03);piece.add(ring);}
  if(layout==="vertical")piece.position.set(0,(n-1)*(.0)-i*(1.48+gap)+total/2,0);
  else piece.position.set(i*(1.48+gap)-total/2,0,0);
  group.add(piece);
 });
 group.rotation.x=-.06;
 const size=Math.max(n*1.35,2.8);camera.position.set(layout==="vertical"?6:Math.max(6,n*1.1),layout==="vertical"?Math.max(6,n*1.0):6,Math.max(9,n*1.1));controls.target.set(0,0,0);controls.update();
 $("summary").textContent=`Name: ${parts.map(p=>p.letter).join("")}\nLayout: ${layout}\nPieces: ${n}\n${parts.map((p,i)=>`${i+1}. ${p.letter} — Base: ${colors[p.base].name}, Letter: ${colors[p.ink].name}`).join("\n")}\nQuantity: ${$("quantity").value}`;
}
$("name").addEventListener("input",rebuild);$("quantity").addEventListener("change",draw);
$("vertical").onclick=()=>{layout="vertical";$("vertical").classList.add("active");$("horizontal").classList.remove("active");draw();};
$("horizontal").onclick=()=>{layout="horizontal";$("horizontal").classList.add("active");$("vertical").classList.remove("active");draw();};
$("order").onclick=()=>{
 const text=`Hi Bingkis! I want to order a custom 3D clicker.\nName: ${parts.map(p=>p.letter).join("")}\nArrangement: ${layout}\nQuantity: ${$("quantity").value}\n${parts.map((p,i)=>`Piece ${i+1} ${p.letter}: Base ${colors[p.base].name}, Letter ${colors[p.ink].name}`).join("\n")}`;
 window.open("https://wa.me/601110081999?text="+encodeURIComponent(text),"_blank");
};
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
window.addEventListener("resize",()=>{const w=$("stage").clientWidth,h=$("stage").clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);});
rebuild();
})();