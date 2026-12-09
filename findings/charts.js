/* Charts for the student section and free throw article. Each <div class="ftc" data-chart="..."> on the page is filled from findings.json. */
(function(){
  var DATA_URL="https://raw.githubusercontent.com/jmfreder123/wvsn-ft-tracker/main/findings/findings.json";
  var hosts=[].slice.call(document.querySelectorAll(".ftc[data-chart]"));
  if(!hosts.length)return;
  var NS="http://www.w3.org/2000/svg";
  var COL={visitor_end:"#257de0",both_ends:"#f47230",home_end:"#00b894",sideline:"#f2a600",arrived:"#257de0",left:"#f47230",same:"#8a8a8a"};
  var INK="#191919",INK2="#666666",GRID="#e7e7e7",SURF="#ffffff";

  var css=[
    ".ftc{background:#fff;color:#191919;border:1px solid #dcdcdc;border-radius:6px;padding:16px 16px 10px;margin:26px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.4;position:relative}",
    ".ftc *{box-sizing:border-box}",
    ".ftc .t{font-size:1.1em;font-weight:700;margin:0 0 2px;color:#191919}",
    ".ftc .st{font-size:.9em;color:#666;margin:0 0 10px}",
    ".ftc .tg{display:inline-flex;border:1px solid #bbb;border-radius:4px;overflow:hidden;margin:0 0 10px}",
    ".ftc .tg button{all:unset;cursor:pointer;padding:5px 14px;font-size:.9em;color:#191919;background:#fff}",
    ".ftc .tg button[aria-pressed=true]{background:#191919;color:#fff;font-weight:600}",
    ".ftc .tg button:focus-visible{outline:2px solid #257de0;outline-offset:-2px}",
    ".ftc svg{display:block;width:100%;height:auto;overflow:visible}",
    ".ftc svg text{font-family:inherit}",
    ".ftc .tip{position:absolute;pointer-events:none;background:#191919;color:#fff;font-size:.85em;line-height:1.35;padding:7px 9px;border-radius:4px;max-width:240px;z-index:5;display:none}",
    ".ftc .tip b{font-weight:700}",
    ".ftc .lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.85em;color:#666;margin:6px 0 2px}",
    ".ftc .lg span{display:inline-flex;align-items:center;gap:6px}",
    ".ftc .lg i{display:inline-block;width:11px;height:11px;border-radius:50%}",
    ".ftc .src{font-size:.8em;color:#666;margin:8px 0 0}",
    ".ftc details{margin:8px 0 0;font-size:.85em}",
    ".ftc summary{cursor:pointer;color:#666}",
    ".ftc .tw{overflow-x:auto}",
    ".ftc table{border-collapse:collapse;width:100%;margin:8px 0 4px;font-variant-numeric:tabular-nums}",
    ".ftc th,.ftc td{border:0;border-bottom:1px solid #e7e7e7;padding:5px 8px;text-align:right;white-space:nowrap;background:none;color:#191919}",
    ".ftc th:first-child,.ftc td:first-child{text-align:left;white-space:normal}",
    ".ftc th{font-weight:700;border-bottom:1px solid #999}",
    ".ftc [data-pt]{cursor:pointer}",
    ".ftc [data-pt]:focus{outline:none}",
    ".ftc [data-pt]:focus-visible{stroke:#191919;stroke-width:2.5}"
  ].join("");
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

  function h(tag,text,cls){var e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
  function s(tag,attrs,text){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
  function pct(p){return 100*p[0]/p[1];}
  function f1(v){return v.toFixed(1);}
  function sgn(v){return (v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(1);}
  function ma(p){return p[0].toLocaleString("en-US")+" of "+p[1].toLocaleString("en-US");}

  /* frame: title, subtitle, optional Men/Women switch, plot area, legend, table, source */
  function frame(host,o){
    host.textContent="";
    host.appendChild(h("p",o.title,"t"));
    if(o.sub)host.appendChild(h("p",o.sub,"st"));
    var state={who:"Men"},tg=null;
    if(o.toggle){
      tg=h("div",null,"tg");tg.setAttribute("role","group");tg.setAttribute("aria-label","Men's or women's games");
      ["Men","Women"].forEach(function(w){var b=h("button",w+"'s games");b.type="button";b.setAttribute("aria-pressed",w===state.who?"true":"false");
        b.addEventListener("click",function(){state.who=w;[].forEach.call(tg.children,function(c){c.setAttribute("aria-pressed",c===b?"true":"false");});redraw();});tg.appendChild(b);});
      host.appendChild(tg);
    }
    var plot=h("div");host.appendChild(plot);
    var lg=h("div",null,"lg");host.appendChild(lg);
    var det=h("details");det.appendChild(h("summary","Show the numbers as a table"));var tw=h("div",null,"tw");det.appendChild(tw);host.appendChild(det);
    host.appendChild(h("p",o.source,"src"));
    var tip=h("div",null,"tip");tip.setAttribute("role","status");host.appendChild(tip);
    function show(target,html){tip.innerHTML="";html.forEach(function(line,i){var d=h("div");if(i===0){d.appendChild(h("b",line));}else d.textContent=line;tip.appendChild(d);});tip.style.display="block";
      var hr=host.getBoundingClientRect(),r=target.getBoundingClientRect();var x=r.left+r.width/2-hr.left,y=r.top-hr.top;
      var w=tip.offsetWidth,ht=tip.offsetHeight;var left=Math.max(6,Math.min(hr.width-w-6,x-w/2));var top=y-ht-10;if(top<4)top=y+r.height+10;tip.style.left=left+"px";tip.style.top=top+"px";}
    function hide(){tip.style.display="none";}
    function bind(node,lines){node.setAttribute("data-pt","1");node.setAttribute("tabindex","0");node.setAttribute("role","img");node.setAttribute("aria-label",lines.join(". "));
      node.addEventListener("mouseenter",function(){show(node,lines);});node.addEventListener("mouseleave",hide);node.addEventListener("focus",function(){show(node,lines);});node.addEventListener("blur",hide);
      node.addEventListener("click",function(e){e.stopPropagation();show(node,lines);});}
    document.addEventListener("click",hide);
    function table(heads,rows){tw.textContent="";var t=h("table"),tr=h("tr");heads.forEach(function(x){tr.appendChild(h("th",x));});t.appendChild(tr);rows.forEach(function(r){var row=h("tr");r.forEach(function(c){row.appendChild(h("td",c));});t.appendChild(row);});tw.appendChild(t);}
    function legend(items){lg.textContent="";items.forEach(function(it){var sp=h("span");var i=h("i");if(it.hollow){i.style.border="2.5px solid "+it.color;i.style.background="#fff";}else i.style.background=it.color;sp.appendChild(i);sp.appendChild(document.createTextNode(it.label));lg.appendChild(sp);});}
    var lastW=0;
    function redraw(){var w=Math.max(280,Math.floor(plot.clientWidth));lastW=w;plot.textContent="";o.draw({plot:plot,w:w,who:state.who,bind:bind,table:table,legend:legend});}
    redraw();
    var to=null;window.addEventListener("resize",function(){clearTimeout(to);to=setTimeout(function(){if(Math.abs(plot.clientWidth-lastW)>8)redraw();},150);});
  }

  function axis(svg,x,ticks,y0,y1,fmt,zero){
    ticks.forEach(function(t){svg.appendChild(s("line",{x1:x(t),x2:x(t),y1:y0,y2:y1,stroke:(zero&&t===0)?"#8a8a8a":GRID,"stroke-width":(zero&&t===0)?1.5:1}));
      svg.appendChild(s("text",{x:x(t),y:y1+16,"text-anchor":"middle","font-size":12,fill:INK2},fmt(t)));});
  }
  function scale(d0,d1,r0,r1){return function(v){return r0+(v-d0)/(d1-d0)*(r1-r0);};}

  /* 1. first half vs second half, by where the students sit */
  function byType(D){return {title:"Where the students sit does not predict how visitors shoot after halftime",sub:"Visiting teams' free throw percentage by half, 2021-22 to now, grouped by student section location.",toggle:true,
    source:"Source: ESPN play-by-play; student section locations coded by Disruptor Sports. Hover or tap a dot for the counts.",
    draw:function(c){var rows=D.types[c.who],w=c.w,rowH=58,top=6,H=top+rows.length*rowH+28,svg=s("svg",{viewBox:"0 0 "+w+" "+H,width:w,height:H,role:"group","aria-label":"Free throw percentage by half and student section location"});
      var x=scale(66,74,16,w-16);axis(svg,x,[66,68,70,72,74],top,top+rows.length*rowH,function(t){return t+"%";});
      rows.forEach(function(r,i){var y=top+i*rowH+38,a=pct(r.h1),b=pct(r.h2),col=COL[r.code];
        svg.appendChild(s("text",{x:16,y:top+i*rowH+18,"font-size":13.5,"font-weight":600,fill:INK},r.label+" ("+r.arenas+" arenas)"));
        svg.appendChild(s("line",{x1:x(a),x2:x(b),y1:y,y2:y,stroke:col,"stroke-width":2}));
        var d1=s("circle",{cx:x(a),cy:y,r:7,fill:SURF,stroke:col,"stroke-width":3});c.bind(d1,[r.label,"First half: "+f1(a)+"% ("+ma(r.h1)+")"]);svg.appendChild(d1);
        var d2=s("circle",{cx:x(b),cy:y,r:8,fill:col,stroke:SURF,"stroke-width":2});c.bind(d2,[r.label,"Second half: "+f1(b)+"% ("+ma(r.h2)+")","Change after halftime: "+sgn(b-a)+" points"]);svg.appendChild(d2);
      });
      c.plot.appendChild(svg);
      c.legend([{color:"#666",hollow:true,label:"First half"},{color:"#666",label:"Second half"}]);
      c.table(["Students sit","Arenas","First half","Second half","Change"],rows.map(function(r){var a=pct(r.h1),b=pct(r.h2);return [r.label,String(r.arenas),f1(a)+"%",f1(b)+"%",sgn(b-a)];}));
    }};}

  /* 2. every arena */
  function arenas(D){return {title:"Arena by arena, the four groups overlap almost completely",sub:"Each dot is one arena. Position shows how much better or worse visitors shot after halftime than before it, 2021-22 to now.",toggle:true,
    source:"The black line and \"avg\" give each group's combined change. Arenas with at least 150 visitor attempts in each half. Hover or tap a dot for the school.",
    draw:function(c){var all=D.arenas[c.who],codes=["visitor_end","home_end","both_ends","sideline"],names={};D.types[c.who].forEach(function(t){names[t.code]=t.label;});
      var w=c.w,bandH=78,top=6,H=top+codes.length*bandH+28,svg=s("svg",{viewBox:"0 0 "+w+" "+H,width:w,height:H,role:"group","aria-label":"Change in visitor free throw percentage after halftime, by arena"});
      var x=scale(-12,12,16,w-16);axis(svg,x,[-12,-8,-4,0,4,8,12],top,top+codes.length*bandH,function(t){return (t>0?"+":t<0?"−":"")+Math.abs(t);},true);
      var R=w<480?5:6;
      codes.forEach(function(code,i){var grp=all.filter(function(a){return a.code===code;}).map(function(a){var d=pct(a.h2)-pct(a.h1);return {a:a,d:Math.max(-12,Math.min(12,d)),raw:d};}).sort(function(p,q){return p.d-q.d;});
        var base=top+i*bandH+50,col=COL[code];
        svg.appendChild(s("text",{x:16,y:top+i*bandH+16,"font-size":13.5,"font-weight":600,fill:INK},names[code]));
        var placed=[];
        grp.forEach(function(p){var px=x(p.d),lvl=0;for(;;){var y=base-lvl*(2*R+1)*(lvl%2?1:1);var yy=base+(lvl===0?0:(lvl%2?-1:1)*Math.ceil(lvl/2)*(2*R+1));var hit=placed.some(function(q){return Math.abs(q.x-px)<2*R+1&&q.y===yy;});if(!hit){placed.push({x:px,y:yy});p.y=yy;break;}lvl++;if(lvl>6){p.y=yy;break;}}
          var dot=s("circle",{cx:px,cy:p.y,r:R,fill:col,stroke:SURF,"stroke-width":2});
          c.bind(dot,[p.a.school,"First half: "+f1(pct(p.a.h1))+"% ("+ma(p.a.h1)+")","Second half: "+f1(pct(p.a.h2))+"% ("+ma(p.a.h2)+")","Change: "+sgn(p.raw)+" points"]);svg.appendChild(dot);});
        var m1=0,a1=0,m2=0,a2=0;grp.forEach(function(p){m1+=p.a.h1[0];a1+=p.a.h1[1];m2+=p.a.h2[0];a2+=p.a.h2[1];});var avg=100*m2/a2-100*m1/a1;
        svg.appendChild(s("line",{x1:x(avg),x2:x(avg),y1:base-26,y2:base+26,stroke:INK,"stroke-width":2}));
        svg.appendChild(s("text",{x:w-16,y:top+i*bandH+16,"text-anchor":"end","font-size":12,fill:INK2},"avg "+sgn(avg)));
      });
      svg.appendChild(s("text",{x:16,y:H-0.5,"font-size":12,fill:INK2},"← worse after halftime"));
      svg.appendChild(s("text",{x:w-16,y:H-0.5,"text-anchor":"end","font-size":12,fill:INK2},"better after halftime →"));
      c.plot.appendChild(svg);c.legend([]);
      c.table(["School","Students sit","First half","Second half","Change"],all.map(function(a){return [a.school,names[a.code],f1(pct(a.h1))+"%",f1(pct(a.h2))+"%",sgn(pct(a.h2)-pct(a.h1))];}));
    }};}

  /* 3. schools that moved their students */
  function movers(D){return {title:"When schools moved their students, results went both ways",sub:"Visitors' free throw percentage at one basket before and after a school changed who sits behind it.",toggle:true,
    source:"Before and after periods run from 2005-06 to now and differ in length. Schools that moved this season have only a few games after the move.",
    draw:function(c){var rows=D.movers[c.who],w=c.w,rowH=64,top=6,H=top+rows.length*rowH+28,svg=s("svg",{viewBox:"0 0 "+w+" "+H,width:w,height:H,role:"group","aria-label":"Visitor free throw percentage before and after student section moves"});
      var x=scale(56,80,16,w-16);axis(svg,x,[56,60,64,68,72,76,80],top,top+rows.length*rowH,function(t){return t+"%";});
      var word={arrived:"students arrived behind this basket",left:"students left this basket",same:"no change at this basket"};
      rows.forEach(function(r,i){var y=top+i*rowH+48,a=pct(r.before),b=pct(r.after),col=COL[r.what];
        svg.appendChild(s("text",{x:16,y:top+i*rowH+16,"font-size":13.5,"font-weight":600,fill:INK},r.school+", "+r.half));
        svg.appendChild(s("text",{x:16,y:top+i*rowH+32,"font-size":12,fill:INK2},word[r.what]+", "+r.season));
        svg.appendChild(s("line",{x1:x(a),x2:x(b),y1:y,y2:y,stroke:col,"stroke-width":2}));
        var d1=s("circle",{cx:x(a),cy:y,r:6.5,fill:SURF,stroke:col,"stroke-width":3});c.bind(d1,[r.school+", "+r.half,"Before: "+f1(a)+"% ("+ma(r.before)+")",r.seasons_before+" seasons of data"]);svg.appendChild(d1);
        var d2=s("circle",{cx:x(b),cy:y,r:7.5,fill:col,stroke:SURF,"stroke-width":2});c.bind(d2,[r.school+", "+r.half,"After: "+f1(b)+"% ("+ma(r.after)+")",r.seasons_after+(r.seasons_after===1?" season":" seasons")+" of data","Change: "+sgn(b-a)+" points"]);svg.appendChild(d2);
      });
      c.plot.appendChild(svg);
      c.legend([{color:"#666",hollow:true,label:"Before the move"},{color:"#666",label:"After the move"},{color:COL.arrived,label:"Students arrived behind this basket"},{color:COL.left,label:"Students left"},{color:COL.same,label:"Unchanged basket, for comparison"}]);
      c.table(["School and half","What changed","Before","After","Change","Attempts after"],rows.map(function(r){var a=pct(r.before),b=pct(r.after);return [r.school+", "+r.half,word[r.what]+" ("+r.season+")",f1(a)+"%",f1(b)+"%",sgn(b-a),r.after[1].toLocaleString("en-US")];}));
    }};}

  /* 4. the estimates */
  function estimates(D){return {title:"Four estimates of the student section effect, all near zero",sub:"Estimated change in a visitor's chance of making a free throw when shooting toward the students, in percentage points. Bars show the 95% range.",toggle:false,
    source:"Each estimate compares the same visiting team's two halves within a game and adjusts for each shooter's season percentage. A bar that crosses zero means the data cannot tell the effect from none.",
    draw:function(c){var rows=D.estimates,w=c.w,rowH=54,top=6,H=top+rows.length*rowH+28,svg=s("svg",{viewBox:"0 0 "+w+" "+H,width:w,height:H,role:"group","aria-label":"Estimated effect of shooting toward the student section"});
      var x=scale(-4,4,16,w-16);axis(svg,x,[-4,-3,-2,-1,0,1,2,3,4],top,top+rows.length*rowH,function(t){return (t>0?"+":t<0?"−":"")+Math.abs(t);},true);
      rows.forEach(function(r,i){var y=top+i*rowH+36,v=r.v;
        svg.appendChild(s("text",{x:16,y:top+i*rowH+16,"font-size":13.5,"font-weight":600,fill:INK},r.label));
        svg.appendChild(s("line",{x1:x(v[1]),x2:x(v[2]),y1:y,y2:y,stroke:"#257de0","stroke-width":2,"stroke-linecap":"round"}));
        [v[1],v[2]].forEach(function(e){svg.appendChild(s("line",{x1:x(e),x2:x(e),y1:y-5,y2:y+5,stroke:"#257de0","stroke-width":2}));});
        var d=s("circle",{cx:x(v[0]),cy:y,r:8,fill:"#257de0",stroke:SURF,"stroke-width":2});c.bind(d,[r.label,"Estimate: "+sgn(v[0])+" points","95% range: "+sgn(v[1])+" to "+sgn(v[2])]);svg.appendChild(d);
        svg.appendChild(s("text",{x:x(v[2])+8,y:y+4.5,"font-size":12.5,"font-weight":600,fill:INK},sgn(v[0])));
      });
      svg.appendChild(s("text",{x:16,y:H-0.5,"font-size":12,fill:INK2},"← visitors shoot worse"));
      svg.appendChild(s("text",{x:w-16,y:H-0.5,"text-anchor":"end","font-size":12,fill:INK2},"visitors shoot better →"));
      c.plot.appendChild(svg);c.legend([]);
      c.table(["Comparison","Estimate","Low end","High end"],rows.map(function(r){return [r.label,sgn(r.v[0]),sgn(r.v[1]),sgn(r.v[2])];}));
    }};}

  var builders={bytype:byType,arenas:arenas,movers:movers,estimates:estimates};
  fetch(DATA_URL,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(D){
    hosts.forEach(function(host){var b=builders[host.getAttribute("data-chart")];if(b)frame(host,b(D));});
  }).catch(function(){hosts.forEach(function(host){host.textContent="This chart is temporarily unavailable.";});});
})();
