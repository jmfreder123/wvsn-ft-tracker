/* Hope Coliseum free throw tracker. Draws the tables inside <div id="wvsn-ft-tracker"> from data.json. */
(function(){
  var DATA_URL="https://raw.githubusercontent.com/jmfreder123/wvsn-ft-tracker/main/data.json";
  var root=document.getElementById("wvsn-ft-tracker");
  if(!root)return;
  root.className="wvsn-ft";
  var st=document.createElement("style");st.textContent=".wvsn-ft{font-family:Georgia,'Times New Roman',serif;color:#1b1b1b;max-width:820px;margin:0 auto;line-height:1.45}.wvsn-ft h3{font-size:1.25em;margin:1.6em 0 .3em;border-bottom:2px solid #002855;padding-bottom:.2em}.wvsn-ft h4{font-size:1em;margin:1.2em 0 .3em}.wvsn-ft .upd,.wvsn-ft .note{font-family:Arial,Helvetica,sans-serif;font-size:.82em;color:#555;margin:.4em 0}.wvsn-ft .wrap{overflow-x:auto}.wvsn-ft table{border-collapse:collapse;width:100%;font-family:Arial,Helvetica,sans-serif;font-size:.9em;margin:.4em 0}.wvsn-ft th,.wvsn-ft td{padding:.45em .6em;border-bottom:1px solid #ddd;text-align:right;white-space:nowrap}.wvsn-ft th:first-child,.wvsn-ft td:first-child,.wvsn-ft .l{text-align:left}.wvsn-ft th{font-weight:600;border-bottom:2px solid #999;white-space:normal;vertical-align:bottom}.wvsn-ft td.w{white-space:normal;min-width:10em}.wvsn-ft .s{display:block;font-size:.82em;color:#666}.wvsn-ft tr.k td{background:#f6f3e7}";document.head.appendChild(st);
  function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e;}
  function pct(p){return p[1]?(100*p[0]/p[1]).toFixed(1)+"%":"—";}
  function cell(p){var td=el("td",pct(p));td.appendChild(el("span",p[0]+"-"+p[1],"s"));return td;}
  function longDate(iso){var d=new Date(iso+"T12:00:00");return d.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});}
  function shortDate(iso){var d=new Date(iso+"T12:00:00");return d.toLocaleDateString("en-US",{month:"short",day:"numeric"});}
  function table(heads){var w=el("div",null,"wrap"),t=el("table"),tr=el("tr");heads.forEach(function(h,i){var th=el("th",h);if(i<2&&heads.length===6)th.className="l";tr.appendChild(th);});t.appendChild(tr);w.appendChild(t);return {wrap:w,t:t};}
  function seasonRow(name,s,hl){var tr=el("tr");if(hl)tr.className="k";tr.appendChild(el("td",name,"w"));tr.appendChild(el("td",String(s.games)));tr.appendChild(cell(s.h1));tr.appendChild(cell(s.h2));tr.appendChild(cell(s.all));tr.appendChild(el("td",s.elsewhere_pct==null?"—":s.elsewhere_pct.toFixed(1)+"%"));tr.appendChild(cell(s.late));return tr;}
  function render(d){
    root.textContent="";
    root.appendChild(el("p","How visiting teams are shooting free throws in Morgantown since the student section moved behind the visitors' second-half basket."+(d.through?" Through games of "+longDate(d.through)+".":""),"upd"));
    ["Men","Women"].forEach(function(label){
      var T=d.teams[label];if(!T)return;
      root.appendChild(el("h3",label+"'s basketball"));
      var a=table(["Season","Home games","First half","Second half","All free throws","Visitors' average elsewhere","Final 5 minutes, within 6 points"]);
      a.t.appendChild(seasonRow("2026-27 (students behind the second-half basket)",T.season,true));
      a.t.appendChild(seasonRow("2025-26 (students on the sideline)",T.last_season,false));
      root.appendChild(a.wrap);
      root.appendChild(el("h4","2026-27 game by game"));
      var b=table(["Date","Opponent","First half","Second half","Game","Opponent's average elsewhere"]);
      T.games.forEach(function(g){var tr=el("tr");tr.appendChild(el("td",shortDate(g.date)));tr.appendChild(el("td",g.opp,"l"));tr.appendChild(el("td",g.H1m+"-"+g.H1a));tr.appendChild(el("td",g.H2m+"-"+g.H2a));tr.appendChild(el("td",g.m+"-"+g.a+" ("+pct([g.m,g.a])+")"));tr.appendChild(el("td",pct([g.opp_m,g.opp_a])));b.t.appendChild(tr);});
      root.appendChild(b.wrap);
    });
    root.appendChild(el("p","Visitors shoot at the basket nearest their own bench in the second half, which is the student section end this season. \"Average elsewhere\" is each opponent's free throw percentage in its other games this season, weighted by its attempts at Hope Coliseum. Overtime free throws count in the game and season totals. Samples this small can swing several points on a few shots. Source: ESPN play-by-play.","note"));
  }
  fetch(DATA_URL,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(render).catch(function(){root.textContent="";root.appendChild(el("p","The free throw tracker is temporarily unavailable.","upd"));});
})();
