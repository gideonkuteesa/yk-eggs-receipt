const $ = id => document.getElementById(id);
const STORE = "yk-eggs-receipts-v1";
let receipts = loadReceipts();
let deferredInstall = null;
const money = n => "UGX " + Math.round(Number(n)||0).toLocaleString("en-UG");
const today = () => new Date().toISOString().slice(0,10);
function loadReceipts(){try{return JSON.parse(localStorage.getItem(STORE)||"[]")}catch{return []}}
function persist(){localStorage.setItem(STORE,JSON.stringify(receipts));updateHistory()}
function nextNumber(){const max=receipts.reduce((m,r)=>Math.max(m,Number((r.number||"").split("-").pop())||0),0);return "YK-"+String(max+1).padStart(4,"0")}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
function addItem(desc="",qty=1,price=0){const row=document.createElement("div");row.className="item-row";row.innerHTML=`<input class="desc" aria-label="Item description" placeholder="e.g. Eggs - trays"><input class="qty" aria-label="Quantity" type="number" min="0" step="any" value="${qty}"><input class="price" aria-label="Unit price" type="number" min="0" step="1" value="${price}" placeholder="0"><div class="item-amount">UGX 0</div><button type="button" class="remove-item" aria-label="Remove item">×</button>`;row.querySelector(".desc").value=desc;row.querySelectorAll("input").forEach(i=>i.addEventListener("input",calculate));row.querySelector(".remove-item").addEventListener("click",()=>{if($("items").children.length>1)row.remove();else{row.querySelector(".desc").value="";row.querySelector(".qty").value=1;row.querySelector(".price").value=0}calculate()});$("items").append(row);calculate()}
function calculate(){let subtotal=0;document.querySelectorAll(".item-row").forEach(r=>{const amount=(Number(r.querySelector(".qty").value)||0)*(Number(r.querySelector(".price").value)||0);subtotal+=amount;r.querySelector(".item-amount").textContent=money(amount)});const total=Math.max(0,subtotal-(Number($("discount").value)||0));const received=$("received").value===""?total:Number($("received").value);$("subtotal").textContent=money(subtotal);$("grandTotal").textContent=money(total);$("balance").textContent=money(Math.max(0,total-received))}
function resetForm(){ $("receiptForm").reset();$("date").value=today();$("items").innerHTML="";addItem("Eggs - trays",1,0);$("receiptNo").textContent=nextNumber();calculate()}
function showTab(tab){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));$("newPanel").hidden=tab!=="new";$("historyPanel").hidden=tab!=="history";if(tab==="history")updateHistory()}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
$("addItem").addEventListener("click",()=>addItem());
$("discount").addEventListener("input",calculate);$("received").addEventListener("input",calculate);
$("newFromHistory").addEventListener("click",()=>{resetForm();showTab("new")});
$("receiptForm").addEventListener("reset",()=>setTimeout(resetForm,0));
$("receiptForm").addEventListener("submit",e=>{e.preventDefault();const items=[...document.querySelectorAll(".item-row")].map(r=>({description:r.querySelector(".desc").value.trim(),qty:Number(r.querySelector(".qty").value)||0,price:Number(r.querySelector(".price").value)||0})).filter(i=>i.description&&i.qty>0);if(!items.length){toast("Add at least one item with a quantity.");return}const subtotal=items.reduce((s,i)=>s+i.qty*i.price,0),discount=Number($("discount").value)||0,total=Math.max(0,subtotal-discount),received=$("received").value===""?total:Number($("received").value);const receipt={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),number:$("receiptNo").textContent,date:$("date").value,customer:$("customer").value.trim()||"Walk-in customer",phone:$("customerPhone").value.trim(),payment:$("payment").value,reference:$("reference").value.trim(),items,subtotal,discount,total,received,balance:Math.max(0,total-received),notes:$("notes").value.trim(),created:Date.now()};receipts.unshift(receipt);persist();toast("Receipt saved successfully.");printReceipt(receipt);resetForm()});
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function printReceipt(r){const w=window.open("","_blank","width=480,height=720");if(!w){toast("Allow pop-ups to print the receipt.");return}const rows=r.items.map(i=>`<tr><td>${escapeHtml(i.description)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.qty*i.price)}</td></tr>`).join("");w.document.write(`<!doctype html><html><head><title>${r.number} - YK Eggs</title><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{font:13px Arial,sans-serif;color:#17251f;margin:0;padding:28px;max-width:700px;margin:auto}.head{text-align:center;border-bottom:2px solid #c6a45b;padding-bottom:16px}.head h1{letter-spacing:3px;margin:0 0 5px;font-size:22px}.head p{margin:4px;color:#56635a;font-size:11px}.meta{display:flex;justify-content:space-between;margin:18px 0;font-size:12px;gap:10px}.meta div{line-height:1.8}table{width:100%;border-collapse:collapse;font-size:11px}th{text-align:left;color:#68736b;border-bottom:1px solid #ccc;padding:9px 4px}td{padding:10px 4px;border-bottom:1px solid #eee}td:last-child,th:last-child{text-align:right}.summary{width:230px;margin:16px 0 0 auto}.sum{display:flex;justify-content:space-between;padding:6px 0;font-size:12px}.grand{font-weight:bold;font-size:15px;border-top:1px solid #aaa;padding-top:10px}.note{margin-top:20px;font-size:11px;color:#667269}.thanks{text-align:center;border-top:1px solid #ddd;margin-top:28px;padding-top:15px;font-weight:bold;color:#31513f}@media print{body{padding:10mm}}</style></head><body><div class="head"><h1>YK EGGS</h1><p>Entebbe, Abaita Ababiri</p><p>Tel: +256 709 415 329</p><p><b>OFFICIAL SALES RECEIPT</b></p></div><div class="meta"><div><b>Receipt:</b> ${escapeHtml(r.number)}<br><b>Date:</b> ${escapeHtml(r.date)}<br><b>Customer:</b> ${escapeHtml(r.customer)}</div><div><b>Phone:</b> ${escapeHtml(r.phone||"—")}<br><b>Payment:</b> ${escapeHtml(r.payment)}<br><b>Reference:</b> ${escapeHtml(r.reference||"—")}</div></div><table><thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table><div class="summary"><div class="sum"><span>Subtotal</span><b>${money(r.subtotal)}</b></div><div class="sum"><span>Discount</span><b>${money(r.discount)}</b></div><div class="sum grand"><span>Total</span><b>${money(r.total)}</b></div><div class="sum"><span>Amount received</span><b>${money(r.received)}</b></div><div class="sum"><span>Balance due</span><b>${money(r.balance)}</b></div></div>${r.notes?`<div class="note"><b>Note:</b> ${escapeHtml(r.notes)}</div>`:""}<div class="thanks">Thank you for doing business with YK Eggs!</div><script>window.onload=()=>window.print();</script></body></html>`);w.document.close()}
function updateHistory(){const q=($("searchHistory")?.value||"").toLowerCase();const filtered=receipts.filter(r=>(r.number+" "+r.customer+" "+r.phone).toLowerCase().includes(q));$("historyCount").textContent=receipts.length;$("historySummary").textContent=`${receipts.length} receipt${receipts.length===1?"":"s"} saved`;$("emptyHistory").hidden=filtered.length>0;$("historyList").innerHTML=filtered.map(r=>`<article class="history-item"><div class="history-icon">🧾</div><div class="history-main"><strong>${escapeHtml(r.number)} · ${escapeHtml(r.customer)}</strong><small>${escapeHtml(r.date)} · ${r.items.length} item line${r.items.length===1?"":"s"} · ${escapeHtml(r.payment)}</small></div><div class="history-amount">${money(r.total)}<small>${r.balance>0?"Balance: "+money(r.balance):"Paid"}</small></div><div class="history-actions"><button class="icon-btn" data-action="share" data-id="${r.id}">Share</button><button class="icon-btn" data-action="print" data-id="${r.id}">Print</button><button class="icon-btn delete" data-action="delete" data-id="${r.id}">Delete</button></div></article>`).join("")}

// Build a lightweight PDF locally so receipts can be shared as an actual PDF attachment.
function pdfSafe(value){return String(value??"").normalize("NFKD").replace(/[^\x20-\x7E]/g,"?").replace(/([\\()])/g,"\\$1")}
function makePdfBlob(r){
  const lines=["YK EGGS","Entebbe, Abaita Ababiri","Tel: +256 709 415 329","OFFICIAL SALES RECEIPT","",`Receipt: ${r.number}    Date: ${r.date}`,`Customer: ${r.customer}`,`Phone: ${r.phone||"-"}`,`Payment: ${r.payment}`,`Reference: ${r.reference||"-"}`,"","ITEM                         QTY       UNIT PRICE         AMOUNT","---------------------------------------------------------------"];
  r.items.forEach(i=>lines.push(`${i.description}     ${i.qty}       ${money(i.price)}       ${money(i.qty*i.price)}`));
  lines.push("---------------------------------------------------------------",`Subtotal: ${money(r.subtotal)}`,`Discount: ${money(r.discount)}`,`TOTAL: ${money(r.total)}`,`Amount received: ${money(r.received)}`,`Balance due: ${money(r.balance)}`);
  if(r.notes)lines.push("",`Note: ${r.notes}`);
  lines.push("","Thank you for doing business with YK Eggs!");
  const commands=["BT","/F1 10 Tf","50 790 Td"];
  lines.forEach((line,index)=>{if(index)commands.push("0 -17 Td");commands.push(`(${pdfSafe(line)}) Tj`)});
  commands.push("ET");
  const stream=commands.join("\n");
  const objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];
  let pdf="%PDF-1.4\n", offsets=[0];
  objects.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`});
  const xref=pdf.length;pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(off=>pdf+=`${String(off).padStart(10,"0")} 00000 n \n`);
  pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf],{type:"application/pdf"});
}
function receiptShareText(r){return [`YK EGGS - SALES RECEIPT`,`Receipt: ${r.number}`,`Date: ${r.date}`,`Customer: ${r.customer}`,"",...r.items.map(i=>`${i.description}: ${i.qty} x ${money(i.price)} = ${money(i.qty*i.price)}`),"",`Subtotal: ${money(r.subtotal)}`,`Discount: ${money(r.discount)}`,`TOTAL: ${money(r.total)}`,`Received: ${money(r.received)}`,`Balance due: ${money(r.balance)}`,"", "Thank you for doing business with YK Eggs!"].join("\n")}
async function shareReceipt(r){
  const blob=makePdfBlob(r), filename=`${r.number}-YK-Eggs-Receipt.pdf`, file=new File([blob],filename,{type:"application/pdf"}), text=receiptShareText(r);
  try{
    if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({title:`YK Eggs receipt ${r.number}`,text:"Thank you for your purchase. Your receipt is attached.",files:[file]});
      toast("Receipt shared successfully.");return;
    }
  }catch(err){if(err && err.name==="AbortError")return;}
  // Fallback: save the PDF and open WhatsApp with the receipt details ready to send.
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  const wa=`https://wa.me/?text=${encodeURIComponent(text+"\\n\\nPDF receipt downloaded separately: "+filename)}`;
  window.open(wa,"_blank","noopener,noreferrer");
  toast("PDF downloaded. WhatsApp opened with receipt details.");
}

$("searchHistory").addEventListener("input",updateHistory);
$("historyList").addEventListener("click",e=>{const b=e.target.closest("button[data-action]");if(!b)return;const r=receipts.find(x=>x.id===b.dataset.id);if(!r)return;if(b.dataset.action==="print")printReceipt(r);else if(confirm(`Delete receipt ${r.number}? This cannot be undone.`)){receipts=receipts.filter(x=>x.id!==r.id);persist();toast("Receipt deleted.")}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
$("date").value=today();addItem("Eggs - trays",1,0);$("receiptNo").textContent=nextNumber();updateHistory();
