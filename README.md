# Hope Coliseum free throw tracker

Data and code behind the free throw tracker on wvsportsnation.com.

- `data.json` is what the page reads. It is rebuilt after West Virginia home games.
- `build_tracker.py` rebuilds `data.json` from ESPN's public schedule, play-by-play and team statistics feeds. Standard library only: `python3 build_tracker.py data.json`.
- `baseline_2025_26.json` holds last season's totals, which do not change.
- `tracker.js` draws the tables on the page from `data.json`.
- `embed.html` is the one line pasted into the WordPress page; it loads `tracker.js`.

Definitions: first half and second half are the visiting team's free throws in each half (quarters 1-2 and 3-4 for women's games). "Average elsewhere" is each opponent's season free throw percentage in its other games, weighted by its attempts at Hope Coliseum. "Final 5 minutes, within 6 points" counts visitor free throws in the last five minutes of regulation or in overtime with the score within six.
