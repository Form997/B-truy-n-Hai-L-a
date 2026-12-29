"use strict";
const $=id=>document.getElementById(id);
const statuses={pending:"○",revise:"△",checked:"✓"};
const format="hai-lua/review-1";
const example={format,parts:[
  {title:"Thử giọng kể",role:"Người kể",text:"Đoạn thử do phòng đọc soạn riêng.\n\nSáng nay, gió lùa qua khe cửa. Ngoài sân, nắng vừa chạm tới chiếc xuồng cũ."},
  {title:"Thử lời thoại",role:"Người bạn",text:"Mình đọc lại câu này một lần nữa nghen. Lần này, ngắt nhẹ ở dấu phẩy."}
]};
function parseBook(source,name) {
  const raw=name.toLowerCase().endsWith(".txt")?
    {parts:[{title:name,text:source}]}:JSON.parse(source);
  const rows=Array.isArray(raw)?raw:raw.parts;
  if (!Array.isArray(rows)||!rows.length||rows.length>1500) throw Error("Cần từ 1 đến 1.500 phần.");
  if(raw.format && raw.format!==format)throw Error("Phiên bản JSON chưa hỗ trợ.");
  const ids=new Set();
  return rows.map((value,i)=>{
    const p=typeof value==="string"?{text:value}:value;
    if(!p||typeof p.text!=="string"||!p.text.trim())throw Error("Thiếu lời ở phần "+(i+1));
    const id=String(p.id??i+1);
    const status=p.status??"pending";
    if(ids.has(id)||!id.trim()||typeof status!=="string"||!Object.hasOwn(statuses,status))
      throw Error("Trùng mã hoặc trạng thái sai ở phần "+(i+1));
    ids.add(id);
    const title=p.title??"Phần "+(i+1), role=p.role??"", note=p.note??"";
    if(typeof title!=="string"||typeof role!=="string"||typeof note!=="string"||role.length>100||note.length>5000)
      throw Error("Kiểm tra tiêu đề, vai và ghi chú ở phần "+(i+1));
    return {id,title,role,text:p.text,note,status};
  });
}
let book=parseBook(JSON.stringify(example),"demo.json"),index=0,dirty=false,epoch=0,request=0;
const recordings=new Map(),tts=window.speechSynthesis;
let voices=[];
const message=text=>{$("message").textContent=text;};
const plain=s=>s.normalize("NFD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
function list(){
  const q=plain($("search").value.trim()),state=$("filter").value;
  const nav=$("parts");nav.replaceChildren();
  let done=0;
  book.forEach((p,i)=>{
    if(p.status==="checked")done++;
    if((state&&p.status!==state)||(q&&!plain([p.title,p.role,p.text,p.note].join(" ")).includes(q)))return;
    const button=document.createElement("button");
    button.textContent=statuses[p.status]+" "+(i+1)+" · "+p.title;
    button.setAttribute("aria-current",String(i===index));
    button.onclick=()=>show(i);
    nav.append(button);
  });
  $("counts").textContent=done+" / "+book.length+" đã đối chiếu · "+nav.childElementCount+" kết quả";
}
function stop(){
  ++epoch;
  if(tts)tts.cancel();
  $("player").pause();
}
function audioTrack(){
  const entry=recordings.get(index);
  const player=$("player");
  player.removeAttribute("src");
  if(entry)player.src=entry.url;
  player.load();
  $("track").textContent=entry?entry.name:"Chưa chọn bản thu cho phần này.";
}
function show(i){
  stop();index=i;const p=book[i];
  $("badge").textContent="PHẦN "+(i+1)+" / "+book.length;
  $("title").textContent=p.title;$("copy").textContent=p.text;$("copy").scrollTop=0;
  for(const key of ["note","status","role"])$(key).value=p[key];
  $("back").disabled=i===0;$("next").disabled=i===book.length-1;
  audioTrack();list();
  const active=$("parts").querySelector('[aria-current="true"]');
  if(active)$("parts").scrollTop=active.offsetTop-active.parentElement.offsetTop;
}
$("back").onclick=()=>show(index-1);
$("next").onclick=()=>show(index+1);
for(const key of ["note","role","status"])$(key).oninput=()=>{
  book[index][key]=$(key).value;dirty=true;list();message("Có thay đổi. Tải bản duyệt trước khi đóng trang.");
};
$("search").oninput=list;$("filter").onchange=list;
$("open").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";
  if(!file)return;
  const ticket=++request;
  try{
    if(file.size>12*1024*1024)throw Error("Tệp lớn hơn 12 MiB.");
    const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    if(ticket!==request)return;
    const next=parseBook(text,file.name);
    if((dirty||recordings.size)&&!confirm("Mở bản mới sẽ bỏ các chỉnh sửa và bản thu trong phiên hiện tại. Tiếp tục?"))return;
    stop();for(const entry of recordings.values())URL.revokeObjectURL(entry.url);
    recordings.clear();book=next;dirty=false;$("search").value=$("filter").value="";
    show(0);message("Đã mở "+file.name+" · "+book.length+" phần. Nội dung chỉ được xử lý trên thiết bị.");
  }catch(error){if(ticket===request)message("Chưa mở được tệp. Bản hiện tại vẫn được giữ. "+error.message);}
};
$("recording").onchange=e=>{
  const file=e.target.files[0];e.target.value="";
  if(!file)return;
  stop();const old=recordings.get(index);
  if(old)URL.revokeObjectURL(old.url);
  recordings.set(index,{url:URL.createObjectURL(file),name:file.name});audioTrack();
};
$("player").onplay=()=>{++epoch;if(tts)tts.cancel();};
$("player").onerror=()=>{if($("player").hasAttribute("src"))message("Trình duyệt không đọc được bản thu. Thử WAV hoặc MP3.");};
$("export").onclick=()=>{
  const blob=new Blob([JSON.stringify({format,parts:book},null,2)],{type:"application/json"});
  const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="Hai-Lua-ban-duyet.json";
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  message("Đã yêu cầu tải JSON. Kiểm tra tệp tải xuống trước khi đóng trang.");
};
function refreshVoices(){
  const previous=$("voice").selectedOptions[0]?.textContent;
  voices=tts?tts.getVoices().filter(v=>v.localService&&/^vi(-|_|$)/i.test(v.lang)):[];
  $("voice").replaceChildren(...voices.map((v,i)=>new Option(v.name,String(i),false,v.name===previous)));
  if(!voices.length)$("voice").add(new Option("Thiếu giọng Việt cục bộ",""));
  $("speak").disabled=!voices.length;
}
if(tts)tts.addEventListener("voiceschanged",refreshVoices);
$("stop").onclick=stop;
$("speak").onclick=()=>{
  const voice=voices[Number($("voice").value)];
  if(!voice?.localService)return;
  stop();const token=epoch;
  const chunks=book[index].text.match(/[^.!?\n]{1,160}[.!?]?|[.!?]/gu)||[];
  let i=0;
  function read(){
    if(token!==epoch)return;
    if(i===chunks.length){message("Đã đọc hết phần.");return;}
    const speech=new SpeechSynthesisUtterance(chunks[i++]);
    speech.voice=voice;speech.lang=voice.lang;speech.rate=Number($("rate").value);
    speech.onend=read;
    speech.onerror=()=>{if(token===epoch)message("Không phát được giọng trên máy.");};
    tts.speak(speech);
  }
  read();
};
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=true;}});
window.addEventListener("pagehide",stop);
refreshVoices();show(0);
