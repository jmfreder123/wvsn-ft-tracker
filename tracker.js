/* Hope Coliseum free throw tracker. Draws the tracker inside <div id="wvsn-ft-tracker"> from data.json. */
(function(){
  var DATA_URL="https://raw.githubusercontent.com/jmfreder123/wvsn-ft-tracker/main/data.json";
  var STORY_URL="https://www.wvsportsnation.com/is-hope-coliseums-student-section-move-making-a-difference-this-season/";
  var root=document.getElementById("wvsn-ft-tracker");
  if(!root)return;
  root.className="wvsn-ft";

  var css=[
    ".wvsn-ft{--navy:#002855;--gold:#eaaa00;--ink:#1c2430;--muted:#5b6573;--line:#d9dde3;--tint:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:var(--ink);font-size:18px;line-height:1.5;margin:0 auto}",
    ".wvsn-ft *{box-sizing:border-box}",
    ".wvsn-ft .why{border-left:5px solid var(--gold);background:var(--tint);padding:18px 22px;margin:0 0 28px}",
    ".wvsn-ft .why h3{font-size:1.15em;margin:0 0 8px;color:var(--navy);border:0;padding:0}",
    ".wvsn-ft .why p{margin:0 0 10px}.wvsn-ft .why p:last-child{margin-bottom:0}",
    ".wvsn-ft a{color:var(--navy);text-decoration:underline}",
    ".wvsn-ft h3.team{font-size:1.5em;line-height:1.2;margin:36px 0 14px;padding:0 0 8px;color:var(--navy);border-bottom:3px solid var(--navy)}",
    ".wvsn-ft h4{font-size:1.1em;margin:28px 0 4px;color:var(--ink)}",
    ".wvsn-ft .hint,.wvsn-ft .upd,.wvsn-ft .note{font-size:.8em;color:var(--muted);margin:0 0 8px}",
    ".wvsn-ft .note{margin-top:28px;border-top:1px solid var(--line);padding-top:14px}",
    ".wvsn-ft .cards{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 6px}",
    ".wvsn-ft .card{flex:1 1 200px;border:1px solid var(--line);border-top:4px solid var(--navy);border-radius:4px;padding:14px 16px;background:#fff}",
    ".wvsn-ft .card.main{border-top-color:var(--gold)}",
    ".wvsn-ft .card .lab{font-size:.78em;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.03em}",
    ".wvsn-ft .card .big{font-size:2.3em;font-weight:700;line-height:1.1;color:var(--navy);margin:6px 0 2px;font-variant-numeric:tabular-nums}",
    ".wvsn-ft .card .sub{font-size:.85em;color:var(--muted)}",
    ".wvsn-ft .wrap{overflow-x:auto;margin:6px 0 0}",
    ".wvsn-ft table{border-collapse:collapse;width:100%;font-size:.92em;font-variant-numeric:tabular-nums;margin:0;border:0}",
    ".wvsn-ft th,.wvsn-ft td{padding:11px 12px;border:0;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap;vertical-align:middle}",
    ".wvsn-ft th{background:var(--navy);color:#fff;font-weight:600;white-space:normal;vertical-align:bottom;line-height:1.25}",
    ".wvsn-ft th.l,.wvsn-ft td.l{text-align:left}",
    ".wvsn-ft td.w{white-space:normal;min-width:11em}",
    ".wvsn-ft tbody tr:nth-child(even) td{background:var(--tint)}",
    ".wvsn-ft tr.k td{background:#fdf6df !important;font-weight:600}",
    ".wvsn-ft .s{display:block;font-size:.82em;font-weight:400;color:var(--muted)}",
    ".wvsn-ft th button{all:unset;cursor:pointer;display:inline-block;color:#fff;font:inherit;font-weight:600}",
    ".wvsn-ft th button:hover,.wvsn-ft th button:focus-visible{text-decoration:underline}",
    ".wvsn-ft th button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}",
    ".wvsn-ft th .ar{display:inline-block;width:1em;margin-left:4px;color:var(--gold);font-size:.8em}",
    "@media (max-width:600px){.wvsn-ft{font-size:16px}.wvsn-ft .card .big{font-size:2em}.wvsn-ft th,.wvsn-ft td{padding:9px 9px}}"
  ].join("");
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

  function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e;}
  function num(p){return p[1]?100*p[0]/p[1]:null;}
  function pct(p){var v=num(p);return v===null?"\u2014":v.toFixed(1)+"%";}
  function cell(p){var td=el("td",pct(p));td.appendChild(el("span",p[0]+"-"+p[1],"s"));return td;}
  function longDate(iso){return new Date(iso+"T12:00:00").toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});}
  function shortDate(iso){return new Date(iso+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"});}

  function card(label,p,sub,main){
    var c=el("div",null,"card"+(main?" main":""));
    c.appendChild(el("div",label,"lab"));
    c.appendChild(el("div",pct(p),"big"));
    c.appendChild(el("div",p[0]+" of "+p[1]+" made","sub"));
    if(sub)c.appendChild(el("div",sub,"sub"));
    return c;
  }

  function seasonTable(T){
    var w=el("div",null,"wrap"),t=el("table"),h=el("thead"),b=el("tbody"),tr=el("tr");
    ["Season","Home games","First half","Second half","All free throws","Visitors' average elsewhere","Final 5 minutes, within 6 points"].forEach(function(x,i){var th=el("th",x);if(i===0)th.className="l";th.scope="col";tr.appendChild(th);});
    h.appendChild(tr);t.appendChild(h);
    [["2026-27 (students behind the second-half basket)",T.season,true],["2025-26 (students on the sideline)",T.last_season,false]].forEach(function(r){
      var s=r[1],row=el("tr");if(r[2])row.className="k";
      row.appendChild(el("td",r[0],"l w"));row.appendChild(el("td",String(s.games)));row.appendChild(cell(s.h1));row.appendChild(cell(s.h2));row.appendChild(cell(s.all));
      row.appendChild(el("td",s.elsewhere_pct==null?"\u2014":s.elsewhere_pct.toFixed(1)+"%"));row.appendChild(cell(s.late));b.appendChild(row);
    });
    t.appendChild(b);w.appendChild(t);return w;
  }

  function gameTable(games){
    var cols=[
      {h:"Date",l:true,key:function(g){return g.date;},show:function(g){return shortDate(g.date);}},
      {h:"Opponent",l:true,key:function(g){return g.opp.toLowerCase();},show:function(g){return g.opp;}},
      {h:"First half",key:function(g){return num([g.H1m,g.H1a]);},show:function(g){return g.H1m+"-"+g.H1a;}},
      {h:"Second half",key:function(g){return num([g.H2m,g.H2a]);},show:function(g){return g.H2m+"-"+g.H2a;}},
      {h:"Game",key:function(g){return num([g.m,g.a]);},show:function(g){return g.m+"-"+g.a+" ("+pct([g.m,g.a])+")";}},
      {h:"Opponent's average elsewhere",key:function(g){return num([g.opp_m,g.opp_a]);},show:function(g){return pct([g.opp_m,g.opp_a]);}},
      {h:"Difference",key:function(g){var a=num([g.m,g.a]),b=num([g.opp_m,g.opp_a]);return a===null||b===null?null:a-b;},show:function(g){var a=num([g.m,g.a]),b=num([g.opp_m,g.opp_a]);if(a===null||b===null)return "\u2014";var d=a-b;return (d>0?"+":"")+d.toFixed(1);}}
    ];
    var state={col:0,dir:1};
    var w=el("div",null,"wrap"),t=el("table"),h=el("thead"),b=el("tbody"),tr=el("tr"),ths=[];
    cols.forEach(function(c,i){
      var th=el("th",null,c.l?"l":"");th.scope="col";
      var btn=el("button",c.h);btn.type="button";btn.title="Sort by "+c.h.toLowerCase();
      var ar=el("span","","ar");ar.setAttribute("aria-hidden","true");
      btn.appendChild(ar);th.appendChild(btn);tr.appendChild(th);ths.push({th:th,ar:ar});
      btn.addEventListener("click",function(){if(state.col===i){state.dir=-state.dir;}else{state.col=i;state.dir=c.l?1:-1;}draw();});
    });
    h.appendChild(tr);t.appendChild(h);t.appendChild(b);w.appendChild(t);
    function draw(){
      var c=cols[state.col];
      var rows=games.slice().sort(function(x,y){
        var a=c.key(x),d=c.key(y);
        if(a===null&&d===null)return 0;if(a===null)return 1;if(d===null)return -1;
        return (a<d?-1:a>d?1:0)*state.dir;
      });
      b.textContent="";
      rows.forEach(function(g){var r=el("tr");cols.forEach(function(k){r.appendChild(el("td",k.show(g),k.l?"l":""));});b.appendChild(r);});
      ths.forEach(function(x,i){x.ar.textContent=i===state.col?(state.dir===1?"\u25B2":"\u25BC"):"";x.th.setAttribute("aria-sort",i===state.col?(state.dir===1?"ascending":"descending"):"none");});
    }
    draw();return w;
  }

  function render(d){
    root.textContent="";
    var why=el("div",null,"why");
    why.appendChild(el("h3","Why we track this"));
    why.appendChild(el("p","Before this season, West Virginia moved its student section at Hope Coliseum from the sideline to the seats behind the basket visiting teams shoot at in the second half. The athletic department said the goal was a hostile second-half environment for opponents."));
    var p2=el("p","Free throws are the simplest place to look for an effect, because a visiting shooter stands alone at the line facing those seats. This page counts every free throw visiting teams take in Morgantown, split by half, and compares it with last season and with how the same opponents shoot everywhere else. ");
    var a=el("a","Read the story that started it.");a.href=STORY_URL;p2.appendChild(a);why.appendChild(p2);
    why.appendChild(el("p","A handful of games is a small sample, and a few makes or misses can move these percentages by several points. The numbers update the morning after each home game."));
    root.appendChild(why);
    if(d.through)root.appendChild(el("p","Through games of "+longDate(d.through)+".","upd"));

    ["Men","Women"].forEach(function(label){
      var T=d.teams[label];if(!T)return;
      var s=T.season,ls=T.last_season;
      root.appendChild(el("h3",label+"'s basketball","team"));
      var cards=el("div",null,"cards");
      cards.appendChild(card("Second half, toward the students",s.h2,"Last season: "+pct(ls.h2),true));
      cards.appendChild(card("First half, away from the students",s.h1,"Last season: "+pct(ls.h1)));
      cards.appendChild(card("All visitor free throws",s.all,s.elsewhere_pct==null?null:"Same opponents elsewhere: "+s.elsewhere_pct.toFixed(1)+"%"));
      root.appendChild(cards);
      root.appendChild(el("h4","This season and last"));
      root.appendChild(seasonTable(T));
      root.appendChild(el("h4","2026-27 game by game"));
      root.appendChild(el("p","Select a column heading to sort.","hint"));
      root.appendChild(gameTable(T.games));
    });
    root.appendChild(el("p","Visitors shoot at the basket nearest their own bench in the second half, which is the student section end this season. \"Average elsewhere\" is each opponent's free throw percentage in its other games this season; in the season rows it is weighted by attempts at Hope Coliseum. \"Difference\" is the opponent's percentage in Morgantown minus its percentage elsewhere, in points. Overtime free throws count in the game and season totals. Source: ESPN play-by-play.","note"));
  }

  fetch(DATA_URL,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(render).catch(function(){root.textContent="";root.appendChild(el("p","The free throw tracker is temporarily unavailable.","upd"));});
})();
