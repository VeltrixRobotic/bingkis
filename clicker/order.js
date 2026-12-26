// Bingkis clicker order page. Update the WhatsApp number below to your business number (country code, no + or spaces).
const WHATSAPP_NUMBER = "601110081999";
let selectedColour = {name:"Pink",hex:"#f4a8bd"};
const preview = document.getElementById("clickerPreview");
document.querySelectorAll(".colour-option").forEach(button=>{
  button.addEventListener("click",()=>{
    document.querySelectorAll(".colour-option").forEach(b=>b.classList.remove("selected"));
    button.classList.add("selected");
    selectedColour={name:button.dataset.name,hex:button.dataset.colour};
    preview.style.setProperty("--clicker-colour",selectedColour.hex);
  });
});
const quantity=document.getElementById("quantity");
document.getElementById("minus").addEventListener("click",()=>quantity.value=Math.max(1,(parseInt(quantity.value)||1)-1));
document.getElementById("plus").addEventListener("click",()=>quantity.value=Math.min(99,(parseInt(quantity.value)||1)+1));
document.getElementById("orderForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=document.getElementById("customerName").value.trim();
  const qty=Math.max(1,parseInt(quantity.value)||1);
  const notes=document.getElementById("notes").value.trim();
  const message=`Hi Bingkis! I would like to order a custom clicker.\n\nName: ${name}\nColour: ${selectedColour.name}\nQuantity: ${qty}${notes?`\nNotes: ${notes}`:""}\n\nPlease confirm price and availability.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,"_blank");
});