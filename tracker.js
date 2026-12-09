/* Hope Coliseum free throw tracker. Draws the tracker inside <div id="wvsn-ft-tracker"> from data.json. */
(function(){
  var DATA_URL="https://raw.githubusercontent.com/jmfreder123/wvsn-ft-tracker/main/data.json";
  var STORY_URL="https://www.wvsportsnation.com/is-hope-coliseums-student-section-move-making-a-difference-this-season/";
  var root=document.getElementById("wvsn-ft-tracker");
  if(!root)return;
  root.className="wvsn-ft";

  var css=[
    ".wvsn-ft{color:#1a1a1a;font-size:18px;line-height:1.55;margin:0 auto}",
    ".wvsn-ft *{box-sizing:border-box}",
    ".wvsn-ft p{margin:0 0 14px}",
    ".wvsn-ft a{color:#002855;text-decoration:underline}",
    ".wvsn-ft h3{font-size:1.2em;font-weight:700 !important;margin:0 0 8px;color:#1a1a1a}",
    ".wvsn-ft h3.team{font-size:1.45em;font-weight:700 !important;line-height:1.2;margin:40px 0 10px;padding:0 0 6px;color:#002855;border-bottom:2px solid #002855}",
    ".wvsn-ft h4{font-size:1.05em;font-weight:700 !important;margin:26px 0 4px;color:#1a1a1a}",
    ".wvsn-ft .sum{font-size:1.05em;margin:0 0 6px}",
    ".wvsn-ft .sum strong{font-weight:700}",
    ".wvsn-ft .hint,.wvsn-ft .upd,.wvsn-ft .note{font-size:.82em;color:#555;margin:0 0 8px}",
    ".wvsn-ft .upd{font-style:italic;margin-top:4px}",
    ".wvsn-ft .note{margin-top:30px;border-top:1px solid #ccc;padding-top:12px}",
    ".wvsn-ft .wrap{overflow-x:auto;margin:6px 0 0}",
    ".wvsn-ft table{border-collapse:collapse;width:100%;font-size:.92em;font-variant-numeric:tabular-nums;margin:0;border:0;background:none}",
    ".wvsn-ft th,.wvsn-ft td{padding:10px 12px;border:0;border-bottom:1px solid #ddd;text-align:right;white-space:nowrap;vertical-align:middle;background:none}",
    ".wvsn-ft th{font-weight:700 !important;color:#1a1a1a;white-space:normal;vertical-align:bottom;line-height:1.25;border-bottom:2px solid #1a1a1a}",
    ".wvsn-ft th.l,.wvsn-ft td.l{text-align:left}",
    ".wvsn-ft td.w{white-space:normal;min-width:11em}",
    ".wvsn-ft tr.k td{background:#f6f3e7;font-weight:700}",
    ".wvsn-ft .s{display:block;font-size:.82em;font-weight:400;color:#666}",
    ".wvsn-ft th button{all:unset;cursor:pointer;display:inline-block;font:inherit;font-weight:700;color:inherit}",
    ".wvsn-ft th button:hover,.wvsn-ft th button:focus-visible{text-decoration:underline}",
    ".wvsn-ft th button:focus-visible{outline:2px solid #002855;outline-offset:3px}",
    ".wvsn-ft th .ar{font-size:.75em}",
    "@media (max-width:600px){.wvsn-ft{font-size:16px}.wvsn-ft th,.wvsn-ft td{padding:9px 9px}}"
  ].join("");
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

  function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e;}
  function num(p){return p[1]?100*p[0]/p[1]:null;}
  function pct(p){var v=num(p);return v===null?"\u2014":v.toFixed(1)+"%";}
  function cell(p){var td=el("td",pct(p));td.appendChild(el("span",p[0]+"-"+p[1],"s"));return td;}
  function longDate(iso){return new Date(iso+"T12:00:00").toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});}
  function shortDate(iso){return new Date(iso+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"});}

  function strong(t){return el("strong",t);}
  function summary(s,ls){
    var p=el("p",null,"sum");
    p.appendChild(document.createTextNode("Visiting teams are shooting "));p.appendChild(strong(pct(s.h2)));
    p.appendChild(document.createTextNode(" ("+s.h2[0]+" of "+s.h2[1]+") in the second half, toward the students, and "));p.appendChild(strong(pct(s.h1)));
    p.appendChild(document.createTextNode(" ("+s.h1[0]+" of "+s.h1[1]+") in the first. Last season those figures were "+pct(ls.h2)+" and "+pct(ls.h1)+"."));
    return p;
  }

  function seasonTable(T){
    var w=el("div",null,"wrap"),t=el("table"),h=el("thead"),b=el("tbody"),tr=el("tr");
    ["Season","Home games","Visitors, first half","Visitors, second half","Visitors, all free throws","Visitors' average elsewhere","Visitors, final 5 minutes within 6 points"].forEach(function(x,i){var th=el("th",x);if(i===0)th.className="l";th.scope="col";tr.appendChild(th);});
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
      {h:"Visitor, first half",key:function(g){return num([g.H1m,g.H1a]);},show:function(g){return g.H1m+"-"+g.H1a;}},
      {h:"Visitor, second half",key:function(g){return num([g.H2m,g.H2a]);},show:function(g){return g.H2m+"-"+g.H2a;}},
      {h:"Visitor, game total",key:function(g){return num([g.m,g.a]);},show:function(g){return g.m+"-"+g.a+" ("+pct([g.m,g.a])+")";}},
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
      ths.forEach(function(x,i){x.ar.textContent=i===state.col?(state.dir===1?"\u00A0\u25B2":"\u00A0\u25BC"):"";x.th.setAttribute("aria-sort",i===state.col?(state.dir===1?"ascending":"descending"):"none");});
    }
    draw();return w;
  }

  function render(d){
    root.textContent="";
    var why=el("div");
    why.appendChild(el("h3","Why we track this"));
    why.appendChild(el("p","Before this season, West Virginia moved its student section at Hope Coliseum from the sideline to the seats behind the basket visiting teams shoot at in the second half. The athletic department said the goal was a hostile second-half environment for opponents."));
    why.appendChild(el("p","Free throws are the simplest place to look for an effect, because a visiting shooter stands alone at the line facing those seats. This page counts every free throw visiting teams take in Morgantown, split by half, and compares it with last season and with how the same opponents shoot everywhere else."));
    why.appendChild(el("p","A handful of games is a small sample, and a few makes or misses can move these percentages by several points. The numbers update the morning after each home game."));
    var rel=el("p");rel.appendChild(el("strong","Related: "));var a=el("a","Is Hope Coliseum\u2019s student section move making a difference this season?");a.href=STORY_URL;rel.appendChild(a);why.appendChild(rel);
    root.appendChild(why);
    root.appendChild(el("p","Every number on this page is a free throw by a visiting team. West Virginia's own free throws are not counted."+(d.through?" Through games of "+longDate(d.through)+".":""),"upd"));

    ["Men","Women"].forEach(function(label){
      var T=d.teams[label];if(!T)return;
      var s=T.season,ls=T.last_season;
      root.appendChild(el("h3",label+"'s basketball","team"));
      root.appendChild(summary(s,ls));
      root.appendChild(el("h4","Visiting teams' free throws, this season and last"));
      root.appendChild(seasonTable(T));
      root.appendChild(el("h4","Visiting teams' free throws, game by game, 2026-27"));
      root.appendChild(el("p","Select a column heading to sort.","hint"));
      root.appendChild(gameTable(T.games));
    });
    root.appendChild(el("p","Visitors shoot at the basket nearest their own bench in the second half, which is the student section end this season. \"Average elsewhere\" is each opponent's free throw percentage in its other games this season; in the season rows it is weighted by attempts at Hope Coliseum. \"Difference\" is the opponent's percentage in Morgantown minus its percentage elsewhere, in points. Overtime free throws count in the game and season totals. Source: ESPN play-by-play.","note"));
  }

  fetch(DATA_URL,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(render).catch(function(){root.textContent="";root.appendChild(el("p","The free throw tracker is temporarily unavailable.","upd"));});
})();
