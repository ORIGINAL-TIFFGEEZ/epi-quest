/* ===================== HOLIDAY THEME + CANDY-CANE VIRUSES ===================== */
const xmasOn=()=>S.settings.xmas!==false;
const eq=k=>!!(S.equip&&S.equip[k]&&(S.owned||[]).includes(k));
function applyTheme(){document.body.classList.toggle("xmas",xmasOn());document.body.classList.toggle("hazmat",eq("hazmat"))}
const VSPK=(n,r1,r2,fn,rx=1,ry=1)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return fn(c*r1*rx,s*r1*ry,c*(r1*rx+r2-r1),s*(r1*ry+r2-r1),i)}).join("");
const VIRUS_SVG={
 flu:{name:"Flu",body:VSPK(14,30,44,(x1,y1,x2,y2,i)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="4"/>`+(i%2?`<rect x="${x2-4}" y="${y2-4}" width="8" height="8" fill="#0fd16f" stroke="#000" stroke-width="2"/>`:`<circle cx="${x2}" cy="${y2}" r="5" fill="#fff" stroke="#000" stroke-width="2"/>`))+`<circle r="30" fill="url(#cane)" stroke="#000" stroke-width="4"/>`},
 covid:{name:"COVID",body:VSPK(12,30,43,(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="5"/><circle cx="${x2}" cy="${y2}" r="7" fill="#ff2e4d" stroke="#000" stroke-width="2.5"/>`)+`<circle r="30" fill="url(#cane)" stroke="#000" stroke-width="4"/>`},
 rsv:{name:"RSV",body:VSPK(22,1,8,(x1,y1,x2,y2,i)=>{const a=i/22*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return `<line x1="${c*36}" y1="${s*28}" x2="${c*44}" y2="${s*35}" stroke="#000" stroke-width="3.5"/><circle cx="${c*44}" cy="${s*35}" r="3" fill="#0fd16f" stroke="#000" stroke-width="1.5"/>`})+`<ellipse rx="36" ry="28" fill="url(#cane)" stroke="#000" stroke-width="4"/>`},
 measles:{name:"Measles",body:VSPK(30,33,40,(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="3"/><circle cx="${x2}" cy="${y2}" r="2.6" fill="#ff2e4d"/>`)+`<circle r="33" fill="url(#cane)" stroke="#000" stroke-width="4"/>`},
 ebola:{name:"Ebola",body:(()=>{const d="M-28 50 L-28 -10 Q-28 -45 2 -45 Q32 -45 32 -12 Q32 12 8 12 Q-8 12 -8 -4";return `<path d="${d}" fill="none" stroke="#000" stroke-width="24" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#cane)" stroke-width="16" stroke-linecap="round"/>`})()}
};
const vsvg=(k,size)=>`<svg viewBox="-55 -55 110 110" width="${size}" height="${size}" aria-hidden="true"><use href="#v-${k}"/></svg>`;
function bgfx(){const g=$("#bgfx");g.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs><pattern id="cane" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#fff"/><rect width="7" height="14" fill="#ff2e4d"/></pattern>${Object.entries(VIRUS_SVG).map(([k,v])=>`<symbol id="v-${k}" viewBox="-55 -55 110 110" overflow="visible">${v.body}</symbol>`).join("")}</defs></svg>`;
 const keys=Object.keys(VIRUS_SVG),n=innerWidth<600?8:13;
 for(let i=0;i<n;i++){const k=keys[i%keys.length],b=document.createElement("div");b.className="vbug";const sz=rnd(60,innerWidth<600?100:140);
  b.style.cssText=`left:${(i/n*100+rnd(-3,3)).toFixed(1)}vw;top:${rnd(20,60)}vh;animation-duration:${rnd(12,26)}s;animation-delay:-${rnd(0,26)}s`;
  b.innerHTML=`<div class="vin" style="animation-duration:${rnd(3,6)}s">${vsvg(k,sz)}<div class="vlab">${VIRUS_SVG[k].name}</div></div>`;g.appendChild(b)}
 for(let i=0;i<(innerWidth<600?25:45);i++){const s=document.createElement("div");s.className="snow";const z=rnd(3,8);s.style.cssText=`left:${rnd(0,100)}vw;width:${z}px;height:${z}px;animation-duration:${rnd(8,18)}s;animation-delay:-${rnd(0,18)}s`;g.appendChild(s)}
 applyTheme()}

/* ===================== GERM SHOP: candy canes, pet germ, petri dish ===================== */
if(S.canes==null)S.canes=Math.floor(S.xp/5)+20;
S.owned=S.owned||[];S.equip=S.equip||{};S.cards=S.cards||{};S.freeze=S.freeze||0;
function spend(n){if((S.canes||0)<n){toast(`Need ${n-S.canes} more 🍬. Play a game to earn some!`);sfx("wrong");return false}S.canes-=n;save();renderHeader();return true}

const PET_STAGES=[[0,"Spore"],[2,"Germlet"],[5,"Microbe"],[10,"Mutant"],[18,"Superbug"],[30,"Pathogen Overlord"]];
const PET_QUIPS=["I'm not contagious. Probably.","Wash your hands. I'm begging you, it's the only thing that scares me.","My R0 is 0 because I only love you.","I mutated a little while you were gone. Don't worry about it.","Feed me candy canes or I'll start replicating out of spite.","Fun fact: I'm 100% gluten free and 0% FDA approved.","Correlation is not causation. Unless it's me. Then it's definitely causation.","I tried to go viral but my p-value was 0.06.","Is it cold in here or is that just my lipid envelope?","I'm basically a superbug. A super cute bug.","Contact tracers hate this one weird trick: staying home when sick.","If you vaccinate everyone, I'll have no one to talk to. Do it anyway.","My doctor said I'm a confounder. Rude.","Happy holidays! Please don't kiss under the mistletoe during flu season.","I had a dream I was a 2x2 table. Cells A through D. Terrifying.","Every time you bust a vaccine myth, a measles virus cries.","Hydrate. Even germs know that.","I'm not a bacteria, I'm a lifestyle."];
function petStage(){const f=(S.pet||{}).food||0;let s=0;PET_STAGES.forEach(([n],i)=>{if(f>=n)s=i});return s}
function petSVG(st,sad,size=150){const r=22+st*4,sp=st*5;const spk=VSPK(sp,r,r+6+st*2,(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="4"/><circle cx="${x2}" cy="${y2}" r="${3+st*.5}" fill="#0fd16f" stroke="#000" stroke-width="2"/>`);
 const hat=st>=3&&xmasOn()?`<path d="M${-r*.75} ${-r*.75} Q0 ${-r*1.9} ${r*.9} ${-r*1.5} L${r*.65} ${-r*.75}Z" fill="#ff2e4d" stroke="#000" stroke-width="3"/><rect x="${-r*.85}" y="${-r*.88}" width="${r*1.65}" height="9" rx="4" fill="#fff" stroke="#000" stroke-width="2"/><circle cx="${r*.95}" cy="${-r*1.5}" r="6" fill="#fff" stroke="#000" stroke-width="2"/>`:st>=5?`<path d="M${-r*.6} ${-r*.8} l8 -18 l8 12 l8 -16 l8 16 l8 -12 l6 18Z" fill="#ffe600" stroke="#000" stroke-width="3"/>`:"";
 const mouth=sad?`<path d="M-9 ${r*.45} Q0 ${r*.25} 9 ${r*.45}" stroke="#000" stroke-width="3.5" fill="none" stroke-linecap="round"/>`:`<path d="M-11 ${r*.25} Q0 ${r*.6} 11 ${r*.25}" stroke="#000" stroke-width="3.5" fill="#ff2e88" stroke-linecap="round"/>`;
 return `<svg class="petsvg" viewBox="-75 -80 150 150" width="${size}" height="${size}">${spk}<circle r="${r}" fill="${st>=4?"url(#cane)":"#b6ff00"}" stroke="#000" stroke-width="4"/><circle cx="${-r*.35}" cy="${-r*.15}" r="${5+st*.6}" fill="#fff" stroke="#000" stroke-width="2.5"/><circle cx="${r*.35}" cy="${-r*.15}" r="${5+st*.6}" fill="#fff" stroke="#000" stroke-width="2.5"/><circle cx="${-r*.32}" cy="${-r*.12}" r="${2.5+st*.3}"/><circle cx="${r*.38}" cy="${-r*.12}" r="${2.5+st*.3}"/>${st>=2?`<circle cx="0" cy="${-r*.55}" r="${3+st*.4}" fill="#fff" stroke="#000" stroke-width="2"/><circle cx="0" cy="${-r*.53}" r="1.8"/>`:""}${mouth}${hat}</svg>`}
function petHTML(){if(!S.pet)return `<p>Adopt a weird little germ. Feed it candy canes and it evolves.</p><button class="btn lime" onclick="adoptPet()">🐾 Adopt one (free)</button>`;
 const st=petStage(),f=S.pet.food,nx=PET_STAGES[st+1],sad=Date.now()-(S.pet.fed||0)>2*864e5;
 return `<div style="text-align:center"><div class="petwrap" onclick="petTalk()" title="Poke it">${petSVG(st,sad)}</div><div id="petsay" class="petsay">${sad?"I'm hungry… 🥺":"Poke me!"}</div>
 <div class="disp" style="font-size:20px">${esc(S.pet.name)}</div><div class="mini">Level ${st+1} · ${PET_STAGES[st][1]}</div>
 ${nx?`<div class="xpbar" style="margin:8px auto;max-width:220px"><div class="xpfill" style="width:${(f-PET_STAGES[st][0])/(nx[0]-PET_STAGES[st][0])*100}%"></div></div><div class="mini">${nx[0]-f} more snacks to evolve into a ${nx[1]}</div>`:`<div class="mini">MAX EVOLUTION. Bow down.</div>`}
 <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm pink" onclick="feedPet()">🍬 Feed (5)</button><button class="btn sm ghost" onclick="renamePet()">✏️ Rename</button></div></div>`}
function refreshPet(){$$(".petbox").forEach(e=>e.innerHTML=petHTML())}
function adoptPet(){const n=(prompt("Name your pet germ:","Sir Sneezalot")||"").trim().slice(0,24)||"Sir Sneezalot";S.pet={name:n,food:0,fed:Date.now()};save();sfx("level");confetti(80);toast(`${n} has entered the chat 🦠`);refreshPet()}
function renamePet(){const n=(prompt("New name:",S.pet.name)||"").trim().slice(0,24);if(n){S.pet.name=n;save();refreshPet()}}
function feedPet(){if(!spend(5))return;const b=petStage();S.pet.food++;S.pet.fed=Date.now();save();const a=petStage();sfx("right");
 if(a>b){confetti(180);sfx("level");toast(`🧬 ${S.pet.name} evolved into a ${PET_STAGES[a][1]}!`);if(a>=4)badge("evolve")}else toast(pick(["Nom nom 🍬","*happy replication noises*","Delicious. More.","Yum. Peppermint-flavored mutation."]));refreshPet()}
function petTalk(){const e=$("#petsay");if(e){e.textContent=pick(PET_QUIPS);e.classList.remove("pop");void e.offsetWidth;e.classList.add("pop")}sfx("click");$$(".petwrap").forEach(w=>{w.classList.remove("boing");void w.offsetWidth;w.classList.add("boing")})}

const MICROBES=[
 ["rhino","Rhinovirus","C","🤧","Causes most common colds. There are more than 160 types, which is why there's no cold vaccine."],
 ["noro","Norovirus","C","🤮","As few as about 18 virus particles can make you sick. Hand sanitizer barely touches it; use soap."],
 ["ecoli","E. coli","C","🥩","Most strains are harmless gut roommates. O157:H7 is the one that makes headlines."],
 ["staph","Staph aureus","C","👃🏾","About 1 in 3 people carry it in their nose without ever getting sick."],
 ["strep","Strep pyogenes","C","🗣️","Causes strep throat and, rarely, 'flesh-eating' necrotizing fasciitis."],
 ["fluA","Influenza A","C","🤒","Named by 2 surface proteins: H (hemagglutinin) and N (neuraminidase). H3N2, H1N1…"],
 ["rsvc","RSV","C","👶🏾","'Syncytial' because it makes infected cells fuse into giant blobs called syncytia."],
 ["cov2","SARS-CoV-2","C","😷","'Corona' means crown in Latin, after its spiky look under an electron microscope."],
 ["rota","Rotavirus","C","🍼","Before the vaccine (2006) it hospitalized 55,000–70,000 U.S. kids a year."],
 ["salm","Salmonella","C","🐢","Pet turtles, backyard chickens and raw cookie dough are classic sources."],
 ["measl","Measles","R","🔴","Causes 'immune amnesia': it can wipe out your immune memory of other germs."],
 ["pert","B. pertussis","R","😮‍💨","Its toxins damage the tiny hairs (cilia) that sweep mucus out of your airways."],
 ["tb","M. tuberculosis","R","🫁","About 1 in 4 people worldwide have been infected with TB bacteria, mostly latent."],
 ["vzv","Varicella-zoster","R","🐔","Hides in your nerves for decades after chickenpox and can return as shingles."],
 ["cdiff","C. difficile","R","💩","Sometimes treated with a fecal transplant: healthy poop resets the gut."],
 ["legion","Legionella","R","🔔","Named after a 1976 outbreak at an American Legion convention in Philadelphia."],
 ["cholera","Vibrio cholerae","R","🚰","John Snow traced an 1854 London outbreak to the Broad Street water pump."],
 ["h5n1","H5N1 bird flu","R","🐄","Jumped to U.S. dairy cows in 2024, a first for this bird flu."],
 ["ebolaV","Ebola","L","🩸","Shaped like a shepherd's crook. Named after the Ebola River in DR Congo."],
 ["marb","Marburg","L","🦇","First identified in 1967 in Marburg, Germany, in lab workers handling monkeys from Uganda."],
 ["smallpox","Variola (smallpox)","L","🏆","The only human disease ever eradicated (declared in 1980)."],
 ["polio","Poliovirus","L","🦵🏾","Wild polio is still endemic in just 2 countries: Pakistan and Afghanistan."],
 ["plague","Yersinia pestis","L","🐀","Caused the Black Death. The U.S. West still sees about 7 human plague cases a year."],
 ["prion","Prions","L","🌀","Not alive and no DNA, just misfolded proteins that make other proteins misfold."]];
const RAR={C:["Common","#00e5ff"],R:["Rare","#ff2e88"],L:["LEGENDARY","#ffe600"]};
function culture(){if(!spend(10))return;const r=Math.random(),tier=r<.07?"L":r<.35?"R":"C";const m=pick(MICROBES.filter(x=>x[2]===tier));const dup=!!S.cards[m[0]];S.cards[m[0]]=(S.cards[m[0]]||0)+1;if(dup)S.canes+=3;save();
 const box=$("#petri");if(!box)return;box.innerHTML=`<div class="dish growing">${Array.from({length:14},()=>`<i style="left:${rnd(15,80)}%;top:${rnd(15,80)}%;background:${pick(["#ff2e4d","#fff","#0fd16f","#ffe600","#ff2e88"])};animation-delay:${Math.random()*1.1}s"></i>`).join("")}</div><div class="mini">Incubating at 37°C…</div>`;sfx("tick");
 setTimeout(()=>{const [,name,t,em,fact]=m;box.innerHTML=`<div class="mcard pop" style="border-color:${RAR[t][1]};box-shadow:0 0 0 4px #000,0 0 30px ${RAR[t][1]}"><div class="pill" style="background:${RAR[t][1]};color:#000">${RAR[t][0]}</div><div style="font-size:56px">${em}</div><div class="disp" style="font-size:20px">${name}</div><p style="margin-top:6px">${fact}</p>${dup?`<div class="mini" style="margin-top:6px">Duplicate! +3 🍬 back</div>`:`<div class="combo" style="margin-top:6px">NEW!</div>`}</div>`;
  sfx(t==="L"?"level":"right");confetti(t==="L"?220:t==="R"?110:40);const n=Object.keys(S.cards).length;if(n>=5)badge("petri5");if(n>=MICROBES.length)badge("petriAll");renderHeader();const c=$("#coll");if(c)c.innerHTML=collHTML();const cn=$("#collN");if(cn)cn.textContent=n},1600)}
function collHTML(){return MICROBES.map(([id,name,t,em,fact])=>S.cards[id]?`<div class="mslot" style="border-color:${RAR[t][1]}" title="${esc(name)}: ${esc(fact)}" onclick="toast('${em} ${esc(name).replace(/'/g,"’")}: ${esc(fact).replace(/'/g,"’")}')"><div style="font-size:28px">${em}</div><div class="mini">${name}</div>${S.cards[id]>1?`<span class="cnt">×${S.cards[id]}</span>`:""}</div>`:`<div class="mslot off"><div style="font-size:28px">❔</div><div class="mini">${RAR[t][0]}</div></div>`).join("")}

const SHOP=[["sneeze","🤧","Sneeze sound","Wrong answers make you sneeze instead of buzz. Gross. Perfect.",30],
 ["snot","🟢","Snot confetti","Celebrations rain green goo instead of confetti.",30],
 ["trail","🦠","Germ trail","Candy-cane viruses follow your cursor or finger around.",40],
 ["hazmat","☢️","Hazmat mode","Turns the whole app into a yellow-and-black biohazard zone.",50],
 ["titles","🏷️","Weird title pack","Swap your level name for a custom title in the header.",25]];
const TITLES=["Patient Zero","Chief Snot Officer","Herd Immunity Queen","P-Value Hunter","Mucus Whisperer","The CDC's Favorite","Confounder Slayer","Petri Dish Diva","Supreme Contact Tracer","Outbreak Auntie"];
function buy(k){const it=SHOP.find(x=>x[0]===k);if(S.owned.includes(k))return;if(!spend(it[4]))return;S.owned.push(k);S.equip[k]=true;save();confetti(120);sfx("level");toast(`${it[1]} Unlocked: ${it[2]}`);applyTheme();route()}
function toggleEquip(k){S.equip[k]=!S.equip[k];save();applyTheme();toast(S.equip[k]?"On ✅":"Off");if(k==="sneeze"&&S.equip[k])sfx("wrong");route()}
function setTitle(v){S.title=v;save();renderHeader()}
function buyFreeze(){if(!spend(15))return;S.freeze++;save();toast("🧊 Streak freeze stocked. Miss a day, keep your streak.");route()}

PAGES.shop=()=>`<h1 class="h1">🍬 Germ Shop</h1><p class="sub">Earn candy canes in every game: 1 🍬 for every 5 XP, plus 5 bonus 🍬 for a new personal best. Spend them on weird stuff.</p>
 <div class="card cane-bal"><div><div class="mini">Your stash</div><div class="big2">🍬 ${S.canes}</div></div><button class="btn lime" onclick="startGame(pick(GAMES).id)">🎲 Earn more (random game)</button></div>
 <div class="grid" style="margin-top:16px">
  <div class="card"><h3>🐾 Pet Germ</h3><div class="petbox">${petHTML()}</div></div>
  <div class="card"><h3>🧫 Mystery Petri Dish</h3><p class="mini">10 🍬 to culture a dish. What grows? Collect all ${MICROBES.length} microbes. Legendaries are 7%.</p><div id="petri" class="petri"><div class="dish"></div><div class="mini">Empty dish. Feeling lucky?</div></div><div class="row" style="justify-content:center"><button class="btn pink" onclick="culture()">🧪 Culture a dish (10)</button></div></div>
 </div>
 <div class="sec disp">🔬 Collection · <span id="collN">${Object.keys(S.cards).length}</span>/${MICROBES.length}</div><div class="collgrid" id="coll">${collHTML()}</div>
 <div class="sec disp">🛒 Weird upgrades</div>
 <div class="grid">${SHOP.map(([k,e,n,d,p])=>{const own=S.owned.includes(k);return `<div class="card"><div style="font-size:44px">${e}</div><h3>${n}</h3><p class="mini" style="margin:6px 0 10px">${d}</p>${own?(k==="titles"?`<select onchange="setTitle(this.value)"><option value="">Use my level name</option>${TITLES.map(t=>`<option ${S.title===t?"selected":""}>${t}</option>`).join("")}</select>`:`<button class="btn sm ${eq(k)?"lime":"ghost"}" onclick="toggleEquip('${k}')">${eq(k)?"✅ On":"Off"}</button>`):`<button class="btn sm" onclick="buy('${k}')">Buy · ${p} 🍬</button>`}</div>`}).join("")}
  <div class="card"><div style="font-size:44px">🧊</div><h3>Streak freeze</h3><p class="mini" style="margin:6px 0 10px">Miss a day without losing your 🔥 streak. You have ${S.freeze}.</p><button class="btn sm cyan" onclick="buyFreeze()">Buy · 15 🍬</button></div>
 </div>`;
AFTER.shop=()=>addXPOnce("shop",2);

/* sneeze sfx + germ trail */
function sneeze(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.setValueAtTime(260,t);o.frequency.linearRampToValueAtTime(520,t+.28);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.09,t+.2);g.gain.linearRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.3);
 const len=AC.sampleRate*.4,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g2=AC.createGain();s.buffer=buf;f.type="bandpass";f.frequency.setValueAtTime(4000,t+.32);f.frequency.exponentialRampToValueAtTime(700,t+.7);g2.gain.value=.35;s.connect(f);f.connect(g2);g2.connect(AC.destination);s.start(t+.32)}catch(e){}}
let trailT=0;document.addEventListener("pointermove",e=>{if(!eq("trail")||Date.now()-trailT<70)return;trailT=Date.now();const d=document.createElement("div");d.className="trail";d.style.left=e.clientX+"px";d.style.top=e.clientY+"px";d.innerHTML=vsvg(pick(Object.keys(VIRUS_SVG)),rnd(16,30));document.body.appendChild(d);setTimeout(()=>d.remove(),800)});
