"use strict";
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const k in(attrs||{})){const v=attrs[k];if(v==null||v===false)continue;if(k==="class")e.className=v;else if(k==="html")e.innerHTML=v;else if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?"":v)}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
const TONE={Active:"#0b7a6c",Inactive:"#6b7080",Enabled:"#0b7a6c",Locked:"#cd2b31","Temporary (not changed yet)":"#ab6400",Temporary:"#ab6400",Permanent:"#3451b2",Critical:"#cd2b31",High:"#cd2b31",Fail:"#cd2b31",rejected:"#cd2b31","On Hold":"#cd2b31",overdue:"#cd2b31",Warning:"#ab6400",Medium:"#ab6400","Pending Approval":"#ab6400",proposed:"#793aaf",Info:"#3451b2",open:"#3451b2",Low:"#0b7a6c",Pass:"#0b7a6c",Approved:"#0b7a6c",approved:"#0b7a6c",resolved:"#0b7a6c","auto-closed":"#6b7080",live:"#0b7a6c",Healthy:"#0b7a6c",Watch:"#ab6400",Rejected:"#6b7080"};
const tone=v=>TONE[v]||(/crit|high|fail|bad|reject|hold/i.test(v)?"#cd2b31":/warn|med|pend/i.test(v)?"#ab6400":/ok|pass|low|good|appr|done|clear|live/i.test(v)?"#0b7a6c":"#6b7080");
const AVATARS=[["🧑‍✈️","#54668E","#26304D"],["🚢","#2a7fb8","#16476b"],["⚓","#3e63dd","#1f2f7a"],["🧭","#12a594","#0b5e55"],["📦","#d9822b","#8a4a0b"],["🚀","#8e4ec6","#4b2373"],["🦊","#e5733a","#a13d0f"],["🐼","#6b7080","#2c303b"],["🦁","#d6a21f","#8a6208"],["🌊","#1aa3c8","#0c5670"],["🛡️","#30a46c","#176340"],["🌟","#d6409f","#7d1d5c"]];
const initials=n=>String(n||"?").replace(/[^A-Za-z0-9 ]/g,"").split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase()||"?";
function avEl(u,cls){const a=(u&&u.avatar)||"",e=h("div",{class:"av "+(cls||"")});
 if(a.startsWith("data:image/")){e.append(h("img",{src:a,alt:""}));return e}
 const p=a.startsWith("preset:")?AVATARS[+a.slice(7)]:null;
 if(p){e.style.background="linear-gradient(135deg,"+p[1]+","+p[2]+")";e.classList.add("emo");e.textContent=p[0];return e}
 e.textContent=initials(u&&u.username);return e}
function resizeImage(file,sz){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{const c=document.createElement("canvas");c.width=c.height=sz;const x=c.getContext("2d"),s=Math.min(img.width,img.height);x.fillStyle="#fff";x.fillRect(0,0,sz,sz);x.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,sz,sz);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",.85))};
 img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("bad image"))};img.src=url})}
const PW_RULES=[["8+ characters",p=>p.length>=8],["uppercase",p=>/[A-Z]/.test(p)],["lowercase",p=>/[a-z]/.test(p)],["number",p=>/\d/.test(p)],["special",p=>/[^A-Za-z0-9]/.test(p)]];
function ruleChips(inp){const box=h("div",{class:"rules"}),paint=()=>box.replaceChildren(...PW_RULES.map(([t,f])=>h("span",{class:"rl"+(f(inp.value)?" ok":"")},(f(inp.value)?"✓ ":"")+t)));inp.addEventListener("input",paint);paint();return box}
function pwWrap(inp){const tg=h("a",{href:"#",class:"showpw",onclick:e=>{e.preventDefault();inp.type=inp.type==="password"?"text":"password";tg.textContent=inp.type==="password"?"Show":"Hide"}},"Show");return h("div",{class:"pwwrap"},inp,tg)}
const ICON={bot:"M12 8V4H8M4 12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM2 14h2M20 14h2M9 15v1M15 15v1",users:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",store:"M3 9l1-5h16l1 5M3 9v11h18V9M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 20v-6h6v6",boxes:"M21 8l-9-5-9 5 9 5zM3 8v8l9 5 9-5V8M12 13v8",megaphone:"M3 11v2a1 1 0 0 0 1 1h3l8 5V5L7 10H4a1 1 0 0 0-1 1zM19 8a5 5 0 0 1 0 8",messages:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",clipboard:"M9 4h6v3H9zM8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 13l2 2 4-4",bell:"M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",network:"M12 2v6M12 16v6M5 6l5 4M19 6l-5 4M5 18l5-4M19 18l-5-4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8",flask:"M10 2v7L4 20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1l-6-11V2M8 2h8M7 15h10",upload:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",shield:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10",radar:"M12 12l7-7M12 2a10 10 0 1 0 10 10M12 6a6 6 0 1 0 6 6M12 10a2 2 0 1 0 2 2",route:"M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M9 16h6a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h3",dollar:"M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",truck:"M1 3h15v13H1zM16 8h4l3 3v5h-7M5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",cloud:"M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 1 0 5 15a4 4 0 0 0 1 4z",trend:"M3 17l6-6 4 4 8-8M15 7h6v6",chart:"M3 3v18h18M7 15l4-4 3 3 5-6",check:"M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3",user:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",file:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6"};
const icon=n=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",ICON[n]||ICON.file);s.append(p);return s};
const S={me:null,page:null,tab:null,params:{},lang:localStorage.getItem("lang")||"English",pulse:null,tree:null,timer:null,seq:0,boot:null};
const LANGS_CODE={};
async function api(path,opt={}){const o={credentials:"same-origin",...opt};if(opt.json!==undefined){o.method=o.method||"POST";o.headers={"Content-Type":"application/json"};o.body=JSON.stringify(opt.json)}
 const r=await fetch(path,o);let d=null;try{d=await r.json()}catch(e){}
 if(r.status===401&&S.me&&!path.includes("login")){S.me=null;render();return{ok:false,msg:"Session ended"}}
 if(!r.ok&&d&&!d.msg)d.msg=d.detail||("Error "+r.status);if(!d)d={ok:false,msg:"Error "+r.status};return d}
function toast(msg,bad){const t=h("div",{class:bad?"bad":""},msg);$("#toast").append(t);setTimeout(()=>t.remove(),bad?7000:4500)}
const fmt={num:v=>v==null?"–":(typeof v==="number"?(Math.abs(v)>=1000?v.toLocaleString(undefined,{maximumFractionDigits:1}):+v.toFixed(2)):v),int:v=>v==null?"–":Math.round(v).toLocaleString(),money:v=>v==null?"–":"$"+Math.round(v).toLocaleString()};
function md(t){let s=esc(t||"");s=s.replace(/```([\s\S]*?)```/g,(_,c)=>"<pre>"+c.trim()+"</pre>").replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\[(\d{1,2})\]/g,'<sup style="font-weight:600;color:#2b6cb0">[$1]</sup>');const L=s.split("\n");let o="",inl=false,tb=null;const row=l=>l.trim().replace(/^\||\|$/g,"").split("|").map(x=>x.trim());const endT=()=>{if(tb){o+='<div class="tbl" style="margin:8px 0"><table><thead><tr>'+row(tb[0]).map(x=>"<th>"+x+"</th>").join("")+"</tr></thead><tbody>"+tb.slice(2).map(r=>"<tr>"+row(r).map(x=>"<td>"+x+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";tb=null}};for(let i=0;i<L.length;i++){const l=L[i];if(/^\s*\|.*\|\s*$/.test(l)){if(inl){o+="</ul>";inl=false}(tb=tb||[]).push(l);continue}endT();const m=l.match(/^\s*[-*•]\s+(.*)/),nm=l.match(/^\s*(\d{1,2})\.\s+(.*)/);if(nm){if(inl){o+="</ul>";inl=false}o+='<div style="margin:2px 0 2px 4px"><b>'+nm[1]+".</b> "+nm[2]+"</div>"}else if(m){if(!inl){o+="<ul>";inl=true}o+="<li>"+m[1]+"</li>"}else{if(inl){o+="</ul>";inl=false}const hd=l.match(/^(#{1,3})\s+(.*)/);o+=hd?`<h${hd[1].length}>${hd[2]}</h${hd[1].length}>`:(l.trim()?l+"<br>":"")}}endT();if(inl)o+="</ul>";return o}

// ---------------------------------------------------------------- block renderers (each returns {el, update(b)})
function mount(b,key){const f=R[b.t];if(!f){return{el:h("div",{class:"card"},"Unsupported block: "+b.t),update(){}}}const m=f(b,key);m.t=b.t;m.k=b.key||b.id||"";return m}
function mountList(parent,blocks,key){const hs=blocks.map((b,i)=>mount(b,key+"/"+i));hs.forEach(x=>parent.append(x.el));return hs}
function updList(parent,hs,blocks,key){if(hs.length!==blocks.length||hs.some((x,i)=>x.t!==blocks[i].t||x.k!==(blocks[i].key||blocks[i].id||""))){parent.replaceChildren();return mountList(parent,blocks,key)}hs.forEach((x,i)=>x.update(blocks[i]));return hs}
const R={};
R.kpis=b=>{const el=h("div",{class:"kpis"});const up=b=>{el.replaceChildren(...b.items.map(i=>h("div",{class:"kpi "+(i.tone||"")},h("div",{class:"l"},i.label),h("div",{class:"v"},typeof i.value==="number"?fmt.num(i.value):i.value),i.sub?h("div",{class:"s"},i.sub):null)))};up(b);return{el,update:up}};
R.avatar=b=>{const el=h("div",{class:"card avcard"});let pick=b.avatar||"";const prev=h("div",{class:"avprev"}),grid=h("div",{class:"avgrid"}),note=h("div",{class:"sub",style:"min-height:18px"});
 const file=h("input",{type:"file",accept:"image/png,image/jpeg,image/webp",style:"display:none",onchange:async()=>{const f=file.files[0];file.value="";if(!f)return;if(f.size>8e6){note.textContent="Choose a picture under 8 MB.";return}try{pick=await resizeImage(f,160);note.textContent="Photo ready: press Save picture.";paint()}catch(e){note.textContent="That picture could not be read."}}});
 const paint=()=>{prev.replaceChildren(avEl({username:b.name,avatar:pick},"big"));grid.replaceChildren(...AVATARS.map((p,i)=>h("button",{type:"button",class:"avopt"+(pick==="preset:"+i?" on":""),style:"background:linear-gradient(135deg,"+p[1]+","+p[2]+")",title:"Avatar "+(i+1),onclick:()=>{pick="preset:"+i;paint()}},p[0])))};
 const save=h("button",{class:"btn primary",type:"button",onclick:async()=>{save.disabled=true;const r=await api("/api/profile/avatar",{json:{avatar:pick}});save.disabled=false;toast(r.msg,!r.ok);if(r.ok){S.me.avatar=r.avatar||"";UI.refreshChip()}}},"Save picture");
 el.append(h("h3",null,"Profile picture"),h("div",{class:"sub"},"Pick an avatar or upload your own photo (JPG, PNG or WebP). It shows in the sidebar and in the Admin user list."),h("div",{class:"avrow"},prev,h("div",{style:"flex:1;min-width:240px"},grid,h("div",{class:"avtools"},h("button",{class:"btn sm",type:"button",onclick:()=>file.click()},"⬆ Upload photo"),h("button",{class:"btn sm ghost",type:"button",onclick:()=>{pick="";paint()}},"Use my initials"),save,file),note)));paint();return{el,update(){}}};
R.callout=b=>{const el=h("div");const up=b=>{el.className="callout "+(b.tone||"info");el.replaceChildren(h("div",null,b.title?h("b",null,b.title+" "):null,h("span",{html:md(b.text)})))};up(b);return{el,update:up}};
R.md=b=>{const el=h("div",{class:"md"});const up=b=>el.innerHTML=md(b.text);up(b);return{el,update:up}};
R.row=(b,k)=>{const el=h("div",{class:"row"});const sty=r=>el.style.gridTemplateColumns=(r||b.cols.map(()=>1)).map(x=>x+"fr").join(" ");sty(b.ratio);let hs=[];const wrap=[];const up=nb=>{sty(nb.ratio);if(hs.length!==nb.cols.length||hs.some((x,i)=>x.t!==nb.cols[i].t)){el.replaceChildren();hs=nb.cols.map((c,i)=>{const m=mount(c,k+"/"+i);el.append(m.el);return m})}else hs.forEach((x,i)=>x.update(nb.cols[i]))};up(b);return{el,update:up}};
R.col=(b,k)=>{const el=h("div",{class:"col"});let hs=mountList(el,b.blocks,k);return{el,update:nb=>{hs=updList(el,hs,nb.blocks,k)}}};
R.card=(b,k)=>{const el=h("div",{class:"card"});const hd=h("h3"),sub=h("div",{class:"sub"}),body=h("div");el.append(hd,sub,body);let hs=[];const up=(nb,first)=>{hd.textContent=nb.title||"";hd.style.display=nb.title?"":"none";sub.textContent=nb.sub||"";sub.style.display=nb.sub?"":"none";hs=first?mountList(body,nb.blocks,k):updList(body,hs,nb.blocks,k)};up(b,true);return{el,update:nb=>up(nb)}};
R.hero=b=>{const el=h("div",{class:"hero"});const up=b=>{const c=b.risk?tone(b.risk):"#8b8d98";el.replaceChildren(h("div",{class:"sc",style:"color:"+c},b.score==null?"–":Math.round(b.score)),h("div",{style:"flex:1"},h("h2",null,b.title," ",b.risk?h("span",{class:"pill",style:`color:${c};border-color:${c}`},b.risk):null),h("p",null,b.blurb),h("p",{style:"color:#454a58"},b.summary||"No run yet."),h("p",null,b.ts?`last run ${b.ts.slice(11,19)} · ${b.ms} ms`:"")),b.can_run?h("button",{class:"btn primary",onclick:async e=>{e.target.disabled=true;const r=await api("/api/run_agent",{json:{agent:b.agent}});toast(r.msg,!r.ok);e.target.disabled=false;reloadPage()}},"Run now"):null)};up(b);return{el,update:up}};
R.brief=b=>{const el=h("div",{class:"card"});const out=h("div",{class:"md"});const up=b=>{out.dataset.def=b.text;if(!out.dataset.ai)out.innerHTML=md(b.text)};el.append(h("h3",null,"Executive briefing"),out,b.can_brief?h("button",{class:"btn sm",style:"margin-top:8px",onclick:async e=>{e.target.disabled=true;out.dataset.ai="1";out.textContent="";let acc="";await sse("/api/brief",{lang:S.lang},ev=>{if(ev.ev==="tok"){acc+=ev.text;out.innerHTML=md(acc)}if(ev.ev==="final")out.innerHTML=md(ev.text)});e.target.disabled=false}},"Write with the GPU model"):null);up(b);return{el,update:up}};
R.button=b=>{const el=h("button",{class:"btn "+(b.tone||"primary"),onclick:async()=>{if(b.payload&&b.payload.download){window.open(b.url,"_blank");return}if(b.confirm&&!confirm(b.confirm))return;el.disabled=true;const r=await api(b.url,{json:b.payload||{}});toast(r.msg||"Done",!r.ok);el.disabled=false;if(r.refresh)reloadPage()}},b.label);return{el,update(){}}};
R.table=b=>{const el=h("div"),title=h("h3",{style:"margin:0 0 6px;font-size:13.5px"}),sub=h("div",{class:"sub"}),srch=h("input",{class:"srch",placeholder:"Search…",oninput:()=>{st.q=srch.value.toLowerCase();draw()}}),box=h("div",{class:"tbl"}),st={sort:null,dir:1,q:""};let cur=b;el.append(title,sub,srch,box);
 const draw=()=>{const b=cur;title.textContent=b.title||"";title.style.display=b.title?"":"none";sub.textContent=b.sub||"";sub.style.display=b.sub?"":"none";srch.style.display=b.search?"":"none";if(b.h)box.style.maxHeight=b.h+"px";
  let rows=b.rows;if(st.q)rows=rows.filter(r=>Object.entries(r).some(([k,v])=>k!=="pic"&&String(v).toLowerCase().includes(st.q)));if(st.sort)rows=[...rows].sort((x,y)=>{const a=x[st.sort],c=y[st.sort];return(a==null)-(c==null)||(a>c?1:a<c?-1:0)*st.dir});
  const mx={};b.cols.forEach(c=>{if(c.type==="pct"){mx[c.k]=Math.max(...b.rows.map(r=>Math.abs(r[c.k]||0)))<=1.0001?100:1}});
  const th=h("tr",null,...b.cols.map(c=>h("th",{onclick:()=>{st.dir=st.sort===c.k?-st.dir:1;st.sort=c.k;draw()}},c.label+(st.sort===c.k?(st.dir>0?" ▲":" ▼"):""))));
  const tb=rows.slice(0,400).map(r=>{const tr=h("tr",{class:b.open?"cl":""},...b.cols.map(c=>{const v=r[c.k];const t=c.type||"text";let n;
    if(t==="pill"&&v!=null&&v!=="")n=h("span",{class:"pill",style:`color:${tone(v)};border-color:${tone(v)}55;background:${tone(v)}18`},v);
    else if(t==="bar"){const m=c.max||100,p=Math.max(0,Math.min(100,(v||0)/m*100)),col=c.k.match(/risk|prob|congest|ci|index/i)?(p>66?"#e5484d":p>40?"#f5a524":"#12a594"):(p<60?"#e5484d":p<80?"#f5a524":"#12a594");n=h("div",{class:"bar"},h("span",null,v==null?"–":fmt.num(v)),h("i",null,h("b",{style:`width:${p}%;background:${col}`})))}
    else if(t==="avatar")n=avEl({username:r.username,avatar:v},"sm");else if(t==="pct")n=document.createTextNode(v==null?"–":(+(v*mx[c.k]).toFixed(1))+"%");else if(t==="money")n=document.createTextNode(fmt.money(v));else if(t==="int")n=document.createTextNode(fmt.int(v));else if(t==="num")n=document.createTextNode(fmt.num(v));else n=document.createTextNode(v==null?"":v);
    return h("td",{title:typeof v==="string"&&v.length>40&&t!=="avatar"?v:null},n)}));if(b.open)tr.onclick=()=>UI.openEntity(r[b.open.col]);return tr});
  const sc=box.scrollTop;box.replaceChildren(h("table",null,h("thead",null,th),h("tbody",null,...tb)));box.scrollTop=sc;if(!rows.length)box.append(h("div",{class:"sub",style:"padding:12px"},"No rows."))};
 draw();return{el,update:nb=>{cur=nb;draw()}}};
R.tickets=b=>{const el=h("div"),st={f:"all",open:new Set()};let cur=b;const body=h("div"),fl=h("div",{class:"filters"});el.append(h("h3",{style:"margin:0 0 6px;font-size:13.5px"},b.title||"Tickets"),h("div",{class:"sub"},b.sub||""),fl,body);
 const act=async(id,a,json)=>{const r=await api(`/api/ticket/${id}/${a}`,{json:json||{}});toast(r.msg,!r.ok);if(document.activeElement)document.activeElement.blur();st.sig=null;reloadPage(true)};
 const draw=()=>{const items=cur.items;st.sig=JSON.stringify(items)+st.f+[...st.open];const cnt=k=>k==="all"?items.length:k==="proposed"?items.filter(i=>i.status==="proposed").length:k==="overdue"?items.filter(i=>i.overdue).length:items.filter(i=>i.sev===k).length;
  fl.replaceChildren(...["all","proposed","Critical","Warning","Info","overdue"].map(k=>h("span",{class:"chip"+(st.f===k?" on":""),onclick:()=>{st.f=k;draw()}},(k==="proposed"?"awaiting approval":k)+" · "+cnt(k))));
  const list=items.filter(i=>st.f==="all"||(st.f==="proposed"?i.status==="proposed":st.f==="overdue"?i.overdue:i.sev===st.f));
  body.replaceChildren(...list.slice(0,80).map(i=>{const c=tone(i.sev);const t=h("div",{class:"tk "+i.sev+" "+i.status},
   h("div",{class:"h"},h("b",null,"#"+i.id+" "+i.type.replace(/_/g," ")),h("span",{class:"pill",style:`color:${c};border-color:${c}66`},i.sev),i.status==="proposed"?h("span",{class:"pill",style:"color:#8e4ec6;border-color:#8e4ec666"},"awaiting approval"):null,i.overdue?h("span",{class:"pill",style:"color:#e5484d;border-color:#e5484d66"},"overdue"):null,h("a",{href:"#",onclick:e=>{e.preventDefault();UI.openEntity(i.target)}},i.target)),
   h("div",{class:"d"},i.detail),h("div",{class:"m"},h("span",null,"agent: "+i.agent),h("span",null,"owner: "+(i.owner||"–")),h("span",null,"assignee: "+(i.assignee||"unassigned")),h("span",null,"due "+(i.due||"–")),h("span",null,i.ts)),
   i.chain&&i.chain.length?h("div",{class:"m"},h("span",null,"approval chain: "),...i.chain.map(s=>h("span",{class:"pill",style:`color:${s.status==="approved"?"#1a9e6e":s.status==="rejected"?"#e5484d":"#8e4ec6"};border-color:currentColor`},"L"+s.step+" "+s.role+(s.status==="approved"?" ✓ "+s.by:s.status==="rejected"?" ✗":" …")))):null,
   i.status==="proposed"&&i.turn&&!i.can_approve?h("div",{class:"m"},"Waiting for a "+i.turn+" to decide"):null,
   i.note?h("div",{class:"m"},"note: "+i.note):null,
   h("div",{class:"a"},i.status==="proposed"&&i.can_approve?[h("button",{class:"btn ok sm",onclick:()=>act(i.id,"approve")},"Approve & execute"),h("button",{class:"btn danger sm",onclick:()=>act(i.id,"reject")},"Reject")]:null,
    i.quote&&i.can_approve&&i.status!=="proposed"?[h("button",{class:"btn ok sm",onclick:()=>act(i.id,"approve")},"Approve quote"),h("button",{class:"btn danger sm",onclick:()=>act(i.id,"reject")},"Reject")]:null,
    i.can_resolve?[h("button",{class:"btn sm",onclick:()=>act(i.id,"resolve")},"Resolve"),(()=>{const a=h("input",{class:"in",style:"width:170px",placeholder:"assign to email",value:i.assignee||""});return h("span",{style:"display:flex;gap:4px"},a,h("button",{class:"btn sm",onclick:()=>a.value&&act(i.id,"assign",{assignee:a.value})},"Assign"))})()]:null,
    h("button",{class:"btn sm",onclick:()=>{st.open.has(i.id)?st.open.delete(i.id):st.open.add(i.id);draw()}},"Comments ("+i.comments.length+")")),
   st.open.has(i.id)?h("div",{class:"cm"},...i.comments.map(c=>h("div",null,h("b",null,c.by),` ${c.ts}: ${c.body}`)),(()=>{const t=h("input",{class:"in",placeholder:"Write a comment and press Enter",onkeydown:e=>{if(e.key==="Enter"&&t.value.trim())act(i.id,"comment",{body:t.value})}});return t})()):null);return t}));if(!list.length)body.append(h("div",{class:"sub"},"Nothing here."))};
 draw();return{el,update:nb=>{if(el.contains(document.activeElement)&&document.activeElement.tagName==="INPUT"){cur=nb;return}if(JSON.stringify(nb.items)+st.f+[...st.open]===st.sig)return;cur=nb;draw()}}};
// ---- charts
const FN={size3:v=>Math.max(8,Math.min(34,Math.sqrt(Math.abs(v[3]||10))*1.6)),scatterTip:p=>`<b>${esc(p.value[2]||"")}</b><br>${esc(p.seriesName||"")}<br>${p.value[0]}, ${p.value[1]}`,nodeTip:p=>p.dataType==="node"?`<b>${esc(p.name)}</b><br>${esc(p.data.tip||"")}`:"",nodeLabel:p=>p.data.showLabel?p.name:""};
function revive(o){if(Array.isArray(o))return o.map(revive);if(o&&typeof o==="object"){if(o.__fn)return FN[o.__fn];const r={};for(const k in o)r[k]=revive(o[k]);return r}return o}
echarts.registerTheme("lt",{color:["#5b5bd6","#12a594","#f5a524","#8e4ec6","#e5484d","#30a46c","#d6409f","#3e63dd","#8b8d98"],backgroundColor:"transparent",textStyle:{fontFamily:"Inter, system-ui, sans-serif",color:"#454a58"},legend:{textStyle:{color:"#454a58"}},categoryAxis:{axisLine:{lineStyle:{color:"#d9dce8"}},axisTick:{show:false},axisLabel:{color:"#6b7080"},splitLine:{lineStyle:{color:"#eceef6"}}},valueAxis:{axisLine:{show:false},axisTick:{show:false},axisLabel:{color:"#6b7080"},splitLine:{lineStyle:{color:"#eceef6"}}},tooltip:{backgroundColor:"#fff",borderColor:"#e6e8f0",textStyle:{color:"#1c2024"},extraCssText:"box-shadow:0 8px 24px rgba(20,24,40,.12);border-radius:10px"}});
const CH=[];function lazy(box,fn){let d=0;const t=()=>{if(d)return;if(box.isConnected&&box.clientWidth>0){d=1;fn()}else setTimeout(t,60)};t()}
R.chart=b=>{const el=h("div"),box=h("div",{style:`height:${b.h||290}px`});el.append(h("h3",{style:"margin:0 0 4px;font-size:13.5px;display:"+(b.title?"block":"none")},b.title||""),box);let ch=null,cur=b;
 const init=()=>{ch=echarts.init(box,"lt",{renderer:"canvas"});CH.push(ch);ch.setOption(revive(cur.opt),true);
  ch.on("click",p=>{const o=cur.open;if(!o)return;let id=null;if(o.bar)id=p.name;else if(o.scatter)id=p.value&&p.value[2];else if(o.graph)id=p.data&&p.data.open;else if(p.data&&p.data.open)id=p.data.open;if(id)UI.openEntity(id)});
  if(cur.open)box.style.cursor="pointer"};
 lazy(box,init);
 return{el,update:nb=>{cur=nb;if(ch){const r=JSON.stringify(nb.opt);if(box._h!==r){box._h=r;ch.setOption(revive(nb.opt),{replaceMerge:["series","xAxis","yAxis"]})}}},};};
window.addEventListener("resize",()=>CH.forEach(c=>{try{c.resize()}catch(e){}}));
// ---- map
function shiftGeo(g,sh){const mv=c=>typeof c[0]==="number"?[c[0]+sh,c[1]]:c.map(mv);return{type:"FeatureCollection",features:g.features.map(f=>({type:"Feature",properties:f.properties,geometry:{type:f.geometry.type,coordinates:mv(f.geometry.coordinates)}}))}}
let WORLD=null;async function world(){if(WORLD)return WORLD;try{const t=await(await fetch("/static/vendor/world.topo.json")).json();WORLD=topojson.feature(t,t.objects.countries)}catch(e){WORLD={type:"FeatureCollection",features:[]}}return WORLD}
R.map=b=>{const el=h("div"),box=h("div",{class:"map",style:`height:${b.h||470}px`}),lg=h("div",{class:"lg"});el.append(box,lg);let M=null,grp=null,cur=b;
 const draw=()=>{grp.clearLayers();const SH=[-360,0,360];cur.layers.forEach(L=>{if(L.type==="lines")L.lines.forEach(l=>{if(l.pts.length<2)return;SH.forEach(sh=>{const p=L2.polyline(l.pts.map(q=>[q[0],q[1]+sh]),{color:l.color||"#5b5bd6",weight:l.w||2,dashArray:l.dash||null,opacity:.9,lineJoin:"round",renderer:M._r});if(l.tip)p.bindTooltip(l.tip,{sticky:true});grp.addLayer(p)})});
   else if(L.type==="circles")L.items.forEach(c=>SH.forEach(sh=>{const k=L2.circle([c.lat,c.lon+sh],{radius:c.r_m,color:c.color||"#e5484d",weight:1,fillOpacity:.18,renderer:M._r});if(c.tip)k.bindTooltip(c.tip);grp.addLayer(k)}));
   else if(L.type==="points")[...L.pts].sort((a,c)=>(a.z||0)-(c.z||0)).forEach(p=>SH.forEach(sh=>{const m=L2.circleMarker([p.lat,p.lon+sh],{radius:p.r||5,color:"#ffffff",weight:1.2,fillColor:p.color||"#5b5bd6",fillOpacity:.95,renderer:M._r});if(p.tip)m.bindTooltip(p.tip,{sticky:true});const o=p.open||(cur.open?p.id:null)||p.id;if(o)m.on("click",()=>UI.openEntity(o));grp.addLayer(m)}))});
  lg.replaceChildren(...(cur.legend||[]).map(([t,c])=>h("span",null,h("i",{style:"background:"+c}),t)))};
 const L2=L;const go=async()=>{M=L2.map(box,{zoomControl:true,worldCopyJump:true,attributionControl:false,minZoom:1,preferCanvas:true});M._r=L2.canvas({padding:.5});const w=await world();[-360,0,360].forEach(sh=>L2.geoJSON(sh?shiftGeo(w,sh):w,{renderer:M._r,style:{color:"#b9b2a0",weight:.8,fillColor:"#f3efe6",fillOpacity:1},interactive:false}).addTo(M));grp=L2.layerGroup().addTo(M);
  const v=cur.view||{};if(v.bounds)M.fitBounds(v.bounds);else M.setView(v.center||[20,0],v.zoom||2);draw();setTimeout(()=>M.invalidateSize(),50)};
 lazy(box,go);
 return{el,update:nb=>{cur=nb;if(M&&grp)draw()}}};
// ---- forms
R.form=b=>{const el=h("div",{class:b.title||b.inline?"":""});const res=h("div",{class:"res"});const f=h("form",{class:"f"+(b.inline?" inline":"")});let ins={};
 b.fields.forEach(fl=>{const w=h("div",{class:"fld"+(fl.type==="textarea"||fl.type==="checks"||fl.type==="multi"?" wide":"")});if(fl.type!=="hidden")w.append(h("label",null,fl.label||fl.name));let i;
  if(fl.type==="select")i=h("select",{name:fl.name},...fl.options.map(o=>h("option",{value:o,selected:String(o)===String(fl.value)},o)));
  else if(fl.type==="multi"){i=h("select",{name:fl.name,multiple:true,size:5},...fl.options.map(o=>h("option",{value:o,selected:(fl.value||[]).includes(o)},o)))}
  else if(fl.type==="checks"){i=h("div",{class:"chk"},...fl.options.map(o=>h("label",null,h("input",{type:"checkbox",value:o,checked:(fl.value||[]).includes(o)}),o)));i.get=()=>[...i.querySelectorAll("input:checked")].map(x=>x.value)}
  else if(fl.type==="textarea")i=h("textarea",{name:fl.name,placeholder:fl.placeholder||""},fl.value||"");
  else if(fl.type==="range"){const v=h("span",{style:"color:#12a594"},fl.value);i=h("input",{type:"range",name:fl.name,min:fl.min,max:fl.max,step:fl.step||1,value:fl.value,oninput:e=>v.textContent=e.target.value});w.firstChild.append(" ",v)}
  else if(fl.type==="file")i=h("input",{type:"file",name:fl.name,accept:fl.accept||null});
  else if(fl.type==="hidden"){i=h("input",{type:"hidden",name:fl.name,value:fl.value});w.style.display="none"}
  else i=h("input",{type:fl.type==="number"?"number":fl.type==="date"?"date":fl.type==="password"?"password":"text",name:fl.name,value:fl.value==null?"":fl.value,min:fl.min,max:fl.max,step:fl.step||(fl.type==="number"?"any":null),placeholder:fl.placeholder||""});
  i.fl=fl;ins[fl.name]=i;w.append(i);f.append(w)});
 const btn=h("button",{class:"btn "+(b.tone||"primary"),type:"submit"},b.submit||"Submit");f.append(h("div",{class:"fld"},btn));
 f.addEventListener("submit",async e=>{e.preventDefault();const v={};let fd=null;for(const n in ins){const i=ins[n],fl=i.fl;if(fl.type==="file"){if(i.files[0]){fd=fd||new FormData();fd.append(n,i.files[0])}}else if(fl.type==="checks")v[n]=i.get();else if(fl.type==="multi")v[n]=[...i.selectedOptions].map(o=>o.value);else if(fl.type==="number"||fl.type==="range")v[n]=i.value===""?null:+i.value;else v[n]=i.value}
  if(b.url.startsWith("get:")){const q=new URLSearchParams();for(const n in v)if(v[n]!==""&&v[n]!=null)q.set(n,v[n]);window.open(b.url.slice(4)+"?"+q,"_blank");return}
  if(b.url.startsWith("page:")){const[,id,tab]=b.url.split(":");UI.go(id,tab||S.tab,v);return}
  btn.disabled=true;const t0=btn.textContent;btn.textContent="Working…";let r;
  if(fd){for(const n in v)fd.append(n,Array.isArray(v[n])?v[n].join(","):v[n]);r=await api(b.url,{method:"POST",body:fd})}else r=await api(b.url,{json:v});
  btn.disabled=false;btn.textContent=t0;toast(r.msg||(r.ok?"Done":"Failed"),!r.ok);res.replaceChildren();if(r.blocks){const hs=mountList(res,r.blocks,"res");}if(r.refresh)reloadPage(true)});
 if(b.title||b.sub){const c=h("div",{class:"card"},b.title?h("h3",null,b.title):null,b.sub?h("div",{class:"sub"},b.sub):null,f,res);el.append(c)}else el.append(f,res);return{el,update(){}}};
// ---- chat
async function sse(url,json,on){const r=await fetch(url,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(json)});if(!r.ok){on({ev:"final",text:"Error "+r.status});return}const rd=r.body.getReader(),dec=new TextDecoder();let buf="";for(;;){const{value,done}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf("\n\n"))>=0){const m=buf.slice(0,i);buf=buf.slice(i+2);if(m.startsWith("data: ")){try{on(JSON.parse(m.slice(6)))}catch(e){}}}}}
R.chat=b=>{let viaVoice=false,rec=null,cid=null,hist=[],sid="s"+Math.random().toString(36).slice(2,10),qh=[],qi=-1;const el=h("div",{class:"card chat"}),msgs=h("div",{class:"msgs"});
 const inp=h("input",{placeholder:"Ask anything: the exact SQL engine answers first, then the agents, knowledge base and GPU model for open questions",autocomplete:"off",list:"cpl",onkeydown:e=>{if(e.key==="Enter"){send(inp.value)}else if(e.key==="ArrowUp"&&qh.length){qi=Math.min(qi+1,qh.length-1);inp.value=qh[qh.length-1-qi];e.preventDefault()}else if(e.key==="ArrowDown"){qi=Math.max(qi-1,-1);inp.value=qi<0?"":qh[qh.length-1-qi];e.preventDefault()}},oninput:()=>suggest()});
 const dl=h("datalist",{id:"cpl"});let st=null;
 const suggest=()=>{clearTimeout(st);st=setTimeout(async()=>{const v=inp.value.trim();if(v.length<2){dl.replaceChildren();return}const r=await api("/api/copilot/suggest?q="+encodeURIComponent(v));dl.replaceChildren(...(r.items||[]).map(x=>h("option",{value:x})))},160)};
 const lang=h("select",{class:"in",style:"width:auto",onchange:()=>{S.lang=lang.value;localStorage.setItem("lang",S.lang)}},...b.langs.map(l=>h("option",{value:l,selected:l===S.lang},l)));
 const hsel=h("select",{class:"in",style:"width:auto;max-width:260px",onchange:()=>{if(hsel.value)openChat(hsel.value)}},h("option",{value:""},"Previous chats…"));
 const listChats=async()=>{const r=await api("/api/chats");if(!r.chats)return;hsel.replaceChildren(h("option",{value:""},r.chats.length?`Previous chats (${r.chats.length})`:"No saved chats yet"),...r.chats.map(c=>h("option",{value:c.id,selected:c.id===cid},c.title+" · "+(c.ts||"").replace("T"," ").slice(5,16))));return r.chats};
 const chipRow=items=>h("div",{class:"filters",style:"margin:8px 0 0"},...items.map(e=>h("span",{class:"chip",onclick:()=>send(e)},e)));
 const tools=(m,q)=>{const row=h("div",{class:"st",style:"display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:6px"});
  const cp=h("a",{class:"lnk",style:"cursor:pointer",onclick:()=>{navigator.clipboard&&navigator.clipboard.writeText(m.text);cp.textContent="Copied"}},"Copy");row.append(cp);
  if(m.csv)row.append(h("a",{class:"lnk",href:"/api/copilot/csv?sid="+encodeURIComponent(m.sid||sid),download:"copilot_result.csv"},"Download CSV"));
  const fb=v=>async()=>{await api("/api/copilot/feedback",{json:{q:q||"",helpful:v}});up.remove();dn.remove();row.append(h("span",null,v?"Thanks, noted":"Noted, logged to improve"))};
  const up=h("a",{class:"lnk",style:"cursor:pointer",title:"Helpful",onclick:fb(true)},"👍"),dn=h("a",{class:"lnk",style:"cursor:pointer",title:"Not helpful",onclick:fb(false)},"👎");row.append(up,dn);return row};
 const sqlBox=sql=>sql?h("details",{class:"cites"},h("summary",null,"Show the exact query"),h("pre",{style:"white-space:pre-wrap;font-size:11px"},sql)):null;
 const enToggle=(m,o,host)=>{if(!m.en)return;const tg=h("a",{class:"lnk",style:"cursor:pointer;font-size:12px",onclick:()=>{const on=tg._e=!tg._e;o.innerHTML=md(on?m.en:m.text);tg.textContent=on?"Show "+(m.lang||"translation"):"Show English original"}},"Show English original");host.append(h("div",{class:"st"},"Translated with NLLB-200 ",tg))};
 const showMsg=(m,i)=>{if(m.role==="user"){msgs.append(h("div",{class:"m u"},m.text));return}const o=h("div",{class:"md"});o.innerHTML=md(m.text);const a=h("div",{class:"m a"},o);enToggle(m,o,a);const sb=sqlBox(m.sql);if(sb)a.append(sb);a.append(tools(m,(hist[i-1]||{}).text));msgs.append(a)};
 const welcome=()=>{if(hist.length)return;msgs.append(h("div",{class:"m a"},h("div",{class:"md"},h("b",null,"Hi, I am your operations copilot."),h("div",{class:"st",style:"margin-top:4px"},"Exact answers come from SQL (the query is shown). Open questions use the agents, the knowledge base and the GPU model. I understand typos, follow-ups and 37 languages. Pick one to start:")),chipRow(["Briefing","What can you do?",...b.examples.slice(0,3)])))};
 const openChat=async id=>{const r=await api("/api/chats/"+encodeURIComponent(id));if(!r.msgs)return;cid=id;hist=r.msgs;msgs.replaceChildren();hist.forEach(showMsg);msgs.lastChild&&msgs.lastChild.scrollIntoView({block:"nearest"});listChats()};
 const newChat=()=>{cid=null;hist=[];msgs.replaceChildren();hsel.value="";sid="s"+Math.random().toString(36).slice(2,10);welcome();inp.focus()};
 const delChat=async()=>{if(!cid||!confirm("Delete this chat?"))return;await api("/api/chats/"+encodeURIComponent(cid),{method:"DELETE"});newChat();listChats()};
 const saveChat=async()=>{const r=await api("/api/chats/save",{json:{id:cid,msgs:hist}});if(r.id){cid=r.id;listChats()}};
 listChats().then(cs=>{if(cs&&cs.length&&!hist.length)openChat(cs[0].id);else welcome()});
 const send=async q=>{q=q.trim();if(!q)return;const voice=viaVoice;viaVoice=false;inp.value="";dl.replaceChildren();qh.push(q);qi=-1;hist.push({role:"user",text:q});msgs.append(h("div",{class:"m u"},q));
  const a=h("div",{class:"m a"}),stg=h("div"),tr=h("div"),out=h("div",{class:"md"}),ch=h("div"),foot=h("div");a.append(stg,tr,out,ch,foot);msgs.append(a);let acc="",base="";const sc=()=>{msgs.lastChild.scrollIntoView({block:"nearest"})};
  await sse("/api/copilot",{q,lang:S.lang,sid},ev=>{
   if(ev.ev==="stage"){stg.append(h("div",{class:"st"},ev.text))}
   else if(ev.ev==="note")stg.append(h("div",{class:"st"},"✎ "+ev.text));
   else if(ev.ev==="cites"){const d=h("details",{class:"cites"},h("summary",null,`Sources (${ev.rows.length})`),...ev.rows.map(r=>h("div",{class:"st",title:r.text},h("b",null,`[${r.n}] `),`${r.title} · ${r.source} · ${r.why||r.score}`)));stg.append(d)}
   else if(ev.ev==="trace"){tr.replaceChildren(h("div",{class:"tbl",style:"margin:6px 0"},h("table",null,h("tbody",null,...ev.rows.map(r=>h("tr",null,h("td",null,r.agent),h("td",null,h("span",{class:"pill",style:`color:${tone(r.risk)};border-color:${tone(r.risk)}55`},r.risk)),h("td",{style:"white-space:normal"},r.finding)))))))}
   else if(ev.ev==="partial"){base=ev.text;out.innerHTML=md(base)}
   else if(ev.ev==="draft"){if(!acc&&!base)out.innerHTML=md(ev.text)}
   else if(ev.ev==="tok"){acc+=ev.text;out.innerHTML=md(base?base+"\n\n"+acc:acc)}
   else if(ev.ev==="layers"){const f=(ok,t,tip)=>h("span",{class:"chip",style:"cursor:default;margin-right:4px;"+(ok?"":"opacity:.55"),title:tip||""},(ok?"✓ ":"✗ ")+t);stg.append(h("div",{class:"filters",style:"margin:4px 0"},f(ev.sql,"SQL"),f(ev.agents>0,"Agents"+(ev.agents?" "+ev.agents:""),"Findings of the latest agent cycle"),f(ev.rag>0||ev.kb_hit,"RAG"+(ev.rag?" "+ev.rag:""),ev.drive?"Google Drive knowledge connected":"Google Drive not mounted: only the built-in knowledge pack"),f(ev.llm,"LLM",ev.llm?"":"LLM state: "+ev.llm_state)))}
   else if(ev.ev==="chart"){const c=R.chart(ev.block);ch.append(c.el||c)}
   else if(ev.ev==="final"){out.innerHTML=md(ev.text);if(voice&&say.checked)speak(ev.text);const m={role:"assistant",text:ev.text,en:ev.en,lang:ev.lang,sql:ev.sql,csv:ev.csv,sid};hist.push(m);saveChat();enToggle(m,out,stg);const sb=sqlBox(ev.sql);if(sb)foot.append(sb);foot.append(h("div",{class:"st"},`${ev.rows>0?ev.rows+" rows · ":""}done in ${(ev.ms/1000).toFixed(1)}s`+(ev.tok_s?` · ${ev.tok_s} tok/s`:"")),tools(m,q));if(ev.sugg&&ev.sugg.length)foot.append(chipRow(ev.sugg))}
   sc()})};

 // ---- voice: ask by speaking (browser speech recognition), the question is sent automatically and the answer can be read aloud
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition,VL={Hindi:"hi-IN",Tamil:"ta-IN",Telugu:"te-IN",Kannada:"kn-IN",Malayalam:"ml-IN",Bengali:"bn-IN",Gujarati:"gu-IN",Marathi:"mr-IN",Punjabi:"pa-IN",Urdu:"ur-IN",Arabic:"ar-SA",French:"fr-FR",German:"de-DE",Spanish:"es-ES",Portuguese:"pt-PT",Chinese:"zh-CN",Japanese:"ja-JP",Korean:"ko-KR",Russian:"ru-RU",Indonesian:"id-ID",Turkish:"tr-TR",Italian:"it-IT",Dutch:"nl-NL",Thai:"th-TH",Vietnamese:"vi-VN"};
 const vlang=()=>{const k=Object.keys(VL).find(x=>S.lang.startsWith(x));return k?VL[k]:"en-IN"};
 const vst=h("span",{class:"vst"},SR?"Tap the mic and ask your question out loud.":"Voice input needs Chrome, Edge or Safari."),say=h("input",{type:"checkbox"});say.checked=localStorage.getItem("fq_speak")!=="0";say.onchange=()=>{localStorage.setItem("fq_speak",say.checked?"1":"0");if(!say.checked&&window.speechSynthesis)speechSynthesis.cancel()};
 const vsay=(t,k)=>{vst.textContent=t;vst.className="vst "+(k||"")};
 const speak=t=>{if(!window.speechSynthesis||!t)return;const x=String(t).replace(/```[\s\S]*?```/g," ").replace(/\[(\d+)\]/g," ").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/[*_`#>|]/g," ").replace(/\s+/g," ").trim().slice(0,450);if(!x)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang=vlang();speechSynthesis.speak(u)};
 const mic=h("button",{class:"btn mic",type:"button",title:"Ask with your voice",onclick:()=>{if(rec){try{rec.stop()}catch(e){}return}
  if(!SR)return vsay("Your browser has no speech recognition. Use Chrome, Edge or Safari, or type your question.","err");
  if(window.speechSynthesis)speechSynthesis.cancel();const r=new SR();rec=r;r.lang=vlang();r.interimResults=true;r.continuous=false;let fin="",failed=false;
  r.onstart=()=>{mic.classList.add("on");vsay("Listening… speak your question now.","on")};
  r.onresult=e=>{let tmp="";for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];if(x.isFinal)fin+=x[0].transcript;else tmp+=x[0].transcript}inp.value=(fin+tmp).trim()};
  r.onerror=e=>{failed=true;const M={"not-allowed":"Microphone blocked. Allow the microphone for this site (lock icon in the address bar) and try again.","service-not-allowed":"Microphone blocked for this page. Open the app in its own browser tab and allow the microphone.","no-speech":"I did not hear anything. Tap the mic and try again.","audio-capture":"No microphone was found.","network":"Speech recognition needs an internet connection.","aborted":""};vsay(e.error in M?M[e.error]:"Voice error: "+e.error,e.error==="aborted"?"":"err")};
  r.onend=()=>{rec=null;mic.classList.remove("on");const q=(fin||inp.value).trim();if(failed)return;if(q){vsay("Heard: “"+q+"”");viaVoice=true;send(q)}else vsay("I did not catch that. Tap the mic and try again.","err")};
  try{r.start()}catch(e){rec=null;vsay("Could not start the microphone. Try again.","err")}}},"🎤");
 const vbar=h("div",{class:"vbar"},vst,h("label",{title:"Read the answer aloud when you ask by voice"},say,"🔊 Read answers aloud"));
 el.append(h("div",{style:"display:flex;gap:8px;align-items:center;flex-wrap:wrap"},h("button",{class:"btn sm",onclick:newChat},"+ New chat"),hsel,h("button",{class:"btn sm ghost",onclick:delChat,title:"Delete this chat"},"Delete"),h("b",{style:"margin-left:8px"},"Answer language"),lang,h("span",{class:"sub",style:"margin:0"},"NLLB-200 translates in and out · ↑ recalls your last questions")),msgs,h("div",{class:"cin"},inp,dl,mic,h("button",{class:"btn primary",onclick:()=>send(inp.value)},"Ask")),vbar);return{el,update(){}}};


// ---------------------------------------------------------------- shell
const UI={};
UI.logout=async()=>{try{await Promise.race([api("/api/logout",{json:{}}),new Promise(r=>setTimeout(r,2500))])}catch(e){}try{localStorage.clear();sessionStorage.clear()}catch(e){}S.me=null;location.replace(location.pathname)};
UI.openEntity=async id=>{if(!id)return;$("#dt").textContent=id;$("#db").replaceChildren(h("div",{class:"boot"},h("div",{class:"spin"}),"Loading…"));$("#drawer").classList.add("on");const d=await api("/api/detail/"+encodeURIComponent(id));if(d.title===undefined){$("#db").replaceChildren(h("div",{class:"callout warn"},d.msg||"Not available"));return}$("#dt").textContent=d.title||id;$("#db").replaceChildren();mountList($("#db"),d.blocks||[],"d");translateUI($("#db"))};
UI.closeDrawer=()=>$("#drawer").classList.remove("on");
UI.go=(id,tab,params)=>{S.page=id;S.tab=tab||null;S.params=params||{};history.replaceState(null,"","#"+id+(S.tab?":"+S.tab:""));loadPage(false);renderNav()};
async function loadPage(silent){const seq=++S.seq;clearTimeout(S.timer);const q=new URLSearchParams();if(S.tab)q.set("tab",S.tab);if(Object.keys(S.params).length)q.set("p",JSON.stringify(S.params));
 if(!silent){S.tree=null;$("#blocks").replaceChildren(h("div",{class:"boot"},h("div",{class:"spin"}),"Loading…"))}
 const t=performance.now();const d=await api(`/api/page/${S.page}?`+q);if(seq!==S.seq)return;
 if(d.blocks===undefined){$("#blocks").replaceChildren(h("div",{class:"callout error"},d.msg||"Could not load"));return}
 S.ms=Math.round(performance.now()-t);$("#ttl").textContent=d.title;$("#sub").textContent=d.sub||"";document.title=d.title+" · "+S.me.name;
 const tabs=$("#tabs");tabs.replaceChildren(...(d.tabs||[]).map(x=>h("b",{class:(S.tab||d.tabs[0].id)===x.id?"on":"",onclick:()=>{S.params={};UI.go(S.page,x.id)}},x.label)));tabs.style.display=d.tabs?"":"none";
 $("#acts").replaceChildren(...(d.actions||[]).map(a=>h("button",{class:"btn "+(a.tone||"primary"),onclick:async e=>{e.target.disabled=true;const r=await api(a.url,{json:{}});toast(r.msg,!r.ok);e.target.disabled=false;reloadPage(true)}},a.label)));
 const box=$("#blocks");const focus=document.activeElement&&box.contains(document.activeElement)&&["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName);
 if(!S.tree||silent===false||!S.tree.ok){box.replaceChildren();S.tree={hs:mountList(box,d.blocks,"p"),ok:1,id:S.page,tab:S.tab};translateUI(box)}else S.tree.hs=updList(box,S.tree.hs,d.blocks,"p");
 S.live=d.live||0;sched()}
function sched(){clearTimeout(S.timer);if(S.live&&S.lang==="English"||S.live&&true)S.timer=setTimeout(()=>{if(!document.hidden)loadPage(true);else sched()},S.live*1000)}
function reloadPage(soft){loadPage(!!soft)}
async function translateUI(root){if(S.lang==="English")return;const nodes=[];const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.nodeValue.trim();if(t.length>2&&/[A-Za-z]{3}/.test(t)&&!n.parentElement.closest("script,style,pre,code,.m.u,.mono,.noTr,input,select,option")&&!n._tr&&!(n.parentElement.closest("td")&&t.split(/\s+/).length<4)&&!/^[A-Z]{2,6}-?[A-Z]?\d+$/.test(t))nodes.push(n)}
 const list=nodes.slice(0,300);if(!list.length)return;const r=await api("/api/translate_batch",{json:{texts:list.map(n=>n.nodeValue.trim()),lang:S.lang}});if(r.out)list.forEach((n,i)=>{if(r.out[i]){n.nodeValue=r.out[i];n._tr=1}})}
const GROUPS=[["Assistant",["copilot","approvals"]],["Agents",["workforce","outlets","inventory","marketing","sentiment","audit","route","quotes","carriers","weather","margin","customs"]],["Insights",["twin","reports","notifications"]],["Platform",["feeds","admin","profile"]]];
function renderNav(){const nav=$("#nav");if(!nav)return;const items=[];const used=new Set();const mk=(m,grp="")=>h("div",{class:"nav"+(m.id===S.page?" on":"")+(m.id==="command"?" cmd":""),"data-id":m.id,"data-grp":grp,onclick:()=>UI.go(m.id)},icon(m.icon),h("span",null,m.label.replace(/^Agent \d+ · /,"")),h("em",{class:"bd",style:"display:none"}));
 GROUPS.forEach(([g,ids])=>{const ms=S.me.menu.filter(m=>ids.includes(m.id));if(!ms.length)return;const gk=g.toLowerCase();items.push(h("div",{class:"ngrp","data-grp":gk},h("i",{class:"gdot"}),h("span",null,g)));ms.forEach(m=>{used.add(m.id);items.push(mk(m,gk))})});
 S.me.menu.filter(m=>!used.has(m.id)&&m.id!=="command").forEach(m=>items.push(mk(m,"other")));const c=S.me.menu.find(m=>m.id==="command");if(c){items.push(h("div",{class:"nav-sep"}));items.push(mk(c,"command"))}
 nav.replaceChildren(...items);updBadges()}
// ---- command palette (Ctrl/Cmd+K): pages, entities, ask the copilot
UI.palette=()=>{if($(".kpal"))return;let sel=0,rows=[];const inp=h("input",{placeholder:"Jump to a page, open an entity (e.g. OUT-007, QTE-0012, SHP-…), or ask the Copilot…"}),lst=h("div",{class:"lst"}),ov=h("div",{class:"kpal",onclick:e=>{if(e.target===ov)close()}},h("div",null,inp,lst));
 const close=()=>{ov.remove();document.removeEventListener("keydown",kd,true)};
 const build=()=>{const q=inp.value.trim(),ql=q.toLowerCase();rows=[];S.me.menu.filter(m=>!ql||m.label.toLowerCase().includes(ql)||m.id.includes(ql)).forEach(m=>rows.push({g:"Pages",t:m.label.replace(/^Agent \d+ · /,""),s:"go to",f:()=>UI.go(m.id)}));
  if(/^[A-Za-z]{2,5}-?[A-Za-z]?\d+$/.test(q))rows.unshift({g:"Open",t:q.toUpperCase(),s:"entity",f:()=>UI.openEntity(q.toUpperCase())});
  if(q.length>2)rows.push({g:"Ask",t:"Ask the Copilot: "+q,s:"agents + RAG",f:()=>{UI.go("copilot");setTimeout(()=>{const i=document.querySelector(".cin input");if(i){i.value=q;i.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter"}))}},700)}});
  rows.push({g:"Account",t:"Sign out",s:"",f:()=>UI.logout()});if(sel>=rows.length)sel=rows.length-1;
  let last="";lst.replaceChildren(...rows.flatMap((r,i)=>{const e=[];if(r.g!==last){last=r.g;e.push(h("div",{class:"gl"},r.g))}e.push(h("div",{class:"it"+(i===sel?" on":""),onclick:()=>{close();r.f()}},r.t,h("small",null,r.s)));return e}))};
 const kd=e=>{if(e.key==="Escape"){close()}else if(e.key==="ArrowDown"){sel=Math.min(rows.length-1,sel+1);build();e.preventDefault()}else if(e.key==="ArrowUp"){sel=Math.max(0,sel-1);build();e.preventDefault()}else if(e.key==="Enter"&&document.activeElement===inp){const r=rows[sel];if(r){close();r.f()}}};
 document.addEventListener("keydown",kd,true);inp.addEventListener("input",()=>{sel=0;build()});document.body.append(ov);build();inp.focus()};
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&S.me){e.preventDefault();UI.palette()}});
function updBadges(){const p=S.pulse;if(!p)return;const cc=$('.nav[data-id="command"] .bd');if(cc){const n=p.critical;cc.style.display=n?"":"none";cc.textContent=n;cc.className="bd"}const ap=$('.nav[data-id="approvals"] .bd');if(ap){const n=p.proposed;ap.style.display=n?"":"none";ap.textContent=n;ap.className="bd a"}
 const g=p.gpu||{};$("#gpu").innerHTML=`<span class="dot ${g.cuda?"g":"r"}"></span>${g.cuda?esc(g.name||"GPU")+" · "+g.used+"/"+g.total+" GB":"NO GPU"} · LLM ${g.llm==="downloading"?"downloading "+(g.llm_done||0)+"/"+(g.llm_total||"?")+" GB":g.llm} · NLLB ${g.nllb}${g.tok_s?" · "+g.tok_s+" tok/s":""}`;
 $("#hl").innerHTML=`<span class="dot g live"></span>live · health ${p.health==null?"–":Math.round(p.health)} · open ${p.open} · crit ${p.critical} · cycle ${p.cycles}`;$("#warn").style.display=g.cuda?"none":"";if(!p.worker_alive)$("#hl").innerHTML+=' · <b style="color:#e5484d">worker down</b>'}
function openStream(){if(S.es)S.es.close();const es=new EventSource("/api/stream");S.es=es;es.onmessage=e=>{const p=JSON.parse(e.data);if(p.error)return;const old=S.pulse;S.pulse=p;updBadges();if(old&&p.dec!==old.dec&&S.live)loadPage(true)};es.onerror=()=>{}}
// ---------------------------------------------------------------- auth screens
UI.refreshChip=()=>{const c=$("#mychip");if(!c||!S.me)return;c.replaceChildren(avEl({username:S.me.user.username,avatar:S.me.avatar},"sm"),h("div",null,h("b",null,S.me.user.username),h("small",null,"My profile")))};
// ---------------------------------------------------------------- Milestone 2 sign-in screens (ported into Milestone 3)
// One username/e-mail + password form. Nobody picks a role: the server reads the account's role from the database after sign-in.
const _sleep=ms=>new Promise(r=>setTimeout(r,ms));
const AUTHTHEME={get:()=>localStorage.getItem("fq_theme")||(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"),apply(){document.documentElement.dataset.theme=AUTHTHEME.get()},toggle(){localStorage.setItem("fq_theme",AUTHTHEME.get()==="dark"?"light":"dark");AUTHTHEME.apply()}};
const pwScore=p=>PW_RULES.filter(r=>r[1](p||"")).length;
function pwMeter(inputEl){const bars=[0,1,2,3].map(()=>h("i")),box=h("div",{class:"meter"},bars),chips=PW_RULES.map(r=>h("span",null,r[0])),rules=h("div",{class:"rules"},chips);
 const up=()=>{const p=inputEl.value,s=pwScore(p),lvl=s<=2?1:s===3?2:s===4?3:4;bars.forEach((b,i)=>{b.className=p&&i<lvl?"on"+lvl:""});chips.forEach((c,i)=>{c.className=PW_RULES[i][1](p)?"ok":""})};inputEl.addEventListener("input",up);up();return h("div",null,box,rules)}
const validEmail=e=>{if(!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(e))return false;const[l,d]=e.split("@"),i=d.lastIndexOf("."),host=d.slice(0,i),tld=d.slice(i+1),n=s=>(s.match(/[A-Za-z]/g)||[]).length;return n(l)>=2&&n(host)>=2&&tld.length>=2};
function field(label,input,hint){const w=h("div",{class:"afld"},h("label",null,label),input.nodeType&&input.classList.contains("iw")?input:h("div",{class:"iw"},input));if(hint)w.append(h("div",{class:"hint"},hint));return w}
function passField(label,id,ph){const inp=h("input",{type:"password",id,placeholder:ph||"",autocomplete:"off"}),eye=h("button",{type:"button",class:"eye",onclick:()=>{const s=inp.type==="password";inp.type=s?"text":"password";eye.textContent=s?"Hide":"Show"}},"Show");return{inp,el:h("div",{class:"afld"},h("label",null,label),h("div",{class:"iw"},inp,eye))}}
const msgBox=()=>{const b=h("div",{style:"display:none"});b.show=(t,k)=>{b.className="amsg "+(k||"err");b.textContent=t;b.style.display=""};b.hide=()=>{b.style.display="none"};return b};
async function busy(btn,label,fn){const old=btn.textContent;btn.disabled=true;btn.textContent=label;try{return await fn()}finally{btn.disabled=false;btn.textContent=old}}
const feat=(i,t)=>h("div",{class:"feat"},h("i",null,i),t);
function authShell(heroTag,heroTitle,heroText,feats,card,showPromo,mode){
 return h("div",{class:"auth-shell"},h("div",{class:"orb o1"}),h("div",{class:"orb o2"}),h("div",{class:"orb o3"}),
  h("div",{class:"auth-top"},h("div",{class:"brand"},h("i",null,icon("radar")),h("div",null,"FreightQuote AI",h("small",null,"Infosys Springboard Internship 7.0 · Batch 4"))),h("label",{class:"theme-sw",onclick:()=>{AUTHTHEME.toggle();if(mode)renderAuth(mode.v)}},h("span",null,AUTHTHEME.get()==="dark"?"Dark":"Light"),h("i"))),
  h("div",{class:"auth-grid"},
   h("div",{class:"hero-l"},h("span",{class:"tag"},heroTag),h("h2",null,heroTitle),h("p",null,heroText),
    showPromo?h("div",{class:"promo"},h("img",{src:"/static/promo.webp",alt:"Infosys Springboard",onerror:e=>e.target.parentElement.style.display="none"})):null,
    h("div",{class:"feats"},...feats)),
   h("div",{class:"auth-card"},card)),
  h("div",{class:"auth-foot"},"Passwords are stored as salted hashes · your role is read from your account after sign-in"))}
function renderAuth(mode,note){const app=$("#app");mode=mode||"login";AUTHTHEME.apply();const pub=S.pub||{};let card;const cur={v:mode};
 const seg=()=>h("div",{class:"seg"},h("b",{class:mode==="login"?"on":"",onclick:()=>renderAuth("login")},"Sign in"),h("b",{class:mode==="signup"?"on":"",onclick:()=>renderAuth("signup")},"Sign up"));
 const msg=msgBox();if(note)msg.show(note.t,note.k);else if(S.authMsg){msg.show(S.authMsg,"info");S.authMsg=null}
 const stage=(pub.stage&&pub.stage!=="ready")?h("div",{class:"amsg info"},"Starting up: "+pub.stage+" (you can sign in already)"):null;
 if(mode==="login"){
  const id=h("input",{type:"text",placeholder:"Username or email",autocomplete:"username"});
  const pw=passField("Password","lp","Your password");
  const btn=h("button",{class:"abtn",type:"submit"},"Sign in");
  const go=async e=>{
   e&&e.preventDefault();msg.hide();
   if(!id.value.trim()||!pw.inp.value)return msg.show("Please fill in all fields.");
   await busy(btn,"Signing in…",async()=>{
    const r=await api("/api/login",{json:{login:id.value.trim(),password:pw.inp.value}});
    if(r.ok){S.me=null;render()}else{msg.show(r.msg||"Sign in failed.","err")}
   });
  };
  const demo=(pub.demo||[]).length?h("div",{class:"demo-box"},h("div",{style:"margin-bottom:8px"},"Demo accounts (click to fill in). Each one opens the workspace of its own role."),h("div",{class:"demo"},...pub.demo.map(d=>h("span",{class:"chip",onclick:()=>{id.value=d.email;pw.inp.value=d.pw;pw.inp.focus()}},d.role)))):null;
  card=h("form",{onsubmit:go},seg(),h("h1",null,"Welcome back"),
   h("p",{class:"lead"},"Sign in with your account credentials. Your assigned access is loaded automatically."),
   stage,msg,field("Username or email",id),pw.el,
   h("div",{class:"arow"},h("span",{class:"hint"},"Accounts lock after 5 wrong passwords."),
    h("button",{type:"button",class:"alink",onclick:()=>renderAuth("forgot")},"Forgot password?")),btn,demo);
  if(S.prefill){id.value=S.prefill;S.prefill=null}
  setTimeout(()=>(id.value?pw.inp:id).focus(),50)}
  else if(mode==="signup"){const un=h("input",{type:"text",placeholder:"letters, numbers, underscore",autocomplete:"username",maxlength:30}),em=h("input",{type:"email",placeholder:"name@company.com",autocomplete:"email"}),rl=h("select",null,(pub.roles||["Operations Manager","Freight Broker","Auditor","Customer"]).map(x=>h("option",{value:x,selected:x==="Customer"},x))),pw=passField("Password","sp","Create a strong password"),cp=passField("Confirm password","sc","Repeat the password"),
   q=h("select",null,(pub.questions||[]).map(x=>h("option",{value:x},x))),an=h("input",{type:"text",placeholder:"Your answer (used to reset your password)",autocomplete:"off"}),btn=h("button",{class:"abtn",type:"submit"},"Create account");
  const otp=h("input",{type:"text",inputmode:"numeric",maxlength:6,placeholder:"6-digit code from your e-mail",autocomplete:"off"});
  const sendCode=h("button",{type:"button",class:"alink",onclick:async()=>{msg.hide();if(!validEmail(em.value.trim().toLowerCase()))return msg.show("Enter a valid email first.");const r=await api("/api/otp",{json:{email:em.value.trim(),purpose:"register"}});msg.show(r.msg,r.ok?"ok":"err")}},"E-mail me a code");
  const go=async e=>{e.preventDefault();msg.hide();const u=un.value.trim(),m=em.value.trim().toLowerCase();
   if(!u||!m||!pw.inp.value||!cp.inp.value||!an.value.trim())return msg.show("All fields are mandatory.");if(!/^[A-Za-z0-9_]{3,30}$/.test(u))return msg.show("Username must be 3-30 characters: letters, numbers or underscore only.");
   if(!validEmail(m))return msg.show("Enter a valid email (at least 2 letters before @, between @ and the dot, and after the dot).");const bad=PW_RULES.find(r=>!r[1](pw.inp.value));if(bad)return msg.show("Password rule missing: "+bad[0]+".");if(pw.inp.value!==cp.inp.value)return msg.show("Password and Confirm Password do not match.");
   if(pub.email_enabled&&!otp.value.trim())return msg.show("Enter the 6-digit code that was e-mailed to you (use \"E-mail me a code\").");
   await busy(btn,"Creating account…",async()=>{const r=await api("/api/register",{json:{username:u,email:m,password:pw.inp.value,role:rl.value,sq:q.value,sa:an.value.trim(),otp:otp.value.trim()}});if(r.ok){S.prefill=u;renderAuth("login",{t:r.msg+" Enter your password to sign in.",k:"ok"})}else msg.show(r.msg||"Sign up failed.")})};
  card=h("form",{onsubmit:go},seg(),h("h1",null,"Create your account"),h("p",{class:"lead"},"Select your role (except Admin) and create your account."),msg,field("Username",un),field("Email",em),field("Role",rl),pw.el,pwMeter(pw.inp),h("div",{style:"height:12px"}),cp.el,field("Security question",q),field("Security answer",an),
   pub.email_enabled?field("E-mail code",otp,undefined):null,pub.email_enabled?h("div",{style:"margin:-6px 0 12px"},sendCode):null,btn)}
 else{let method=pub.email_enabled?"otp":"question",step=1,email="",uname="",question="";const draw=()=>{const m2=msgBox(),box=h("div");
   const tabs=h("div",{class:"seg"},h("b",{class:method==="otp"?"on":"",onclick:()=>{method="otp";step=1;draw()}},"Email code"),h("b",{class:method==="question"?"on":"",onclick:()=>{method="question";step=1;draw()}},"Security question"));
   const back=h("div",{style:"margin-top:14px;text-align:center"},h("button",{type:"button",class:"alink",onclick:()=>renderAuth("login")},"← Back to sign in"));
   const head=[tabs,h("h1",null,"Reset your password"),h("p",{class:"lead"},step===1?(method==="otp"?"We will e-mail you a 6-digit code.":"Answer your security question to continue."):"Choose a new password."),m2];
   const np=passField("New password","np","New password"),nc=passField("Confirm new password","nc","Repeat the new password");
   const pwOk=()=>{const bad=PW_RULES.find(r=>!r[1](np.inp.value));if(bad){m2.show("Password rule missing: "+bad[0]+".");return false}if(np.inp.value!==nc.inp.value){m2.show("Password and Confirm Password do not match.");return false}return true};
   if(method==="otp"&&step===1){const em=h("input",{type:"email",placeholder:"name@company.com"}),btn=h("button",{class:"abtn",type:"submit"},"Send code");if(!pub.email_enabled)m2.show("E-mail sending is not configured on this server. Use the security question instead.","info");
    box.append(h("form",{onsubmit:async e=>{e.preventDefault();m2.hide();if(!validEmail(em.value.trim()))return m2.show("Enter a valid email address.");email=em.value.trim().toLowerCase();await busy(btn,"Sending…",async()=>{const r=await api("/api/otp",{json:{email,purpose:"reset"}});if(r.ok){step=2;draw()}else m2.show(r.msg)})}},...head,field("Registered email",em),btn,back))}
   else if(method==="otp"){const code=h("input",{type:"text",inputmode:"numeric",maxlength:6,placeholder:"6-digit code",style:"letter-spacing:6px;font-weight:700;text-align:center"}),btn=h("button",{class:"abtn",type:"submit"},"Reset password");m2.show("If this email is registered, a 6-digit code was sent. It is valid for 10 minutes.","info");
    box.append(h("form",{onsubmit:async e=>{e.preventDefault();m2.hide();if(!/^\d{6}$/.test(code.value.trim()))return m2.show("Please enter the 6-digit code.");if(!pwOk())return;
     await busy(btn,"Resetting…",async()=>{const r=await api("/api/reset",{json:{email,otp:code.value.trim(),password:np.inp.value}});if(r.ok)renderAuth("login",{t:r.msg,k:"ok"});else m2.show(r.msg)})}},...head,field("Verification code",code),np.el,pwMeter(np.inp),h("div",{style:"height:12px"}),nc.el,btn,back))}
   else if(step===1){const un=h("input",{type:"text",placeholder:"Your username or email"}),btn=h("button",{class:"abtn",type:"submit"},"Continue");
    box.append(h("form",{onsubmit:async e=>{e.preventDefault();m2.hide();if(!un.value.trim())return m2.show("Please enter your username or email.");uname=un.value.trim();await busy(btn,"Checking…",async()=>{const r=await api("/api/question?email="+encodeURIComponent(uname));if(r.q){question=r.q;step=2;draw()}else m2.show("No account found with that username or email.")})}},...head,field("Username or email",un),btn,back))}
   else{const an=h("input",{type:"text",placeholder:"Your answer",autocomplete:"off"}),btn=h("button",{class:"abtn",type:"submit"},"Reset password");
    box.append(h("form",{onsubmit:async e=>{e.preventDefault();m2.hide();if(!an.value.trim())return m2.show("Please enter your answer.");if(!pwOk())return;
     await busy(btn,"Resetting…",async()=>{const r=await api("/api/reset",{json:{email:uname,answer:an.value.trim(),password:np.inp.value}});if(r.ok)renderAuth("login",{t:r.msg,k:"ok"});else m2.show(r.msg)})}},...head,h("div",{class:"amsg info"},question),field("Your answer",an),np.el,pwMeter(np.inp),h("div",{style:"height:12px"}),nc.el,btn,back))}
   card.replaceChildren(box)};card=h("div");draw()}
 app.replaceChildren(authShell("MILESTONE 4 · AGENTIC PLATFORM","Freight quotes, routes and risk. One secure workspace for every role.","Live AI agents price spot quotes, rank carriers, watch the weather and clear customs, and wait for a human to approve what matters. Sign in to see exactly what your role is allowed to do.",
  [feat("🔐","Secure sessions · salted password hashing"),feat("🛡️","Role-based access control"),feat("🤖","Copilot with RAG and 37 languages"),feat("⛈️","Live agents, simulators and digital twin")],card,true,cur))}
function authView(pub){S.pub=pub;renderAuth("login")}
function pwView(){const app=$("#app"),u=S.me.user,msg=msgBox();AUTHTHEME.apply();
 const cur=passField("Temporary password","fc0","The password your administrator gave you"),np=passField("New password","fc1","Create a strong password"),cf=passField("Confirm new password","fc2","Repeat the new password"),btn=h("button",{class:"abtn",type:"submit"},"Save and continue");
 const go=async e=>{e.preventDefault();msg.hide();if(!cur.inp.value||!np.inp.value||!cf.inp.value)return msg.show("All fields are mandatory.");const bad=PW_RULES.find(r=>!r[1](np.inp.value));if(bad)return msg.show("Password rule missing: "+bad[0]+".");if(np.inp.value!==cf.inp.value)return msg.show("Password and Confirm Password do not match.");
  await busy(btn,"Saving…",async()=>{const r=await api("/api/profile/password",{json:{old:cur.inp.value,new:np.inp.value,confirm:cf.inp.value}});if(r.ok){toast("Password updated. Welcome!");S.me=null;render()}else msg.show(r.msg)})};
 const card=h("form",{onsubmit:go},h("h1",null,"Welcome, "+u.username),h("p",{class:"lead"},"Set a new password to continue."),msg,cur.el,np.el,pwMeter(np.inp),h("div",{style:"height:12px"}),cf.el,btn,h("div",{style:"margin-top:14px;text-align:center"},h("button",{type:"button",class:"alink",onclick:()=>UI.logout()},"Sign out")));
 app.replaceChildren(authShell("ONE QUICK STEP","Choose your own password","Your administrator gave you a temporary password. Set a new one that only you know. You will then reach your workspace.",[feat("🔐","Stored as a salted PBKDF2 hash"),feat("🛡️","Same rules as sign-up")],card,false,null))}

async function render(){const app=$("#app");if(S.es){S.es.close();S.es=null}clearInterval(S.hb);document.documentElement.removeAttribute("data-theme");
 const pub=await api("/api/public");S.pub=pub;
 if(!S.me){const m=await api("/api/me");if(m.user)S.me=m}
 if(!S.me)return authView(pub);
 if(S.me.user.must_change)return pwView();
 S.hb=setInterval(()=>{if(!document.hidden)api("/api/ping")},60000);          // keeps this user "Active" on the Admin page
 app.replaceChildren(h("div",{class:"side"},h("div",{class:"brand"},h("i",null,icon("radar")),h("div",null,S.me.name,h("small",null,S.me.user.role+" · "+S.me.user.email))),h("div",{class:"ksearch",onclick:()=>UI.palette()},"Search or ask…",h("kbd",null,"Ctrl K")),h("div",{id:"nav"}),h("div",{class:"sp"}),h("div",{class:"foot sub",style:"padding:8px"},h("button",{class:"btn sm",onclick:()=>UI.logout()},"Sign out"))),
  h("div",{class:"main"},h("div",{id:"warn",class:"warnbar",style:"display:none"},"No CUDA GPU detected: models run on CPU and will be slow. In Colab choose Runtime → Change runtime type → T4 GPU, then restart."),
   h("div",{class:"top"},h("div",null,h("h1",{id:"ttl"}),h("div",{class:"sub",id:"sub"})),h("div",{class:"sp"}),h("div",{id:"acts",style:"display:flex;gap:8px"}),h("span",{class:"chip",id:"hl"},"connecting…"),h("span",{class:"chip",id:"gpu"}),h("span",{class:"chip",id:"ist",title:"India Standard Time"}),(()=>{const s=h("select",{class:"in",style:"width:auto;padding:4px 8px",onchange:()=>{S.lang=s.value;localStorage.setItem("lang",S.lang);loadPage(false)}},...S.me.langs.map(l=>h("option",{value:l,selected:l===S.lang},l)));return s})()),
   h("div",{class:"content"},h("div",{class:"tabs",id:"tabs"}),h("div",{id:"pg"},h("div",{class:"blocks",id:"blocks"})))));

UI.refreshChip();renderNav();const hs=(location.hash||"").slice(1).split(":");const ok=S.me.menu.find(m=>m.id===hs[0]);S.page=ok?hs[0]:S.me.menu[0].id;S.tab=ok&&hs[1]||null;S.params={};
 loadPage(false);openStream();api("/api/pulse").then(p=>{if(!p.error){S.pulse=p;updBadges()}})}
window.UI=UI;render();

;(()=>{const f=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",weekday:"short",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",hour12:true});const t=()=>{const e=document.getElementById("ist");if(e)e.textContent="🕐 "+f.format(new Date())+" IST"};t();setInterval(t,1000)})();
