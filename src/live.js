/* ===================== LIVE DATA (auto-refreshes every 30 min) ===================== */
const REFRESH_MIN=30;
const ABBR={Alabama:"AL",Alaska:"AK",Arizona:"AZ",Arkansas:"AR",California:"CA",Colorado:"CO",Connecticut:"CT",Delaware:"DE","District of Columbia":"DC",Florida:"FL",Georgia:"GA",Hawaii:"HI",Idaho:"ID",Illinois:"IL",Indiana:"IN",Iowa:"IA",Kansas:"KS",Kentucky:"KY",Louisiana:"LA",Maine:"ME",Maryland:"MD",Massachusetts:"MA",Michigan:"MI",Minnesota:"MN",Mississippi:"MS",Missouri:"MO",Montana:"MT",Nebraska:"NE",Nevada:"NV","New Hampshire":"NH","New Jersey":"NJ","New Mexico":"NM","New York":"NY","North Carolina":"NC","North Dakota":"ND",Ohio:"OH",Oklahoma:"OK",Oregon:"OR",Pennsylvania:"PA","Rhode Island":"RI","South Carolina":"SC","South Dakota":"SD",Tennessee:"TN",Texas:"TX",Utah:"UT",Vermont:"VT",Virginia:"VA",Washington:"WA","West Virginia":"WV",Wisconsin:"WI",Wyoming:"WY"};
const VIR={Flu:{col:"#a78bff",emoji:"🤒"},COVID:{col:"#00ffa3",emoji:"😷"},RSV:{col:"#b6ff00",emoji:"👶"}};
const LC={};let LAST_CHECK=0;
function cached(k,fn){const c=LC[k];if(c&&Date.now()-c.t<REFRESH_MIN*6e4)return c.p;const p=fn().catch(e=>{delete LC[k];throw e});LC[k]={t:Date.now(),p};return p}
function clearLive(){for(const k in LC)delete LC[k]}
const soda=(id,q)=>fetch(`https://data.cdc.gov/resource/${id}.json?$query=${encodeURIComponent(q)}`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const getJSON=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const daysAgo=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const fmtD=d=>d?new Date(String(d).slice(0,10)+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"}):"—";
const sq=s=>String(s).replace(/"/g,"");
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const num=n=>isFinite(n)?(+n).toLocaleString():"—";
function spark(vals,col,h=26){vals=vals.filter(v=>isFinite(v));if(vals.length<2)return"";const mx=Math.max(...vals,.01),n=vals.length;
 return `<svg viewBox="0 0 100 ${h}" width="100%" height="${h}" preserveAspectRatio="none" style="display:block;margin-top:4px"><polyline fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${vals.map((v,j)=>`${(j*100/(n-1)).toFixed(1)},${(h-2-v/mx*(h-4)).toFixed(1)}`).join(" ")}"/></svg>`}
function trend(now,prev,label="vs last week"){if(!isFinite(now)||!isFinite(prev))return["",""];if(!prev&&!now)return["● steady","#ffe600"];const ch=prev?(now-prev)/prev*100:100;
 if(ch>=10)return[`▲ up ${Math.round(ch)}% ${label}`,"#ff5c5c"];if(ch<=-10)return[`▼ down ${Math.round(-ch)}% ${label}`,"#b6ff00"];return[`● steady ${label}`,"#ffe600"]}
async function renderInto(sel,p,fn,bare){try{const v=await p;const el=$(sel);if(el)el.innerHTML=fn(v)}catch(e){console.warn(sel,e);const el=$(sel);
 const msg=`Couldn't reach CDC right now. <a target="_blank" rel="noopener" href="https://www.cdc.gov/respiratory-viruses/data/index.html">Open CDC data ↗</a>`;if(el)el.innerHTML=bare?msg:`<div class="card">${msg}</div>`}}

/* ---- fetchers ---- */
function fetchDaily(geo){return cached("daily_"+geo,()=>soda("vjzj-u7u8",`SELECT date,pathogen,percent_visits WHERE geography="${sq(geo)}" AND pathogen in ("COVID","Influenza","RSV") AND date>="${daysAgo(45)}" ORDER BY date ASC LIMIT 500`).then(rows=>{
 const k={COVID:"COVID",Influenza:"Flu",RSV:"RSV"},m={Flu:[],COVID:[],RSV:[]};rows.forEach(r=>m[k[r.pathogen]].push(+r.percent_visits));return{geo,m,last:rows.length?rows[rows.length-1].date:null}}))}
const AGES=[["0-<1 yr","👶 Babies under 1"],["1-4 yr","🧒 Ages 1–4"],["5-17 yr","🎒 Ages 5–17"],["Overall","👥 Everyone"]];
const NETS=[["RSV-NET","RSV"],["FluSurv-NET","Flu"],["COVID-NET","COVID"]];
function fetchKids(){return cached("kids",()=>soda("kvib-3txy",`SELECT surveillance_network,date,age_category,estimate WHERE state="Overall" AND race="All" AND sex="All" AND data_type="Weekly Rate" AND rate_type="Observed" AND age_category in (${AGES.map(a=>`"${a[0]}"`).join(",")}) AND surveillance_network in ("RSV-NET","FluSurv-NET","COVID-NET") AND date>="${daysAgo(80)}" ORDER BY date ASC LIMIT 2000`).then(rows=>{
 const m={};rows.forEach(r=>{const k=r.surveillance_network+"|"+r.age_category;(m[k]=m[k]||new Map()).set(r.date,+r.estimate)});
 const s={};for(const k in m)s[k]=[...m[k].entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(x=>x[1]);
 return{s,last:rows.reduce((a,r)=>r.date>a?r.date:a,"")}}))}
function fetchKidsED(){return cached("kidsed",()=>soda("7xva-uux8",`SELECT week_end,pathogen,demographics_values,percent_visits WHERE demographics_type="Age Group" AND demographics_values in ("<1 year","1-4 years") AND pathogen in ("COVID-19","Influenza","RSV") AND week_end>="${daysAgo(35)}" ORDER BY week_end DESC LIMIT 60`))}
function fetchWW(st){return cached("ww_"+st,async()=>{const w=((await soda("atcp-73re",`SELECT max(week_end) AS w WHERE state_territory="${sq(st)}"`))[0]||{}).w;if(!w)return null;
 const rows=await soda("atcp-73re",`SELECT pathogen_target,site_wval_category,count(*) AS n WHERE state_territory="${sq(st)}" AND week_end="${String(w).slice(0,10)}" GROUP BY pathogen_target,site_wval_category`);
 let mz=null;const ab=(ABBR[st]||"").toLowerCase();if(ab){try{const base=`state_territory="${ab}" AND pcr_target="mev_wt" AND sample_collect_date>="${daysAgo(21)}"`;
  const [y,t]=await Promise.all([soda("akvg-8vrb",`SELECT count(distinct site) AS n WHERE ${base} AND pcr_target_detect="yes"`),soda("akvg-8vrb",`SELECT count(distinct site) AS n WHERE ${base}`)]);mz={yes:+(y[0]||{}).n||0,tot:+(t[0]||{}).n||0}}catch(e){}}
 return{w,rows,mz}})}
function fetchMeasles(){return cached("measles",async()=>{const B="https://www.cdc.gov/wcms/vizdata/measles/";const [y,wk,map]=await Promise.all(["MeaslesCasesYear.json","MeaslesCasesWeekly.json","MeaslesCasesMap.json"].map(f=>getJSON(B+f)));return{y,wk,map}})}
function fetchPert(st){return cached("pert_"+st,async()=>{let yr=new Date().getFullYear(),rows=[];for(let i=0;i<2&&!rows.length;i++,yr--)rows=await soda("x9gk-5huc",`SELECT states,year,week,m1,m3,m4 WHERE label="Pertussis" AND states in ("${sq(st)}","Total") AND year="${yr}" ORDER BY sort_order DESC LIMIT 40`);return rows})}
function measlesNums(m,st){const cy=Math.max(...m.y.data.map(r=>+r.year));const yc=y=>+((m.y.data.find(r=>+r.year===y)||{}).cases);const sc=y=>{const r=m.map.data.find(r=>r.geography===st&&+r.year===y);return r?+r.cases_calendar_year:NaN};
 return{cy,us:yc(cy),usPrev:yc(cy-1),st:sc(cy),stPrev:sc(cy-1)}}

/* ---- cards ---- */
function dailyCard(d,icon){const cell=v=>{const s=d.m[v];if(!s.length)return `<div class="stat"><div class="mini">${v}</div><div class="n">—</div></div>`;const [t,tc]=trend(avg(s.slice(-7)),avg(s.slice(-14,-7)));
  return `<div class="stat"><div class="mini">${VIR[v].emoji} ${v}</div><div class="n" style="color:${VIR[v].col}">${s[s.length-1].toFixed(1)}%</div><div class="trend" style="color:${tc}">${t}</div>${spark(s.slice(-28),VIR[v].col)}</div>`};
 return `<div class="card"><h3>${icon} ${esc(d.geo)}</h3><div class="mini" style="margin-bottom:8px">Daily · through ${fmtD(d.last)}</div><div class="statgrid">${["Flu","COVID","RSV"].map(cell).join("")}</div></div>`}
function cityCard(){return `<div class="card"><h3>🏙️ ${esc(S.settings.city)}</h3><p>CDC doesn't publish city-level daily numbers. Check your local dashboard:</p>${cityLinks().slice(0,2).map(([n,u])=>`<a class="newsitem" target="_blank" rel="noopener" href="${u}">${n} ↗</a>`).join("")}</div>`}
function kidsCards([k,ed]){const g=(net,age)=>k.s[net+"|"+age]||[];
 const rows=AGES.map(([age,lab])=>{const cells=NETS.map(([net,v])=>{const s=g(net,age);return{v,now:s[s.length-1],prev:s[s.length-2]}});const mx=Math.max(...cells.map(c=>c.now||0));
  return `<tr><td class="lab">${lab}</td>${cells.map(c=>{const [t,tc]=trend(c.now,c.prev,"");return `<td class="${c.now===mx&&mx>0?"top":""}" style="color:${VIR[c.v].col}">${isFinite(c.now)?c.now.toFixed(1):"—"}<small style="color:${tc}">${t}</small></td>`}).join("")}</tr>`}).join("");
 const b=v=>{const s=g(NETS.find(n=>n[1]===v)[0],"0-<1 yr");return s[s.length-1]};const rsv=b("RSV"),cov=b("COVID"),flu=b("Flu");
 let call="";if(rsv>0&&cov>0)call=rsv>=cov?`👶 Babies under 1: RSV is putting <b>${(rsv/cov).toFixed(1)}×</b> as many babies in the hospital as COVID this week${rsv>=flu?", and more than flu.":"."}`:`👶 Babies under 1: COVID hospitalizations are above RSV this week (${cov.toFixed(1)} vs ${rsv.toFixed(1)} per 100k).`;
 const wk=ed.length?ed[0].week_end:null;const er=(a,p)=>{const r=ed.find(x=>x.week_end===wk&&x.demographics_values===a&&x.pathogen===p);return r?(+r.percent_visits).toFixed(1)+"%":"—"};
 const PM=[["RSV","RSV"],["Flu","Influenza"],["COVID","COVID-19"]];
 return `<div class="card" style="grid-column:1/-1"><h3>🏥 Hospitalizations by age</h3><div class="mini">Per 100,000 people · week ending ${fmtD(k.last)} · U.S. (CDC RESP-NET)</div>${call?`<div class="callout">${call}</div>`:""}
 <div style="overflow-x:auto"><table class="kidtab"><tr><th></th>${NETS.map(([,v])=>`<th style="color:${VIR[v].col}">${v}</th>`).join("")}</tr>${rows}</table></div><p class="mini">Glowing box = top virus for that age. Arrows compare with the week before. The newest week usually gets revised up as hospital records come in.</p></div>
 <div class="card"><h3>🚑 ER visits: little ones</h3><div class="mini">% of all ER visits in each age group · U.S. · week ending ${fmtD(wk)}</div>${[["<1 year","👶 Under 1"],["1-4 years","🧒 Ages 1–4"]].map(([a,l])=>`<div style="margin:10px 0 4px;font-weight:800">${l}</div><div class="statgrid">${PM.map(([v,p])=>`<div class="stat"><div class="mini">${v}</div><div class="n" style="font-size:22px;color:${VIR[v].col}">${er(a,p)}</div></div>`).join("")}</div>`).join("")}</div>
 <div class="card"><h3>📈 Babies under 1: 10-week trend</h3>${NETS.map(([n,v])=>`<div class="mini" style="color:${VIR[v].col};font-weight:800;margin-top:8px">${v} · ${isFinite(b(v))?b(v).toFixed(1):"—"} per 100k</div>${spark(g(n,"0-<1 yr").slice(-10),VIR[v].col,34)}`).join("")}<p class="mini">Weekly hospitalizations per 100,000 babies.</p></div>`}
const WWCAT=[["Very Low","#3fd0ff"],["Low","#b6ff00"],["Moderate","#ffe600"],["High","#ff8a00"],["Very High","#ff3b3b"]];
const WWP=[["SARS-CoV-2","😷 COVID"],["Influenza A virus","🤒 Flu A"],["RSV","👶 RSV"]];
function wwCard(d){const st=S.settings.state;if(!d)return `<div class="card">No wastewater sites reporting for ${esc(st)} right now.</div>`;
 const bars=WWP.map(([p,l])=>{const rs=d.rows.filter(r=>r.pathogen_target===p);const tot=rs.reduce((a,r)=>a+(+r.n),0);if(!tot)return"";const c=Object.fromEntries(rs.map(r=>[r.site_wval_category,+r.n]));const hi=(c.High||0)+(c["Very High"]||0);
  return `<div style="margin:12px 0"><div class="row" style="justify-content:space-between;gap:6px"><b>${l}</b><span class="mini">${hi} of ${tot} sites High or Very High</span></div><div class="wwbar">${WWCAT.map(([k,col])=>c[k]?`<span title="${k}: ${c[k]} sites" style="width:${c[k]/tot*100}%;background:${col}"></span>`:"").join("")}</div></div>`}).join("");
 const mz=d.mz&&d.mz.tot?`<div class="callout" style="background:${d.mz.yes?"#ff3b3b":"#b6ff00"};color:${d.mz.yes?"#fff":"#000"}">🔴 Measles virus ${d.mz.yes?`found at <b>${d.mz.yes}</b> of ${d.mz.tot} sewage sites`:`not found at any of ${d.mz.tot} sewage sites`} tested in ${esc(st)} in the last 3 weeks.</div>`:"";
 return `<div class="card" style="grid-column:1/-1"><h3>🚽 ${esc(st)} sewage signal</h3><div class="mini">Week ending ${fmtD(d.w)}</div>${bars}<div class="row mini" style="gap:10px">${WWCAT.map(([k,col])=>`<span><span style="display:inline-block;width:12px;height:12px;background:${col};border:2px solid #000;border-radius:4px;vertical-align:middle"></span> ${k}</span>`).join("")}</div>${mz}</div>`}
const xLast=(a,b)=>a>0&&b>0&&a>b?` <span class="pill" style="background:#ff3b3b;color:#fff">${a/b>=10?Math.round(a/b):(a/b).toFixed(1)}× last year</span>`:"";
function measlesCard(m){const st=S.settings.state,n=measlesNums(m,st);const wk=m.wk.data.slice(-12),lw=wk[wk.length-1];
 return `<div class="card"><h3>🔴 Measles</h3><div class="mini">CDC · updated ${esc(m.y.lastUpdated||"")}</div>
 <div class="row" style="gap:22px;margin:10px 0;align-items:flex-start"><div><div class="mini">${esc(st)} · ${n.cy}</div><div class="big2" style="color:#ff5c5c">${num(n.st)}</div><div class="mini">${n.cy-1}: ${num(n.stPrev)}${xLast(n.st,n.stPrev)}</div></div>
 <div><div class="mini">U.S. · ${n.cy}</div><div class="big2">${num(n.us)}</div><div class="mini">${n.cy-1}: ${num(n.usPrev)}${xLast(n.us,n.usPrev)}</div></div></div>
 <div class="mini">U.S. new cases per week, last 12 weeks · latest: <b>${lw?num(lw.cases):"—"}</b> (week ending ${lw?fmtD(lw.week_end):"—"}; recent weeks fill in late)</div>${spark(wk.map(r=>+r.cases),"#ff5c5c",34)}
 <a class="newsitem" target="_blank" rel="noopener" href="https://www.cdc.gov/measles/data-research/index.html">CDC measles cases & outbreaks ↗</a></div>`}
function pertCard(rows){const st=S.settings.state,mine=rows.filter(r=>r.states===st),us=rows.filter(r=>r.states==="Total"),L=mine[0],U=us[0];
 if(!L&&!U)return `<div class="card"><h3>😮‍💨 Whooping cough</h3><p>No CDC weekly data yet this year.</p></div>`;
 const yoy=(a,b)=>{a=+a;b=+b;if(!b)return"";const ch=Math.round((a-b)/b*100);return ` <span class="pill" style="background:${ch>0?"#ff3b3b":"#b6ff00"};color:${ch>0?"#fff":"#000"}">${ch>0?"▲":"▼"} ${Math.abs(ch)}% vs this time last year</span>`};
 const R=L||U;
 return `<div class="card"><h3>😮‍💨 Whooping cough</h3><div class="mini">CDC NNDSS · ${R.year} week ${R.week} · provisional</div>
 <div class="row" style="gap:22px;margin:10px 0;align-items:flex-start">${L?`<div><div class="mini">${esc(st)} · this year</div><div class="big2" style="color:#ffe600">${num(L.m3)}</div><div class="mini">${num(L.m1)} new this week${yoy(L.m3,L.m4)}</div></div>`:""}
 ${U?`<div><div class="mini">U.S. · this year</div><div class="big2">${num(U.m3)}</div><div class="mini">${num(U.m1)} new this week${yoy(U.m3,U.m4)}</div></div>`:""}</div>
 ${L?`<div class="mini">${esc(st)} new cases per week, last 12 weeks</div>${spark(mine.slice(0,12).reverse().map(r=>+r.m1||0),"#ffe600",34)}`:""}
 <p class="mini">Babies under 2 months are too young for DTaP. Tdap in every pregnancy is their shield.</p>
 <a class="newsitem" target="_blank" rel="noopener" href="https://www.cdc.gov/pertussis/php/surveillance/index.html">CDC whooping cough data ↗</a></div>`}

/* ---- loaders ---- */
function stamp(){const c=$("#checked");if(c)c.textContent=`Checked ${new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})} · auto-refreshes every ${REFRESH_MIN} min`}
function loadLive(force){if(force)clearLive();LAST_CHECK=Date.now();const st=S.settings.state;
 renderInto("#pulse",Promise.all([fetchDaily(st),fetchDaily("United States")]),([a,b])=>dailyCard(a,"🗺️")+dailyCard(b,"🇺🇸")+cityCard());
 renderInto("#kids",Promise.all([fetchKids(),fetchKidsED().catch(()=>[])]),kidsCards);
 renderInto("#ww",fetchWW(st),wwCard);
 renderInto("#measles",fetchMeasles(),measlesCard);
 renderInto("#pert",fetchPert(st),pertCard);stamp()}
function loadPulse(force){if(force)clearLive();LAST_CHECK=Date.now();const st=S.settings.state;
 renderInto("#pulse_home",Promise.allSettled([fetchDaily(st),fetchKids(),fetchMeasles()]),([d,k,m])=>{let h="";
  if(d.status==="fulfilled"){const x=d.value;h+=["Flu","COVID","RSV"].map(v=>{const s=x.m[v];if(!s.length)return"";const [t,tc]=trend(avg(s.slice(-7)),avg(s.slice(-14,-7)),"");return `<div class="pulse"><b style="color:${VIR[v].col}">${VIR[v].emoji} ${v}</b><span>${s[s.length-1].toFixed(1)}% of ER visits</span><span style="color:${tc}">${t}</span></div>`}).join("")+`<div class="mini" style="margin-bottom:6px">${esc(st)} · daily · through ${fmtD(x.last)}</div>`}
  if(k.status==="fulfilled"){const s=k.value.s;const top=NETS.map(([n,v])=>{const a=s[n+"|0-<1 yr"]||[];return[v,a[a.length-1]]}).filter(x=>isFinite(x[1])).sort((a,b)=>b[1]-a[1]);if(top.length)h+=`<div class="pulse"><b>👶 Babies</b><span>${top.map(([v,n])=>`<span style="color:${VIR[v].col}">${v} ${n.toFixed(1)}</span>`).join(" · ")}</span></div><div class="mini" style="margin-bottom:6px">Hospitalized per 100k babies under 1, latest week</div>`}
  if(m.status==="fulfilled"){const n=measlesNums(m.value,st);h+=`<div class="pulse"><b style="color:#ff5c5c">🔴 Measles</b><span>${num(n.st)} cases in ${esc(st)} this year${xLast(n.st,n.stPrev)}</span></div>`}
  return h||"Couldn't reach CDC right now."},true)}
setInterval(()=>{const p=(location.hash||"#home").slice(1)||"home";if(p==="intel")loadLive(true);else if(p==="home")loadPulse(true)},REFRESH_MIN*6e4);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible"||Date.now()-LAST_CHECK<REFRESH_MIN*6e4)return;const p=(location.hash||"#home").slice(1)||"home";if(p==="intel")loadLive(true);else if(p==="home")loadPulse(true)});
