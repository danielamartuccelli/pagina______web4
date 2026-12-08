/* Interacciones del zine. JavaScript puro; datos en data.js. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
let LANG="es";
const T=a=>a[LANG==="en"?1:0];
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const painters=[];                       // funciones que redibujan al cambiar de idioma
const paint=fn=>{painters.push(fn);};
const chip=(label,on,fn)=>{const b=el("button","chip");b.textContent=label;b.type="button";b.setAttribute("aria-pressed",on);b.onclick=fn;return b;};
/* redibujar sin perder el foco del teclado */
const keepFocus=(box,fn)=>{const i=[...box.querySelectorAll("button,[tabindex]")].indexOf(document.activeElement);fn();if(i>=0)box.querySelectorAll("button,[tabindex]")[i]?.focus({preventScroll:true});};

function applyLang(){
  $$("[data-en]").forEach(n=>{if(n.dataset.es===undefined)n.dataset.es=n.innerHTML;n.innerHTML=LANG==="en"?n.dataset.en:n.dataset.es;});
  document.documentElement.lang=LANG;
  $$("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===LANG));
  painters.forEach(f=>f());
}
$$("[data-lang]").forEach(b=>b.onclick=()=>{LANG=b.dataset.lang;store.set("lang",LANG);applyLang();});
LANG=(new URLSearchParams(location.search).get("lang")||store.get("lang"))==="en"?"en":"es";

/* barra, progreso, aparición, datazos */
const burger=$(".burger");
const menu=open=>{document.body.classList.toggle("menu",open);burger.setAttribute("aria-expanded",open);};
burger.onclick=()=>menu(!document.body.classList.contains("menu"));
$$(".nav nav a").forEach(a=>a.addEventListener("click",()=>menu(false)));
addEventListener("scroll",()=>{const h=document.documentElement;$("#progress").style.width=h.scrollTop/(h.scrollHeight-h.clientHeight)*100+"%";},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:.08});
$$(".fade").forEach(n=>io.observe(n));
$$(".datazo").forEach(b=>b.onclick=()=>{const t=b.nextElementSibling,open=t.hidden;t.hidden=!open;b.setAttribute("aria-expanded",open);});

/* portada */
paint(()=>{
  const box=$("#nums");box.innerHTML="";
  NUMS.forEach(o=>{const b=el("button","num",`<strong>${o.n}</strong><span>${T(o.l)}</span>${o.flag?`<span class="flag">✎ ${T(o.flag)}</span>`:""}<span class="q" aria-hidden="true">+</span><em>${T(o.d)}</em>`);
    b.type="button";b.onclick=()=>b.classList.toggle("open");box.appendChild(b);});
  const line=T(MARQUEE).map(w=>`<span>${w} ✦</span>`).join("");$("#marquee").innerHTML=line+line;
});

/* fotos y logos opcionales: aparecen solo si el archivo existe */
function hydrate(root){
  $$("img[data-src]",root).forEach(i=>{const f=i.closest(".opt");i.onload=()=>f&&f.classList.add("ok");i.src=i.dataset.src;i.removeAttribute("data-src");});
  $$("[data-logo]",root).forEach(n=>{const k=n.dataset.logo;n.removeAttribute("data-logo");const i=new Image();i.alt=n.textContent;i.onload=()=>{n.textContent="";n.classList.add("has");n.appendChild(i);};i.src=`img/logos/${k}.png`;});
}
const ORGS=[["FAO","fao"],["PNUD","pnud"],["UNDP","pnud"],["UNESCO","unesco"],["ONU Mujeres","onumujeres"],["UN Women","onumujeres"],["Plan International","plan"],["Save the Children","savethechildren"],["BID","bid"],["IDB","bid"],["Cruz Roja","cruzroja"],["Red Cross","cruzroja"],["CLAC","clac"],["MINEDU","minedu"],["CAPLAB","caplab"],["OACNUDH","oacnudh"],["OHCHR","oacnudh"]];
const orgLogos=c=>`<span class="logos mini">${ORGS.filter(o=>c.includes(o[0])).map(o=>`<span class="logo" data-logo="${o[1]}">${o[0]}</span>`).join("")}</span>`;

/* FAO */
{let cur=0;const draw=()=>{const box=$("#fao-chips");keepFocus(box,()=>{box.innerHTML="";FAO.forEach((o,i)=>box.appendChild(chip(T(o[0]),i===cur,()=>{cur=i;draw();})));});$("#fao-txt").textContent=T(FAO[cur][1]);};paint(draw);}

const en=()=>LANG==="en";
const pInfo=p=>en()?{t:p.en[0],c:p.en[1],p:p.en[2],d:p.en[3],r:p.en[4]}:{t:p.t,c:p.c,p:p.p,d:p.d,r:p.r};

/* ciclo de proyecto */
{let cur=1;const draw=()=>{
  const bar=$("#cycle");keepFocus(bar,()=>{bar.innerHTML="";
  CYCLE.forEach((s,i)=>{const b=el("button","",`${T(s.k)}<small>${s.items.length} ${en()?"projects":"proyectos"}</small>`);b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-selected",i===cur);b.onclick=()=>{cur=i;draw();};bar.appendChild(b);});});
  const out=$("#cycle-out");out.innerHTML="";
  CYCLE[cur].items.forEach((it,k)=>{let title,desc;
    if(it.i!==undefined){const p=PROJECTS[it.i],x=pInfo(p);title=T(p.s);desc=(it.d?T(it.d):x.r)+` · ${x.d}`;}else{title=T(it.o);desc=T(it.d);}
    const c=el("div","lit",`<b>${title}</b><span>${desc}</span>`);c.style.animationDelay=k*70+"ms";out.appendChild(c);});
};paint(draw);}

/* mapa + proyectos */
{
  const C={"Peru":["Perú","Peru"],"Colombia":["Colombia","Colombia"],"Guatemala":["Guatemala","Guatemala"],"Honduras":["Honduras","Honduras"],"El Salvador":["El Salvador","El Salvador"],"Dominican Rep.":["República Dominicana","Dominican Republic"],"Chile":["Chile","Chile"],"Mexico":["México","Mexico"],"Ecuador":["Ecuador","Ecuador"]};
  const HUB=[-12.05,-77.04];
  const DEST={"Colombia":[4.6,-74.1],"Guatemala":[14.6,-90.5],"Honduras":[14.1,-87.2],"El Salvador":[13.7,-89.2],"Dominican Rep.":[18.5,-69.9],"Chile":[-33.4,-70.6],"Mexico":[19.4,-99.1],"Ecuador":[-0.2,-78.5]};
  let selC=null,selT="all",selM="all",all=false;
  const narrow=matchMedia("(max-width:760px)");
  const map=L.map($("#mapa"),{scrollWheelZoom:false,zoomSnap:.25,attributionControl:false,dragging:!L.Browser.mobile});
  const fit=()=>{map.invalidateSize();map.fitBounds([[-42,-106],[27,-60]]);};fit();
  const style=f=>({color:"#111",weight:1.5,fillOpacity:1,fillColor:f.properties.name===selC?"#FE1A6B":C[f.properties.name]?"#111":"#E9E4D4"});
  const layer=L.geoJSON(GEO,{style,onEachFeature:(f,l)=>{const k=f.properties.name;if(C[k]){l.on("click",()=>pick(k));l.bindTooltip(()=>T(C[k]),{sticky:true});}}}).addTo(map);
  const arc=(a,b)=>{const pts=[],mx=(a[0]+b[0])/2+Math.abs(a[1]-b[1])*.12,my=(a[1]+b[1])/2;for(let i=0;i<=20;i++){const t=i/20;pts.push([(1-t)**2*a[0]+2*(1-t)*t*mx+t*t*b[0],(1-t)**2*a[1]+2*(1-t)*t*my+t*t*b[1]]);}return pts;};
  Object.values(DEST).forEach(d=>L.polyline(arc(HUB,d),{color:"#FE1A6B",dashArray:"6 7",weight:3,interactive:false}).addTo(map));
  PRES_PTS.forEach(([la,lo,name])=>L.circleMarker([la,lo],{radius:7,color:"#111",weight:3,fillColor:"#C6F432",fillOpacity:1}).addTo(map).bindTooltip(()=>`${name} · ${en()?"in person":"presencial"}`));
  L.circleMarker(HUB,{radius:8,color:"#111",weight:3,fillColor:"#FE1A6B",fillOpacity:1}).addTo(map).bindTooltip("Lima",{permanent:true,direction:"right",offset:[8,0]});
  function pick(k){selC=selC===k?null:k;render();}
  const MODE_TXT={remoto:["Remoto","Remote"],presencial:["Presencial","In person"]};
  function render(){
    layer.setStyle(style);
    const group=(sel,items,fn)=>{const box=$(sel);keepFocus(box,()=>{box.innerHTML="";items.forEach(fn(box));});};
    group("#modes",MODES,box=>([k,l])=>box.appendChild(chip(`${T(l)} · ${k==="all"?PROJECTS.length:PROJECTS.filter(p=>p.mode===k).length}`,k===selM,()=>{selM=k;render();})));
    const pk=$("#picked");pk.innerHTML="";
    if(selC){pk.append(el("h4","",T(C[selC])),chip(en()?"✕ show all":"✕ ver todos",false,()=>{selC=null;render();}));}
    group("#filters",FILTERS,box=>f=>box.appendChild(chip(en()?f[2]:f[1],f[0]===selT,()=>{selT=f[0];render();})));
    const out=$("#projects");out.innerHTML="";
    const list=PROJECTS.filter(p=>(selT==="all"||p.tags.includes(selT))&&(selM==="all"||p.mode===selM)&&(!selC||p.geo.includes(selC)));
    const folded=narrow.matches&&!all&&list.length>4;
    (folded?list.slice(0,4):list).forEach(p=>{const x=pInfo(p),a=el("article","proj",`<h4></h4><p></p><p></p><span class="badge role"></span><span class="badge ${p.mode}"></span>`);
      const ps=$$("p",a);$("h4",a).textContent=x.t;ps[0].textContent=`${x.c} · ${x.p}`;ps[1].textContent=x.d;
      $(".role",a).textContent=x.r;$("."+p.mode,a).textContent=T(MODE_TXT[p.mode]);
      a.insertAdjacentHTML("afterbegin",orgLogos(p.c));
      if(p.link)a.insertAdjacentHTML("beforeend",`<br><a class="lnk" href="${p.link}" target="_blank" rel="noopener">${en()?"See publication":"Ver publicación"} ↗</a>`);out.appendChild(a);});
    if(folded){const b=el("button","btn");b.type="button";b.textContent=en()?`Show all ${list.length}`:`Ver las ${list.length}`;b.onclick=()=>{all=true;render();};out.appendChild(b);}
    if(selC==="Ecuador")out.appendChild(el("article","proj",`<h4>${en()?"Specific interviews":"Entrevistas puntuales"}</h4><p>${en()?"I helped carry out some interviews.":"Ayudé a hacer algunas entrevistas."}</p><span class="badge remoto">${en()?"Remote":"Remoto"}</span>`));
    hydrate(out);
    if(!list.length&&selC!=="Ecuador")out.appendChild(el("p","small",en()?"No projects with this filter.":"Sin proyectos con este filtro."));
  }
  paint(render);
  narrow.addEventListener("change",render);
  addEventListener("load",fit);
  let w=innerWidth;addEventListener("resize",()=>{if(innerWidth!==w){w=innerWidth;fit();}});
}

/* resumen de la tesis */
{
  const b=$(".datazo-btn"),box=$("#abstract");
  const draw=()=>{const [t,k]=T(ABSTRACT);box.innerHTML=`<p>${t}</p><p class="small"><b>${en()?"Keywords":"Palabras clave"}:</b> ${k}</p>`;
    b.textContent=box.hidden?(en()?"Read the abstract":"Leer el resumen"):(en()?"Close abstract":"Cerrar resumen");b.setAttribute("aria-expanded",!box.hidden);};
  b.onclick=()=>{box.hidden=!box.hidden;draw();};paint(draw);
}

/* rueda de métodos */
{
  let cur=0;const svg=$("#wheel"),R=152,r=48,n=METHODS.length;
  const pt=(a,d)=>[d*Math.cos(a),d*Math.sin(a)].map(v=>v.toFixed(2)).join(" ");
  const draw=()=>keepFocus(svg,()=>{
    svg.innerHTML=METHODS.map((m,i)=>{const a0=-Math.PI/2+(i-.5)*2*Math.PI/n,a1=a0+2*Math.PI/n,mid=(a0+a1)/2,[x,y]=pt(mid,103).split(" ").map(Number);
      const w=T(m.k).split(" ");
      return `<g tabindex="0" role="button" aria-pressed="${i===cur}" aria-label="${T(m.k)}" data-i="${i}" class="${i===cur?"on":""}"><path d="M${pt(a0,r)}L${pt(a0,R)}A${R} ${R} 0 0 1 ${pt(a1,R)}L${pt(a1,r)}A${r} ${r} 0 0 0 ${pt(a0,r)}Z"/><text class="ico" x="${x}" y="${y-6}">${m.i}</text>${w.map((t,k)=>`<text x="${x}" y="${y+14+k*14}">${t}</text>`).join("")}</g>`;}).join("")
      +`<circle r="${r-8}" fill="#111"/><text y="5" style="fill:#C6F432">${en()?"methods":"métodos"}</text>`;
    const m=METHODS[cur],out=$("#wheel-out");out.innerHTML=`<span class="when">${m.i} ${T(m.k)}</span><h4>${T(m.h)}</h4><ul>${T(m.w).map(x=>`<li>${x}</li>`).join("")}</ul><p>${T(m.e)}</p>${m.l?`<a class="lnk" href="${m.l[0]}" target="_blank" rel="noopener">${T(m.l[1])} ↗</a>`:""}<figure class="ph opt"><img data-src="${m.f}" alt="${T(m.k)}"></figure>`;hydrate(out);
  });
  const act=e=>{const g=e.target.closest("g[data-i]");if(g){cur=+g.dataset.i;draw();return true;}};
  svg.addEventListener("click",act);
  svg.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&act(e))e.preventDefault();});
  paint(draw);
}

/* publicaciones */
paint(()=>{
  $("#pubs").innerHTML=PUBS.map(p=>`<li><span class="y">${p.y}</span><div><span class="k">${T(p.k)}</span>${p.soon?` <span class="k soon-k">${en()?"Coming soon":"Próximamente"}</span>`:""}<br>${T(p.t)}${(p.l||[]).map(l=>` <a class="lnk" href="${l[0]}" target="_blank" rel="noopener">${T(l[1])} ↗</a>`).join("")}</div></li>`).join("");
});

/* galería B: vitrina giratoria */
{
  const ring=$("#ring"),view=$("#ring-view");
  const items=GALLERY;
  const n=items.length,step=360/n;let ang=0,vel=0,drag=false,px=0,raf=null,front=-1;
  const radius=()=>Math.round(ring.offsetWidth/2/Math.tan(Math.PI/n))+24;
  function place(){
    const R=radius();ring.style.transform=`translateZ(${-R}px) rotateY(${ang}deg)`;
    const f=((Math.round(-ang/step)%n)+n)%n;
    [...ring.children].forEach((c,i)=>{c.style.transform=`rotateY(${i*step}deg) translateZ(${R}px)`;const d=Math.min((i-f+n)%n,(f-i+n)%n);c.style.opacity=d===0?1:d===1?.55:.2;});
    if(f!==front){front=f;caption();}
  }
  function caption(){const o=items[Math.max(front,0)];$("#ring-cap").innerHTML=`<b>${o.e} ${T(o.k)}</b>${T(o.d)}`;}
  function goto(target){cancelAnimationFrame(raf);const tick=()=>{ang+=(target-ang)*(calm?1:.14);if(Math.abs(target-ang)<.2)ang=target;else raf=requestAnimationFrame(tick);place();};tick();}
  const snap=extra=>goto(Math.round((ang+extra)/step)*step);
  $("#ring-prev").onclick=()=>snap(step);$("#ring-next").onclick=()=>snap(-step);
  view.onpointerdown=e=>{drag=true;px=e.clientX;vel=0;cancelAnimationFrame(raf);view.setPointerCapture(e.pointerId);};
  view.onpointermove=e=>{if(!drag)return;vel=(e.clientX-px)*.35;ang+=vel;px=e.clientX;place();};
  view.onpointerup=view.onpointercancel=()=>{if(drag){drag=false;snap(vel*6);}};
  paint(()=>{ring.innerHTML=items.map(o=>`<div class="slide"><img src="${o.img}" alt="${T(o.k)}" draggable="false"></div>`).join("");
    front=-1;place();});
  addEventListener("resize",place);
}

/* lado B */
{
  let n=0;
  const status=()=>{
    $("#mic-next").textContent=n===0?(en()?"🎤 Tell me one":"🎤 Suelta un dato"):n<FACTS.length?(en()?"🎤 One more":"🎤 Uno más"):(en()?"↺ Start again":"↺ Otra vez");
    $("#mic-count").textContent=`${n} / ${FACTS.length}`;$("#meter").style.width=n/FACTS.length*100+"%";
  };
  const draw=()=>{$("#facts").innerHTML=FACTS.slice(0,n).reverse().map(f=>`<li>${T(f)}</li>`).join("");status();};
  $("#mic-next").onclick=()=>{
    if(n<FACTS.length){$("#facts").prepend(el("li","",T(FACTS[n])));n++;status();}
    else{n=0;draw();}
  };
  paint(draw);
}
/* debate */
{
  let cur=0,open=null;
  const draw=()=>{
    const bar=$("#deb-tabs");keepFocus(bar,()=>{bar.innerHTML="";DEBATE.forEach((s,i)=>{const b=el("button","",`${T(s.k)}<small>${s.c.length}</small>`);b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-selected",i===cur);b.onclick=()=>{cur=i;open=null;draw();};bar.appendChild(b);});});
    const out=$("#deb-out");out.innerHTML="";
    DEBATE[cur].c.forEach((c,k)=>{const d=el("div","lit",`<b>${T(c.t)}</b><span>${T(c.d)}</span>`);d.style.animationDelay=k*90+"ms";
      if(c.url)d.insertAdjacentHTML("beforeend",`<a class="lnk" href="${c.url}" target="_blank" rel="noopener">${en()?"Open":"Abrir"} ↗</a>`);
      if(c.drive){const b=chip(open===c.drive?(en()?"Close":"Cerrar"):(en()?"Browse it here":"Hojear aquí"),open===c.drive,()=>{open=open===c.drive?null:c.drive;draw();});d.appendChild(b);
        if(open===c.drive)d.insertAdjacentHTML("beforeend",`<iframe src="https://drive.google.com/file/d/${c.drive}/preview" title="${T(c.t)}" loading="lazy"></iframe>`);}
      out.appendChild(d);});
  };
  paint(draw);
}

/* portada: fotos que se cambian al tocar */
{
  let list=[HERO[0]],cur=0;
  const draw=()=>{const [src,cap]=list[cur];$("#hero-img").src=src;$("#hero-img").alt=T(cap);$("#hero-cap").textContent=T(cap)+(list.length>1?` · ${cur+1}/${list.length}`:"");
    const t=$("#thumbs");t.innerHTML="";if(list.length>1)list.forEach(([s,c],i)=>{const b=el("button","",`<img src="${s}" alt="${T(c)}">`);b.type="button";b.setAttribute("aria-pressed",i===cur);b.onclick=()=>{cur=i;draw();};t.appendChild(b);});};
  $("#hero-btn").onclick=()=>{cur=(cur+1)%list.length;draw();};
  Promise.all(HERO.map(h=>new Promise(r=>{const i=new Image();i.onload=()=>r(h);i.onerror=()=>r(null);i.src=h[0];}))).then(x=>{list=x.filter(Boolean);draw();});
  paint(draw);
}

/* khipu del proyecto (Sketchfab) */
paint(()=>{
  const m=SKETCHFAB.match(/^https:\/\/sketchfab\.com\/.*?([0-9a-f]{32})/);
  $("#sketchfab").innerHTML=(m?`<div class="stage"><iframe class="sf" src="https://sketchfab.com/models/${m[1]}/embed" title="Khipu 3D" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe></div><p class="small">${en()?"Model from the Khipus Project, Universidad del Pacífico.":"Modelo del Proyecto Khipus, Universidad del Pacífico."}</p>`
    :`<p class="reveal">${en()?"Coming soon: a project khipu you can turn with your own hands.":"Próximamente: un khipu del proyecto que podrás girar con tus manos."}</p>`)
    +`<div class="cta"><a class="btn pink" href="https://khipus.up.edu.pe/" target="_blank" rel="noopener">khipus.up.edu.pe ↗</a><a class="btn" href="https://khipus.up.edu.pe/repositorio-modelos/" target="_blank" rel="noopener">${en()?"Digital models":"Modelos digitales"} ↗</a></div>`;
});

applyLang();
hydrate(document);
const links=$$(".nav nav a");
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle("here",l.getAttribute("href")==="#"+e.target.id));}),{rootMargin:"-30% 0px -65% 0px"});
$$("main section[id]").forEach(s=>spy.observe(s));
