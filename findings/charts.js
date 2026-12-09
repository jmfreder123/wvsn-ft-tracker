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
    ".ftc .q{font-weight:700;margin:2px 0 6px}",
    ".ftc .pk{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}",
    ".ftc .pk button{all:unset;cursor:pointer;padding:7px 12px;border:1px solid #bbb;border-radius:4px;font-size:.92em;color:#191919;background:#fff}",
    ".ftc .pk button[aria-pressed=true]{background:#191919;border-color:#191919;color:#fff;font-weight:600}",
    ".ftc .pk button:focus-visible,.ftc select:focus-visible{outline:2px solid #257de0;outline-offset:1px}",
    ".ftc .sc{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:.92em;margin:0 0 12px}",
    ".ftc select{font:inherit;padding:6px 8px;border:1px solid #bbb;border-radius:4px;background:#fff;color:#191919;max-width:100%}",
    ".ftc .ans{font-size:1.05em;margin:10px 0 2px}",
    ".ftc .ans b{font-weight:700}",
    ".ftc .sm{font-size:.85em;color:#666;margin:0}",
    ".ftc .big{font-size:1.5em;font-weight:700;margin:8px 0 0}",
    "@keyframes ftcpop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}",
    ".ftc .sh{transform-box:fill-box;transform-origin:center;animation:ftcpop .22s both}",
    "@media (prefers-reduced-motion:reduce){.ftc .sh{animation:none}}",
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
    function redraw(){var w=Math.max(280,Math.floor(plot.clientWidth));lastW=w;plot.textContent="";o.draw({plot:plot,w:w,who:state.who,bind:bind,table:table,legend:legend,again:redraw});}
    redraw();
    var to=null;window.addEventListener("resize",function(){clearTimeout(to);to=setTimeout(function(){if(Math.abs(plot.clientWidth-lastW)>8)redraw();},150);});
  }

  function axis(svg,x,ticks,y0,y1,fmt,zero){
    ticks.forEach(function(t){svg.appendChild(s("line",{x1:x(t),x2:x(t),y1:y0,y2:y1,stroke:(zero&&t===0)?"#8a8a8a":GRID,"stroke-width":(zero&&t===0)?1.5:1}));
      svg.appendChild(s("text",{x:x(t),y:y1+16,"text-anchor":"middle","font-size":12,fill:INK2},fmt(t)));});
  }
  function scale(d0,d1,r0,r1){return function(v){return r0+(v-d0)/(d1-d0)*(r1-r0);};}

  /* 0. the court: pick where the students sit, or pick a school */
  function court(D){
    var sel={code:"visitor_end",school:""};
    var BTN=[["visitor_end","Behind the visitors' second-half basket"],["home_end","Behind their first-half basket"],["both_ends","Behind both baskets"],["sideline","Along the sideline only"]];
    var NOTE={"West Virginia":"Shown with last season's layout. The students moved behind the second-half basket this season.","Indiana":"Shown with last season's layout. Indiana changed its student seating this season."};
    return {title:"Put the students anywhere. Visitors shoot about the same.",sub:"Pick where the students sit, or pick a school, and see how visiting teams shot at each basket. Games since 2021-22.",toggle:true,
    source:"Source: ESPN play-by-play; student section locations coded by Disruptor Sports. Teams switch baskets at halftime.",
    draw:function(c){
      var types=D.types[c.who],list=D.arenas[c.who].slice().sort(function(a,b){return a.school<b.school?-1:1;});
      var pick=null;if(sel.school){list.forEach(function(a){if(a.school===sel.school)pick=a;});if(!pick)sel.school="";}
      var code=pick?pick.code:sel.code,row=pick;if(!row)types.forEach(function(t){if(t.code===code)row=t;});
      c.plot.appendChild(h("p","Where do the students sit?","q"));
      var pk=h("div",null,"pk");pk.setAttribute("role","group");pk.setAttribute("aria-label","Student section location");
      BTN.forEach(function(b){var bt=h("button",b[1]);bt.type="button";bt.setAttribute("aria-pressed",(!pick&&b[0]===code)?"true":"false");bt.addEventListener("click",function(){sel.code=b[0];sel.school="";c.again();});pk.appendChild(bt);});
      c.plot.appendChild(pk);
      var sc=h("label",null,"sc");sc.appendChild(document.createTextNode("Or pick a school:"));var so=h("select");var o0=h("option","All arenas of this type");o0.value="";so.appendChild(o0);
      list.forEach(function(a){var o=h("option",a.school);o.value=a.school;if(a.school===sel.school)o.selected=true;so.appendChild(o);});
      so.addEventListener("change",function(){sel.school=so.value;c.again();});sc.appendChild(so);c.plot.appendChild(sc);

      var w=c.w,nar=w<480,m=nar?38:46,cw=w-2*m,ch=Math.round(nar?cw*0.72:Math.min(cw*0.5,250)),top=30,sb=(code==="sideline")?40:4,H=top+ch+sb+6;
      var svg=s("svg",{viewBox:"0 0 "+w+" "+H,width:w,height:H,role:"img","aria-label":"Diagram of a basketball court showing where the students sit and how visitors shot at each basket"});
      var x0=m,x1=m+cw,y0=top,y1=top+ch,cy=top+ch/2,LINE="#9a9a9a",STU="#257de0";
      function crowd(xa,ya,xb,yb){var gx=9,gy=9,g=s("g",{fill:STU});for(var yy=ya+4;yy<=yb-3;yy+=gy){for(var xx=xa+4+((Math.round((yy-ya)/gy)%2)?gx/2:0);xx<=xb-3;xx+=gx){g.appendChild(s("circle",{cx:xx,cy:yy,r:2.6}));}}svg.appendChild(g);}
      var left=(code==="home_end"||code==="both_ends"),right=(code==="visitor_end"||code==="both_ends"),side=(code==="sideline");
      if(left)crowd(2,y0+ch*0.12,x0-6,y1-ch*0.12);
      if(right)crowd(x1+6,y0+ch*0.12,w-2,y1-ch*0.12);
      if(side)crowd(x0+cw*0.2,y1+6,x1-cw*0.2,y1+sb);
      svg.appendChild(s("rect",{x:x0,y:y0,width:cw,height:ch,fill:"#fbf7ef",stroke:LINE,"stroke-width":2}));
      svg.appendChild(s("line",{x1:x0+cw/2,x2:x0+cw/2,y1:y0,y2:y1,stroke:LINE,"stroke-width":1.5}));
      svg.appendChild(s("circle",{cx:x0+cw/2,cy:cy,r:ch*(nar?0.07:0.12),fill:"none",stroke:LINE,"stroke-width":1.5}));
      var kw=cw*(nar?0.1:0.19),kh=ch*0.32;
      [[x0,1],[x1,-1]].forEach(function(e){var xe=e[0],d=e[1];
        svg.appendChild(s("rect",{x:d>0?xe:xe-kw,y:cy-kh/2,width:kw,height:kh,fill:"none",stroke:LINE,"stroke-width":1.5}));
        svg.appendChild(s("line",{x1:xe+d*5,x2:xe+d*5,y1:cy-ch*0.07,y2:cy+ch*0.07,stroke:"#666","stroke-width":2.5}));
        svg.appendChild(s("circle",{cx:xe+d*11,cy:cy,r:5,fill:"none",stroke:"#f47230","stroke-width":2.5}));});
      var a=pct(row.h1),b=pct(row.h2),big=nar?23:34;
      function num(xc,lab,v,p,stu){svg.appendChild(s("text",{x:xc,y:cy-big*0.55,"text-anchor":"middle","font-size":12.5,fill:INK2},lab));
        var t=s("text",{x:xc,y:cy+big*0.5,"text-anchor":"middle","font-size":big,"font-weight":700,fill:INK},f1(v)+"%");svg.appendChild(t);
        if(!nar)svg.appendChild(s("text",{x:xc,y:cy+big*0.5+18,"text-anchor":"middle","font-size":12,fill:INK2},ma(p)));
        var hit=s("rect",{x:xc-cw*0.14,y:cy-big,width:cw*0.28,height:big*2+14,fill:"transparent"});c.bind(hit,[lab,f1(v)+"% ("+ma(p)+")",stu?"Students sit behind this basket":"No student section behind this basket"]);svg.appendChild(hit);}
      num(x0+cw*(nar?0.29:0.31),nar?"First half":"Visitors, first half",a,row.h1,left);num(x0+cw*(nar?0.71:0.69),nar?"Second half":"Visitors, second half",b,row.h2,right);
      svg.appendChild(s("text",{x:x0,y:top-10,"font-size":12.5,fill:INK2},nar?"\u2190 visitors, 1st half":"\u2190 visitors shoot here before halftime"));
      svg.appendChild(s("text",{x:x1,y:top-10,"text-anchor":"end","font-size":12.5,fill:INK2},nar?"2nd half \u2192":"and here after \u2192"));
      c.plot.appendChild(svg);
      c.legend([{color:STU,label:"Student section"}]);
      var ans=h("p",null,"ans");function add(t,bold){ans.appendChild(bold?h("b",t):document.createTextNode(t));}
      var who=pick?("At "+pick.school+", visitors"):"Visitors";
      if(code==="visitor_end"){add(who+" made ");add(f1(b)+"%",1);add(" shooting at the students and ");add(f1(a)+"%",1);add(" at the other basket.");}
      else if(code==="home_end"){add(who+" made ");add(f1(a)+"%",1);add(" shooting at the students and ");add(f1(b)+"%",1);add(" at the other basket.");}
      else if(code==="both_ends"){add("Students at both baskets. "+who+" made ");add(f1(a)+"%",1);add(" at one and ");add(f1(b)+"%",1);add(" at the other.");}
      else{add("No students behind either basket. "+who+" made ");add(f1(a)+"%",1);add(" at one and ");add(f1(b)+"%",1);add(" at the other.");}
      c.plot.appendChild(ans);
      c.plot.appendChild(h("p",pick?(pick.games+" "+c.who.toLowerCase()+"'s games."+(NOTE[pick.school]?" "+NOTE[pick.school]:"")):(row.arenas+" arenas, "+(row.h1[1]+row.h2[1]).toLocaleString("en-US")+" free throws in "+c.who.toLowerCase()+"'s games."),"sm"));
      c.table(["Students sit","Arenas","First half","Second half"],types.map(function(r){return [r.label,String(r.arenas),f1(pct(r.h1))+"%",f1(pct(r.h2))+"%"];}));
    }};}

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

  /* 2. every arena, ranked */
  var SHORT={visitor_end:"Behind visitors' second-half basket",home_end:"Behind their first-half basket",both_ends:"Behind both baskets",sideline:"Sideline only"};
  function arenas(D){
    var st={all:false,school:""};
    return {title:"Every arena we tracked, ranked by how visitors shot",sub:"Visiting teams' free throw percentage since 2021-22, lowest first. Colors show where the students sit. Blue, for students behind the visitors' second-half basket, turns up at both ends of the list.",toggle:true,
    source:"Source: ESPN play-by-play. Each arena has roughly 1,000 to 1,500 visitor free throws, so gaps of a point or two between neighbors are within chance. Tap a dot for details.",
    draw:function(c){
      var list=D.arenas[c.who].map(function(a){return {a:a,v:100*(a.h1[0]+a.h2[0])/(a.h1[1]+a.h2[1])};}).sort(function(x,y){return x.v-y.v;});
      var n=list.length;list.forEach(function(r,i){r.rank=i+1;});
      if(st.school&&!list.some(function(r){return r.a.school===st.school;}))st.school="";
      var bar=h("div",null,"sc");var lab=h("label");lab.appendChild(document.createTextNode("Find a school: "));var so=h("select");var o0=h("option","None");o0.value="";so.appendChild(o0);
      list.slice().sort(function(x,y){return x.a.school<y.a.school?-1:1;}).forEach(function(r){var o=h("option",r.a.school);o.value=r.a.school;if(r.a.school===st.school)o.selected=true;so.appendChild(o);});
      so.addEventListener("change",function(){st.school=so.value;if(st.school)st.all=true;c.again();});lab.appendChild(so);bar.appendChild(lab);c.plot.appendChild(bar);
      var show=st.all?list:list.slice(0,10).concat([null]).concat(list.slice(n-10));
      var w=c.w,nar=w<480,rowH=26,top=22,nameW=nar?118:170,H=top+show.length*rowH+26,svg=s("svg",{viewBox:"0 0 "+w+" "+H,width:w,height:H,role:"group","aria-label":"Arenas ranked by visiting teams' free throw percentage"});
      var lo=62,hi=78,x=scale(lo,hi,nameW+14,w-46);axis(svg,x,nar?[62,66,70,74,78]:[62,64,66,68,70,72,74,76,78],top,top+show.length*rowH,function(t){return t+"%";});
      svg.appendChild(s("text",{x:0,y:12,"font-size":12,fill:INK2},"Toughest for visitors"));
      show.forEach(function(r,i){var y=top+i*rowH+rowH/2;
        if(!r){svg.appendChild(s("text",{x:0,y:y+4,"font-size":12.5,fill:INK2},"… "+(n-20)+" more arenas in between"));return;}
        var on=r.a.school===st.school;
        if(on)svg.appendChild(s("rect",{x:0,y:y-rowH/2+1,width:w,height:rowH-2,fill:"#f3f0e6"}));
        svg.appendChild(s("text",{x:0,y:y+4.5,"font-size":13,"font-weight":on?700:400,fill:INK},r.rank+". "+r.a.school));
        var d=s("circle",{cx:x(Math.max(lo,Math.min(hi,r.v))),cy:y,r:on?8:6.5,fill:COL[r.a.code],stroke:on?INK:SURF,"stroke-width":2});
        c.bind(d,[r.a.school+": "+f1(r.v)+"%","Students sit: "+SHORT[r.a.code].toLowerCase(),"First half "+f1(pct(r.a.h1))+"%, second half "+f1(pct(r.a.h2))+"%",(r.a.h1[1]+r.a.h2[1]).toLocaleString("en-US")+" free throws in "+r.a.games+" games"]);svg.appendChild(d);
        svg.appendChild(s("text",{x:w,y:y+4.5,"text-anchor":"end","font-size":12.5,"font-weight":on?700:400,fill:INK},f1(r.v)+"%"));
      });
      svg.appendChild(s("text",{x:0,y:H-2,"font-size":12,fill:INK2},"Easiest for visitors"));
      c.plot.appendChild(svg);
      var pk=h("div",null,"pk");var bt=h("button",st.all?"Show only the top and bottom 10":"Show all "+n+" arenas");bt.type="button";bt.addEventListener("click",function(){st.all=!st.all;if(!st.all)st.school="";c.again();});pk.appendChild(bt);pk.style.marginTop="8px";c.plot.appendChild(pk);
      c.legend(["visitor_end","home_end","both_ends","sideline"].map(function(k){return {color:COL[k],label:SHORT[k]};}));
      c.table(["Rank","School","Students sit","Visitors' FT%","First half","Second half"],list.map(function(r){return [String(r.rank),r.a.school,SHORT[r.a.code],f1(r.v)+"%",f1(pct(r.a.h1))+"%",f1(pct(r.a.h2))+"%"];}));
    }};}

  /* 3. schools that moved their students */
  function movers(D){return {title:"When schools moved their students, visitors did not reliably shoot worse",sub:"Visitors' free throw percentage at one basket, before and after the students moved. Arrows point from before to after.",toggle:true,
    source:"Source: ESPN play-by-play, 2005-06 to now. Before and after periods differ in length. Tap an arrow for the counts.",
    draw:function(c){var all=D.movers[c.who],rows=all.filter(function(r){return r.what!=="same";});
      function other(r){var o=null;all.forEach(function(q){if(q.school===r.school&&q.what==="same")o=q;});return o;}
      rows.sort(function(p,q){return (p.after[1]<200?1:0)-(q.after[1]<200?1:0);});
      var w=c.w,nar=w<480,top=4;function rh(r){return 78+(nar?16:0)+(other(r)?16:0)+((nar&&r.after[1]<200)?16:0);}var H=top+24;rows.forEach(function(r){H+=rh(r);});var svg=s("svg",{viewBox:"0 0 "+w+" "+H,width:w,height:H,role:"group","aria-label":"Visitor free throw percentage before and after student section moves"}),yc=top;
      var lo=54,hi=78,x=scale(lo,hi,14,w-14);
      var defs=s("defs",{});[["arrived",COL.arrived],["left",COL.left]].forEach(function(m){var mk=s("marker",{id:"ftc-ar-"+m[0],viewBox:"0 0 10 10",refX:8,refY:5,markerUnits:"userSpaceOnUse",markerWidth:12,markerHeight:12,orient:"auto-start-reverse"});mk.appendChild(s("path",{d:"M0,0 L10,5 L0,10 z",fill:m[1]}));defs.appendChild(mk);});svg.appendChild(defs);
      rows.forEach(function(r,i){var rowH=rh(r),y0=yc;yc+=rowH;var a=pct(r.before),b=pct(r.after),col=COL[r.what],small=r.after[1]<200,o=other(r),ty=y0+16;
        var d=b-a,dir=Math.abs(d)<0.05?"no change":((d<0?"down ":"up ")+Math.abs(d).toFixed(1)+" points");
        var head=r.school+", "+r.season+": students moved "+(r.what==="arrived"?"behind":"away from")+" the "+r.half.replace(" half","-half")+" basket";
        if(nar){svg.appendChild(s("text",{x:0,y:ty,"font-size":13.5,"font-weight":700,fill:INK},r.school+", "+r.season));ty+=16;svg.appendChild(s("text",{x:0,y:ty,"font-size":12.5,fill:INK},"Students moved "+(r.what==="arrived"?"behind":"away from")+" the "+r.half.replace(" half","-half")+" basket"));}
        else svg.appendChild(s("text",{x:0,y:ty,"font-size":13.5,"font-weight":700,fill:INK},head));
        ty+=17;svg.appendChild(s("text",{x:0,y:ty,"font-size":13,fill:INK},f1(a)+"% before, "+f1(b)+"% after ("+dir+")"+((small&&!nar)?". Only "+r.after[1]+" free throws so far.":"")));if(small&&nar){ty+=16;svg.appendChild(s("text",{x:0,y:ty,"font-size":12.5,fill:INK},"Only "+r.after[1]+" free throws so far."));}
        if(o){ty+=16;svg.appendChild(s("text",{x:0,y:ty,"font-size":12,fill:INK2},"Other basket, no seating change: "+f1(pct(o.before))+"% to "+f1(pct(o.after))+"%"));}
        var y=y0+rowH-20;
        svg.appendChild(s("line",{x1:x(lo),x2:x(hi),y1:y,y2:y,stroke:GRID,"stroke-width":1}));
        [56,60,64,68,72,76].forEach(function(t){svg.appendChild(s("line",{x1:x(t),x2:x(t),y1:y-3,y2:y+3,stroke:"#c9c9c9","stroke-width":1}));if(i===rows.length-1)svg.appendChild(s("text",{x:x(t),y:y+20,"text-anchor":"middle","font-size":12,fill:INK2},t+"%"));});
        var ln=s("line",{x1:x(a),x2:x(b),y1:y,y2:y,stroke:col,"stroke-width":small?2:3.5,"marker-end":"url(#ftc-ar-"+r.what+")"});if(small)ln.setAttribute("stroke-dasharray","5 4");svg.appendChild(ln);
        svg.appendChild(s("circle",{cx:x(a),cy:y,r:4.5,fill:SURF,stroke:col,"stroke-width":2.5}));
        var hit=s("rect",{x:Math.min(x(a),x(b))-12,y:y-12,width:Math.abs(x(b)-x(a))+24,height:24,fill:"transparent"});
        c.bind(hit,[r.school+", "+r.half+" basket","Before: "+f1(a)+"% ("+ma(r.before)+"), "+r.seasons_before+" seasons","After: "+f1(b)+"% ("+ma(r.after)+"), "+r.seasons_after+(r.seasons_after===1?" season":" seasons")]);svg.appendChild(hit);
      });
      c.plot.appendChild(svg);
      c.legend([{color:COL.arrived,label:"Students moved behind this basket"},{color:COL.left,label:"Students moved away"}]);
      c.table(["School","Basket","What changed","Before","After","Change","Free throws after"],all.map(function(r){var a=pct(r.before),b=pct(r.after);return [r.school+" ("+r.season+")",r.half,r.what==="arrived"?"Students moved behind it":r.what==="left"?"Students moved away":"No change",f1(a)+"%",f1(b)+"%",sgn(b-a),r.after[1].toLocaleString("en-US")];}));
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

  /* 5. simulation: how much 30 free throws bounce around by luck */
  function sim(D){
    var N=30,K=19,P=0.7,st={shots:null,tally:{},n:0,fresh:false};
    (D.movers.Men||[]).forEach(function(r){if(r.school==="West Virginia"&&r.half==="second half"&&r.what==="arrived"){K=r.after[0];N=r.after[1];}});
    function batch(){var a=[],m=0;for(var i=0;i<N;i++){var hit=Math.random()<P;a.push(hit);if(hit)m++;}st.tally[m]=(st.tally[m]||0)+1;st.n++;return a;}
    return {title:"Thirty free throws is not many. Try it.",sub:"This is a simulation, not real games. Imagine a shooter who makes 70% over a season. Press the button to have that shooter take "+N+" free throws, and see how far one batch can land from 70%.",
    source:"Simulated: each shot is an independent 70% chance. West Virginia's visitors are "+K+" of "+N+" in the second half at Hope Coliseum this season (ESPN play-by-play).",
    draw:function(c){
      var pk=h("div",null,"pk");
      [["Shoot "+N+" free throws",1],["Shoot 100 batches",100],["Start over",0]].forEach(function(b){var bt=h("button",b[0]);bt.type="button";bt.addEventListener("click",function(){
        if(b[1]===0){st.shots=null;st.tally={};st.n=0;}else{for(var i=0;i<b[1];i++)st.shots=batch();st.fresh=(b[1]===1);}c.again();});pk.appendChild(bt);});
      c.plot.appendChild(pk);
      var w=c.w,nar=w<480,per=nar?10:15,gap=Math.min(34,Math.floor((w-8)/per)),r=Math.min(11,gap*0.36),rowsN=Math.ceil(N/per),H1=rowsN*gap+6;
      var svg=s("svg",{viewBox:"0 0 "+w+" "+H1,width:w,height:H1,role:"img","aria-label":st.shots?("Latest batch: "+st.shots.filter(Boolean).length+" of "+N+" made"):"No shots taken yet"});
      for(var i=0;i<N;i++){var cx=gap/2+(i%per)*gap,cy=gap/2+Math.floor(i/per)*gap+2,hit=st.shots?st.shots[i]:null;
        var ci=s("circle",{cx:cx,cy:cy,r:r,fill:hit===true?"#257de0":SURF,stroke:hit===null?"#d0d0d0":(hit?"#257de0":"#8a8a8a"),"stroke-width":2});
        if(hit!==null&&st.fresh){ci.setAttribute("class","sh");ci.setAttribute("style","animation-delay:"+(i*28)+"ms");}
        svg.appendChild(ci);
        if(hit===false){var k=r*0.45;svg.appendChild(s("path",{d:"M"+(cx-k)+","+(cy-k)+" L"+(cx+k)+","+(cy+k)+" M"+(cx+k)+","+(cy-k)+" L"+(cx-k)+","+(cy+k),stroke:"#8a8a8a","stroke-width":2,fill:"none"}));}}
      c.plot.appendChild(svg);st.fresh=false;
      var m=st.shots?st.shots.filter(Boolean).length:null;
      c.plot.appendChild(h("p",m===null?"Press the button to shoot.":("Made "+m+" of "+N+": "+f1(100*m/N)+"%"),"big"));
      c.legend([{color:"#257de0",label:"Made"},{color:"#8a8a8a",hollow:true,label:"Missed"}]);
      /* tally of all batches so far */
      var lo=Math.round(N*0.4),hi=N,top=30,ph=nar?120:150,H2=top+ph+40,x=scale(lo-0.5,hi+0.5,10,w-10),colW=(w-20)/(hi-lo+1),mx=1,kk;
      for(kk in st.tally)mx=Math.max(mx,st.tally[kk]);
      var sv=s("svg",{viewBox:"0 0 "+w+" "+H2,width:w,height:H2,role:"group","aria-label":"All batches so far, by number made"});
      sv.appendChild(s("rect",{x:x(lo-0.5),y:top,width:x(K+0.5)-x(lo-0.5),height:ph,fill:"#f3f0e6"}));
      sv.appendChild(s("text",{x:x(lo-0.5)+4,y:top-8,"font-size":12.5,fill:INK},K+" of "+N+" or worse"+(nar?"":" (West Virginia's visitors)")));
      var x70=x(N*P);sv.appendChild(s("line",{x1:x70,x2:x70,y1:top,y2:top+ph,stroke:"#8a8a8a","stroke-width":1.5,"stroke-dasharray":"4 3"}));
      sv.appendChild(s("text",{x:x70+4,y:top-8,"font-size":12.5,fill:INK2},nar?"true 70%":"the shooter's true 70%"));sv.appendChild(s("line",{x1:x70,x2:x70,y1:top-4,y2:top,stroke:"#8a8a8a","stroke-width":1.5}));
      sv.appendChild(s("line",{x1:10,x2:w-10,y1:top+ph,y2:top+ph,stroke:"#8a8a8a","stroke-width":1}));
      for(var q=lo;q<=hi;q++){var cnt=st.tally[q]||0;if(q%3===0)sv.appendChild(s("text",{x:x(q),y:top+ph+16,"text-anchor":"middle","font-size":12,fill:INK2},Math.round(100*q/N)+"%"));
        if(!cnt)continue;var rr=Math.min(colW*0.4,7),lines=[q+" of "+N+" ("+f1(100*q/N)+"%)",cnt+(cnt===1?" batch":" batches")];
        if(mx*rr*2+4<=ph){for(var j=0;j<cnt;j++){var dd=s("circle",{cx:x(q),cy:top+ph-rr-1-j*(rr*2+1),r:rr,fill:"#257de0"});if(j===cnt-1)c.bind(dd,lines);sv.appendChild(dd);}}
        else{var bh=Math.max(2,(ph-6)*cnt/mx),bw=Math.min(24,colW-2),bx=x(q)-bw/2,by=top+ph-bh,rd=Math.min(4,bh/2);var bar=s("path",{d:"M"+bx+","+(by+bh)+" V"+(by+rd)+" Q"+bx+","+by+" "+(bx+rd)+","+by+" H"+(bx+bw-rd)+" Q"+(bx+bw)+","+by+" "+(bx+bw)+","+(by+rd)+" V"+(by+bh)+" Z",fill:"#257de0"});c.bind(bar,lines);sv.appendChild(bar);}}
      sv.appendChild(s("text",{x:w/2,y:H2-4,"text-anchor":"middle","font-size":12,fill:INK2},"Share of the "+N+" free throws made in one batch"));
      c.plot.appendChild(h("p","Every batch so far","q")).style.marginTop="16px";
      c.plot.appendChild(sv);
      var low=0;for(kk in st.tally)if(+kk<=K)low+=st.tally[kk];
      var ans=h("p",null,"ans");if(st.n){ans.appendChild(document.createTextNode("You have shot "+st.n+(st.n===1?" batch. ":" batches. ")));ans.appendChild(h("b",low+" of "+st.n));ans.appendChild(document.createTextNode(" came out at "+K+" of "+N+" or worse."));}else ans.textContent="No batches yet.";
      c.plot.appendChild(ans);
      c.plot.appendChild(h("p","Over the long run, a 70% shooter lands at "+K+" of "+N+" or worse in about 27 of every 100 batches.","sm"));
      var rows=[];for(q=lo;q<=hi;q++)if(st.tally[q])rows.push([q+" of "+N,f1(100*q/N)+"%",String(st.tally[q])]);
      c.table(["Made","Percentage","Batches"],rows.length?rows:[["None yet","",""]]);
    }};}

  var builders={court:court,sim:sim,bytype:byType,arenas:arenas,movers:movers,estimates:estimates};
  fetch(DATA_URL,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(D){
    hosts.forEach(function(host){var b=builders[host.getAttribute("data-chart")];if(b)frame(host,b(D));});
  }).catch(function(){hosts.forEach(function(host){host.textContent="This chart is temporarily unavailable.";});});
})();
