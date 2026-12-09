const SUPABASE_URL = "https://imdpoflyvzbyvmxcpuoy.supabase.co/rest/v1/"; // 部署后填写项目 URL
const SUPABASE_ANON_KEY = "sb_publishable_Seen5a_HaJftIoiAHzNyUw_DLCn_zbm"; // 仅填写 anon/public key，绝不可放 service_role key
const $ = id => document.getElementById(id);
let currentTab="all", rows=[];
const sample=[
 {person:"Pond",platform:"News",title:"Pond 公开资讯入口",body:"连接后台后，这里会显示可验证的最新公开动态。",published_at:new Date().toISOString(),url:"https://www.google.com/search?q=Pond+Naravit+news",kind:"text",source:"Google News 搜索"},
 {person:"Phuwin",platform:"News",title:"Phuwin 公开资讯入口",body:"此示例为入口提示，不代表一条真实的新消息。",published_at:new Date().toISOString(),url:"https://www.google.com/search?q=Phuwin+Tangsakyuen+news",kind:"text",source:"Google News 搜索"},
 {person:"Permpoon",platform:"Fan",title:"Permpoon 粉丝创作区",body:"这里专门放粉丝制作的 Permpoon 虚拟家庭内容，与官方信息分开。",published_at:new Date().toISOString(),url:"https://www.google.com/search?q=Permpoon+PondPhuwin",kind:"text",source:"Fan-made"}
];
// Countdown tools: birthday and event settings are stored locally on this device.
const BIRTHDAYS = [
 {name:"Pond Naravit", date:"2001-02-01", note:"公开生日"},
 {name:"Phuwin Tangsakyuen", date:"2003-07-05", note:"公开生日"}
];
const STORE_EVENTS="pp_tracker_events_v1", STORE_PERM="pp_tracker_permpoon_birthday_v1";
const readEvents=()=>{try{return JSON.parse(localStorage.getItem(STORE_EVENTS)||"[]")}catch{return []}};
function daysUntil(dateString){
 const now=new Date(), d=new Date(dateString+"T00:00:00");
 if(Number.isNaN(d.getTime()))return null;
 const next=new Date(now.getFullYear(),d.getMonth(),d.getDate());
 if(next<new Date(now.getFullYear(),now.getMonth(),now.getDate()))next.setFullYear(now.getFullYear()+1);
 return Math.ceil((next-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
}
function countdownLabel(ms){
 if(ms<=0)return "正在进行 / 已到达";
 const total=Math.floor(ms/1000),days=Math.floor(total/86400),hours=Math.floor(total%86400/3600),mins=Math.floor(total%3600/60);
 return `${days} 天 ${hours} 小时 ${mins} 分钟`;
}
function renderCountdowns(){
 const cards=[...BIRTHDAYS];
 const perm=localStorage.getItem(STORE_PERM)||"";
 if(perm)cards.push({name:"Permpoon",date:perm,note:"粉丝设定生日"});
 $("birthdayCards").innerHTML=cards.map(x=>{const d=daysUntil(x.date);return `<article class="count-card"><small>${esc(x.note)}</small><b>${esc(x.name)}</b><strong>${d===0?"今天生日！":`还有 ${d} 天`}</strong><small>${esc(x.date.slice(5))} · 每年重复</small></article>`}).join("")+(perm?"":`<article class="count-card"><small>粉丝设定生日</small><b>Permpoon</b><strong>尚未设定</strong><small>请在下方选择日期</small></article>`);
 $("permpoonBirthday").value=perm;
 const events=readEvents().sort((a,b)=>new Date(a.at)-new Date(b.at));
 localStorage.setItem(STORE_EVENTS,JSON.stringify(events));
 $("eventList").innerHTML=events.length?events.map((e,i)=>{const ms=new Date(e.at)-new Date();return `<div class="event-row"><div><b>${esc(e.name)}</b><div class="muted">${esc(e.at.replace("T"," "))} · ${countdownLabel(ms)}</div></div><button type="button" data-remove-event="${i}" aria-label="删除活动">删除</button></div>`}).join(""):`<div class="empty">还没有活动日程。你可以在上方添加第一个倒数。</div>`;
}
$("saveBirthday").addEventListener("click",()=>{const v=$("permpoonBirthday").value;if(v)localStorage.setItem(STORE_PERM,v);else localStorage.removeItem(STORE_PERM);renderCountdowns();});
$("eventForm").addEventListener("submit",e=>{e.preventDefault();const name=$("eventName").value.trim(),date=$("eventDate").value,time=$("eventTime").value||"00:00";if(!name||!date)return;const events=readEvents();events.push({name,at:`${date}T${time}`});localStorage.setItem(STORE_EVENTS,JSON.stringify(events));$("eventName").value="";renderCountdowns();});
$("eventList").addEventListener("click",e=>{const b=e.target.closest("[data-remove-event]");if(!b)return;const events=readEvents();events.splice(Number(b.dataset.removeEvent),1);localStorage.setItem(STORE_EVENTS,JSON.stringify(events));renderCountdowns();});
renderCountdowns();setInterval(renderCountdowns,60000);

function safeDate(s){try{return new Date(s).toLocaleString()}catch{return s||"日期未知"}}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 const q=$("search").value.trim().toLowerCase(),p=$("platform").value;
 const filtered=rows.filter(x=>(currentTab==="all"||currentTab==="archive"||x.person.toLowerCase()===currentTab)&&(!p||x.platform===p)&&(!q||[x.title,x.body,x.person,x.platform,x.published_at].join(" ").toLowerCase().includes(q)));
 const isWall=currentTab==="photos"||currentTab==="videos";$("feed").classList.toggle("hidden",isWall);$("wall").classList.toggle("hidden",!isWall);
 const list=isWall?filtered.filter(x=>currentTab==="photos"?x.kind==="image":x.kind==="video"):filtered;
 const target=$(isWall?"wall":"feed");
 target.innerHTML=list.length?list.map(x=>`<article class="item">${x.media_url&&x.kind==="image"?`<img src="${esc(x.media_url)}" alt="" loading="lazy" style="width:100%;border-radius:11px">`:""}${x.media_url&&x.kind==="video"?`<a href="${esc(x.url)}" target="_blank">▶ 打开公开视频</a>`:""}<div class="meta">${esc(x.person)} · ${esc(x.platform)} · ${esc(safeDate(x.published_at))}</div><h3>${esc(x.title)}</h3><p>${esc(x.body||"")}</p><span class="tag">${esc(x.kind||"text")}</span><a href="${esc(x.url||"#")}" target="_blank" rel="noopener">查看原帖 / 来源 ↗</a></article>`).join(""):`<div class="empty">这里暂时没有可显示的内容。连接后台并添加可用数据源后，动态会自动出现在这里。</div>`;
}
async function refresh(){
 $("status").textContent="正在尝试读取最新公开内容…";
 if(SUPABASE_URL&&SUPABASE_ANON_KEY){
  try{const r=await fetch(`${SUPABASE_URL}/rest/v1/posts?select=*&order=published_at.desc&limit=250`,{headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${SUPABASE_ANON_KEY}`}});if(!r.ok)throw Error(`HTTP ${r.status}`);rows=await r.json();$("status").textContent=`已载入 ${rows.length} 条已存档动态 · ${new Date().toLocaleTimeString()}`;render();return}catch(e){$("status").textContent=`后台暂不可用（${e.message}），显示演示入口。`}
 }else{$("status").textContent="演示模式：尚未连接数据库；当前不会伪造实时动态。"}
 rows=sample;render();
}
$("tabs").addEventListener("click",e=>{const b=e.target.closest("button[data-tab]");if(!b)return;currentTab=b.dataset.tab;document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x===b));refresh()});
$("refresh").addEventListener("click",refresh);$("search").addEventListener("input",render);$("platform").addEventListener("change",render);
refresh();
// Re-fetch whenever the page becomes visible; no background scraping is performed by this static shell.
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
