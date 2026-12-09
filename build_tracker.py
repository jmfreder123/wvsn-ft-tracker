#!/usr/bin/env python3
"""Rebuild data.json for the Hope Coliseum free throw tracker.

Reads ESPN's public schedule, play-by-play and team statistics feeds for
West Virginia men's and women's basketball home games and writes data.json.
Standard library only. Usage: python3 build_tracker.py [output_path] [--only-if-new-game]
"""
import json, sys, os, time, datetime, urllib.request
from zoneinfo import ZoneInfo

TEAM_ID = "277"            # West Virginia
SEASON = 2027              # ESPN labels 2026-27 as 2027
VENUE_WORD = "Coliseum"    # Hope Coliseum
BASE = "https://site.api.espn.com/apis/site/v2/sports/basketball/"
LEAGUES = {"Men": ("mens-college-basketball", 2), "Women": ("womens-college-basketball", 4)}
ET = ZoneInfo("America/New_York")

def get(url, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=45) as r:
                return json.load(r)
        except Exception as e:  # network errors are retried, then raised
            last = e; time.sleep(2 + 2 * i)
    raise last

def season_ft(league, team_id):
    d = get(f"{BASE}{league}/teams/{team_id}/statistics")
    made = att = None
    for cat in d.get("results", {}).get("stats", {}).get("categories", []):
        for s in cat.get("stats", []):
            if s.get("name") == "freeThrowsMade": made = int(round(s["value"]))
            if s.get("name") == "freeThrowsAttempted": att = int(round(s["value"]))
    return made, att

def game_row(league, nper, ev):
    comp = ev["competitions"][0]
    away = next(c for c in comp["competitors"] if c["homeAway"] == "away")
    away_id = away["team"]["id"]
    summ = get(f"{BASE}{league}/summary?event={ev['id']}")
    plays = summ.get("plays") or []
    if not plays:
        raise RuntimeError(f"no play-by-play yet for event {ev['id']}")
    row = {"id": ev["id"], "opp": away["team"].get("location") or away["team"].get("displayName"),
           "date": datetime.datetime.fromisoformat(ev["date"].replace("Z", "+00:00")).astimezone(ET).date().isoformat()}
    k = {x: 0 for x in ["H1m", "H1a", "H2m", "H2a", "OTm", "OTa", "m", "a", "latem", "latea"]}
    for p in plays:
        if "freethrow" not in (p.get("type", {}).get("text", "") or "").lower().replace(" ", ""):
            if "free throw" not in (p.get("text", "") or "").lower():
                continue
        if (p.get("team") or {}).get("id") != away_id:
            continue
        made = 1 if p.get("scoringPlay") else 0
        per = int(p["period"]["number"])
        half = "H1" if per <= nper / 2 else ("H2" if per <= nper else "OT")
        k[half + "a"] += 1; k[half + "m"] += made; k["a"] += 1; k["m"] += made
        try: mins = int(str(p["clock"]["displayValue"]).split(":")[0])
        except Exception: mins = 99
        close = abs(int(p.get("homeScore", 0)) - int(p.get("awayScore", 0))) <= 6
        if close and ((per == nper and mins < 5) or per > nper):
            k["latea"] += 1; k["latem"] += made
    row.update(k)
    sm, sa = season_ft(league, away_id)
    if sm is not None and sa is not None and sa - k["a"] > 0:
        row["opp_m"], row["opp_a"] = sm - k["m"], sa - k["a"]   # the opponent's other games
    else:
        row["opp_m"], row["opp_a"] = 0, 0
    return row

def summarize(games):
    t = lambda key: sum(g[key] for g in games)
    a = t("a")
    exp = sum(g["a"] * g["opp_m"] / g["opp_a"] for g in games if g["opp_a"] > 0)
    exp_a = sum(g["a"] for g in games if g["opp_a"] > 0)
    return {"games": len(games), "h1": [t("H1m"), t("H1a")], "h2": [t("H2m"), t("H2a")], "all": [t("m"), a],
            "late": [t("latem"), t("latea")], "elsewhere_pct": round(100 * exp / exp_a, 1) if exp_a else None}

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    only_new = "--only-if-new-game" in sys.argv
    out_path = args[0] if args else "data.json"
    here = os.path.dirname(os.path.abspath(__file__))
    baseline = json.load(open(os.path.join(here, "baseline_2025_26.json")))
    old = json.load(open(out_path)) if os.path.exists(out_path) else None
    out = {"teams": {}}
    last_date = None
    for label, (league, nper) in LEAGUES.items():
        sched = get(f"{BASE}{league}/teams/{TEAM_ID}/schedule?season={SEASON}")
        games = []
        for ev in sched.get("events", []):
            comp = ev["competitions"][0]
            home = next(c for c in comp["competitors"] if c["homeAway"] == "home")
            if home["team"]["id"] != TEAM_ID or comp.get("neutralSite"): continue
            if VENUE_WORD not in (comp.get("venue", {}).get("fullName") or ""): continue
            if not comp["status"]["type"]["completed"]: continue
            games.append(game_row(league, nper, ev))
        games.sort(key=lambda g: g["date"])
        if old and len(games) < len(old["teams"][label]["games"]):
            raise RuntimeError(f"{label}: found {len(games)} games, fewer than the {len(old['teams'][label]['games'])} already published")
        out["teams"][label] = {"season": summarize(games), "last_season": baseline[label], "games": games}
        if games: last_date = max(last_date or games[-1]["date"], games[-1]["date"])
    if only_new and old:
        ids = lambda d: sorted(g["id"] for t in d["teams"].values() for g in t["games"])
        if ids(old) == ids(out):
            print("NO NEW GAME: data.json left as it is"); return
    out["through"] = last_date
    out["built"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    tmp = out_path + ".tmp"
    json.dump(out, open(tmp, "w"), indent=1); os.replace(tmp, out_path)
    for label in out["teams"]:
        s = out["teams"][label]["season"]; print(label, s)

if __name__ == "__main__":
    main()
