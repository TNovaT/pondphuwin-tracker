const SUPABASE_URL = ""; // 部署后填写项目 URL
const SUPABASE_ANON_KEY = ""; // 仅填写 anon/public key，绝不可放 service_role key
const $ = id => document.getElementById(id);
let currentTab="all", rows=[];
const sample=[
 {person:"Pond",platform:"News",title:"Pond 公开资讯入口",body:"连接后台后，这里会显示可验证的最新公开动态。",published_at:new Date().toISOString(),url:"https://www.google.com/search?q=Pond+Naravit+news",kind:"text",source:"Google News 搜索"},
 {person:"Phuwin",platform:"News",title:"Phuwin 公开资讯入口",body:"此示例为入口提示，不代表一条真实的新消息。",published_at:new Date().toISOString(),url:"https://www.google.com/search?q=Phuwin+Tangsakyuen+news",kind:"text",source:"Google News 搜索"},
 {person:"Permpoon",platform:"Fan",title:"Permpoon 粉丝创作区",body:"这里专门放粉丝制作的 Permpoon 虚拟家庭内容，与官方信息分开。",published_at:new Date().toISOString(),url:"https://www.google.com/search?q=Permpoon+PondPhuwin",kind:"text",source:"Fan-made"}
];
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
