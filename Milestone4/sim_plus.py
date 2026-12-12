"""Milestone 3: better simulators for the five freight agents (Route, Quote, Carrier, Weather, Customs).
Every simulator now (1) reads its starting values from the database, (2) runs a seeded Monte Carlo (same seed = same result) and shows a range
(10th to 90th percentile) instead of one number, (3) lists its assumptions, and (4) works on a private copy: nothing here writes to the live tables."""
import numpy as np, pandas as pd
import blocks as B
from blocks import Q, TEAL, BLUE, AMBER, RED, VIOLET
import sim_fq as S0
from sim_fq import g, usd, hav, _wrap, _D, STORM_AREAS
N = 500                                              # Monte Carlo draws per run

def _seed(a):
    try: s = int(float(a.get("seed", 42)))
    except Exception: s = 42
    return np.random.default_rng(s), s
def _p(v):
    v = np.asarray(v, float); v = v[np.isfinite(v)]
    return [float(np.percentile(v, q)) for q in (10, 50, 90)] if len(v) else [float("nan")] * 3
def _f(x, unit):
    if x is None or not np.isfinite(x): return "–"
    return {"usd": usd, "days": lambda z: f"{z:.1f} d", "pct": lambda z: f"{z:.1%}", "int": lambda z: f"{z:,.0f}", "num": lambda z: f"{z:,.2f}"}[unit](x)
def _range_table(rows, title, key):
    """rows: (metric, samples, unit). One line per metric: P10, median, P90."""
    out = []
    for name, v, unit in rows:
        lo, md, hi = _p(v); out.append({"metric": name, "p10": _f(lo, unit), "median": _f(md, unit), "p90": _f(hi, unit)})
    return B.table(out, ["metric", {"k": "p10", "label": "P10 (good case)"}, {"k": "median", "label": "median"}, {"k": "p90", "label": "P90 (bad case)"}], title=title, h=60 + 34 * len(out), key=key, sub=f"{N} seeded runs: 80% of outcomes fall between P10 and P90")
def _assume(lines, seed):
    return B.callout("  ".join(f"• {x}" for x in lines) + f"  • Random seed {seed}: run again with the same seed to get the same numbers.  • The simulator only reads the database: live data is never changed.", "info", "Assumptions of the improved simulator")

# ------------------------------------------------------------------------------------------ route
def lane_options():
    try:
        lanes, pm = S0._lanes(15); return [f"{r.o} → {r.d}" for r in lanes.itertuples()]
    except Exception: return []
def extra_route(a):
    import seanav; D = _D(); rng, seed = _seed(a); S = seanav.sea()
    lanes, pm = S0._lanes(40)
    if not len(lanes): return [], {}
    pick = a.get("lane") or ""; closed = tuple(c for c in (a.get("closures") or []) if c in seanav.BLOCK_GROUPS); area = a.get("area") or "None"; wind = g(a, "wind", 25); cong = g(a, "add", 0); dc = g(a, "delay_cost", 120)
    fuel = g(a, "fuel", 0) / 100; rate = 0.012 * (1 + fuel)                      # $ per tonne-nautical-mile, moves with the fuel price
    st = ((STORM_AREAS[area][0], STORM_AREAS[area][1], 700.0),) if area in STORM_AREAS and area != "None" else ()
    def routes_for(r):
        o_, d_ = pm[r.o], pm[r.d]; oo_, dd_ = (o_.lat, o_.lon), (d_.lat, d_.lon)
        try: return S.options(oo_, dd_, closed, st, D._access(oo_), D._access(dd_)) or (S.options(oo_, dd_, closed, (), D._access(oo_), D._access(dd_)) if st else [])
        except Exception: return []
    row = next((r for r in lanes.itertuples() if f"{r.o} → {r.d}" == pick), None)
    if row is not None: opts = routes_for(row)
    else:                                                                       # auto: the busy lane that has the most alternative routes (then the longest)
        best = None
        for r in list(lanes.itertuples())[:14]:
            ro = routes_for(r)
            if ro and (best is None or (len(ro), ro[0]["nm"]) > (len(best[1]), best[1][0]["nm"])): best = (r, ro)
        row, opts = best if best else (next(lanes.itertuples()), [])
    o, d = pm[row.o], pm[row.d]
    if not opts: return [B.callout(f"No sea route exists for {row.o} → {row.d} with these closures.", "danger", "Three-route comparison")], {"no_route": 1}
    opts = sorted(opts, key=lambda x: x["nm"])[:3]; t, n = float(row.t), int(row.n); dwell = (o.dw + d.dw) * .5 + .8 * cong * 2
    speed = np.clip(rng.normal(14, 1.5, N), 10, 17); dmul = rng.lognormal(0, .35, N); fshock = rng.normal(0, .08, N)
    days = np.array([x["nm"] / (speed * 24) + dwell * dmul for x in opts]); cost = np.array([x["nm"] * rate * (1 + fshock) * t + days[i] * dc * n for i, x in enumerate(opts)])
    cheapest = (cost == cost.min(axis=0)).mean(axis=1); fastest = (days == days.min(axis=0)).mean(axis=1)
    rows = []
    for i, x in enumerate(opts):
        dl, dm, dh = _p(days[i]); cl, cm, ch = _p(cost[i])
        rows.append({"route": x["name"], "nm": round(x["nm"]), "days": f"{dm:.1f} ({dl:.1f}–{dh:.1f})", "cost": f"{usd(cm)} ({usd(cl)}–{usd(ch)})", "cheapest": cheapest[i], "fastest": fastest[i]})
    best = int(np.argmax(cheapest)); labels = [x["name"] for x in opts]
    bl = [_assume([f"Lane {row.o} → {row.d}: {n} active shipment(s), {t:,.0f} t, read from the shipments table.", f"Speed 14 kn ± 1.5, port dwell from the ports table × a lognormal factor (σ 0.35), freight ${rate:.4f} per tonne-nm (fuel {fuel:+.0%}) ± 8%, waiting cost ${dc:g} per shipment-day.", "Closed chokepoints are removed from the sea-lane graph; a storm area blocks the sea inside its radius."], seed),
          B.kpis(("Best route (cost)", labels[best], f"cheapest in {cheapest[best]:.0%} of runs"), ("Routes available", len(opts), "of the 3 best shortest paths"), ("Fuel price", f"{fuel:+.0%}", f"${rate:.4f} per tonne-nm"), ("Closed", ", ".join(closed) or "none", f"storm: {area}")),
          B.card("Three routes compared: days and cost (P10–P90 in brackets)", B.table(rows, ["route", B.num_col("nm", "nautical miles", "int"), {"k": "days", "label": "days: median (P10–P90)"}, {"k": "cost", "label": "cost: median (P10–P90)"}, B.num_col("cheapest", "chance cheapest", "pct"), B.num_col("fastest", "chance fastest", "pct")], h=170, key="rt3"),
                 B.chart(B.bar(labels, {"median cost": [round(_p(cost[i])[1]) for i in range(len(opts))], "P90 cost": [round(_p(cost[i])[2]) for i in range(len(opts))]}, colors=[TEAL, RED]), h=240, key="rt3c"))]
    return bl, {"best_route": labels[best]}

# ------------------------------------------------------------------------------------------ quote
def extra_quote(a):
    rng, seed = _seed(a); fuel, car, fx, el0 = g(a, "pct", 0) / 100, g(a, "carrier", 0) / 100, g(a, "fx", 0) / 100, g(a, "elasticity", 2.0); dm = g(a, "margin", 0) / 100; disc = g(a, "discount", 0) / 100
    q = Q("SELECT quote_id, base_cost, customs_fee, fuel_surcharge, final_price, margin_pct FROM freight_quotes WHERE final_price>0 ORDER BY created_at DESC LIMIT 400")
    if not len(q): return [], {}
    p0 = q.final_price.values; c0 = p0 * (1 - q.margin_pct.values / 100); m0 = (p0 - c0) / p0
    c1 = c0 + q.base_cost.values * ((1 + car) * (1 + fx) - 1) + q.customs_fee.values * fx + q.fuel_surcharge.values * fuel
    ref = np.maximum(p0, c1 / (1 - np.clip(m0 + dm, .02, .6))) * (1 - disc)           # price after applying the new margin target and discount
    P, C = ref.sum(), c1.sum(); grid = np.linspace(-.15, .30, 46)
    el = np.clip(rng.lognormal(np.log(max(el0, .1)), .30, N), .2, 8); cs = rng.normal(0, .03, N); pw = rng.normal(0, .04, N)       # price sensitivity, cost shock, base win-rate wobble
    ev = lambda k: .45 * (1 + pw[k]) * np.exp(-el[k] * grid) * (P * (1 + grid) - C * (1 + cs[k]))
    best = np.array([grid[int(np.argmax(ev(k)))] for k in range(N)]); avg = P / len(ref)
    win_at = lambda x, k: np.clip(.45 * (1 + pw[k]) * np.exp(-el[k] * x), 0, 1)
    xm = float(np.median(best)); win = np.array([win_at(xm, k) for k in range(N)]); band = avg * (1 + best); margin_at = (P * (1 + best) - C) / (P * (1 + best)); prof = np.array([ev(k)[int(np.argmin(abs(grid - xm)))] for k in range(N)])
    bl = [_assume([f"Starting values: the {len(q)} newest quotes with a price (prices, costs, margins from freight_quotes). Fuel {fuel:+.0%} on the fuel surcharge, carrier rate {car:+.0%}, currency {fx:+.0%} on base cost and customs fee, margin target {dm*100:+.0f} pts, discount {disc:.0%}.", "Chance of winning a quote = 45% × exp(−price sensitivity × price change). Price sensitivity is lognormal around your setting (±30%); costs vary ±3%; the base win rate ±4%."], seed),
          B.kpis(("Recommended price move", f"{xm:+.1%}", f"P10–P90 {np.percentile(best,10):+.1%} to {np.percentile(best,90):+.1%}"), ("Average quote price band", f"{usd(np.percentile(band,10))} – {usd(np.percentile(band,90))}", f"median {usd(np.median(band))}"), ("Chance of winning at that price", f"{np.median(win):.0%}", f"P10–P90 {np.percentile(win,10):.0%}–{np.percentile(win,90):.0%}"), ("Margin at that price", f"{np.median(margin_at):.1%}", f"P10–P90 {np.percentile(margin_at,10):.1%}–{np.percentile(margin_at,90):.1%}")),
          _range_table([("Recommended price change", best, "pct"), ("Average quote price", band, "usd"), ("Chance of winning", win, "pct"), ("Expected profit, all open quotes", prof, "usd"), ("Margin", margin_at, "pct")], "Price band and chance of winning", "qt_rng"),
          B.card("Expected profit vs price change: median and P10–P90", B.chart(B.line([f"{x:+.0%}" for x in grid], {"P10": [round(float(np.percentile([ev(k)[i] for k in range(0, N, 5)], 10))) for i in range(len(grid))], "median": [round(float(np.percentile([ev(k)[i] for k in range(0, N, 5)], 50))) for i in range(len(grid))], "P90": [round(float(np.percentile([ev(k)[i] for k in range(0, N, 5)], 90))) for i in range(len(grid))]}, area=False, colors=[GREY_, TEAL, GREY_], dashed=("P10", "P90")), h=260, key="qt_band"))]
    if xm >= .29: bl.insert(1, B.callout("The best price is at the edge of the tested range (+30%): with this price sensitivity customers barely react. Raise the price sensitivity (3 to 4 is typical for spot freight) for a more realistic recommendation.", "warn", "Edge of the range"))
    return bl, {"price_move": xm}
GREY_ = "#8b8d98"

# ------------------------------------------------------------------------------------------ carrier
def extra_carrier(a):
    rng, seed = _seed(a); name = a.get("carrier"); loss = g(a, "loss", 100) / 100; dc = g(a, "delay_cost", 120); drop = g(a, "reliab", 5); short = g(a, "capacity", 20) / 100
    c = Q("SELECT name, rating, on_time_pct ot, avg_cost_index ci, risk_level FROM carriers")
    act = Q("SELECT shipment_id, carrier, weight_kg/1000.0 t, status FROM shipments WHERE status IN ('In Transit','Quoted','Anchorage Pending','Port Congestion Delay')"); load = act.groupby("carrier").size()
    if not name or name not in set(c.name): name = (load.sort_values(ascending=False).index[0] if len(load) else c.name.iloc[0])
    risk = c.risk_level.str.lower().map({"low": 0, "medium": 6, "high": 14}).fillna(6); score = lambda ot: c.rating / 5 * 40 + ot * .4 - c.ci * 12 - risk
    base = score(c.ot); dis = score(np.where(c.name == name, c.ot - drop * 2, c.ot - drop))
    r = c.assign(score_now=base, score_dis=dis); r["rank_now"] = r.score_now.rank(ascending=False).astype(int); r["rank_dis"] = r.score_dis.rank(ascending=False).astype(int); r["move"] = r.rank_now - r.rank_dis
    r = r[r.name.isin(load.index) | (r.name == name)].sort_values("rank_dis")
    mine = int(round((act.carrier == name).sum() * loss)); alts = r[(r.name != name) & r.name.isin(load.index)].head(6)
    cap = (load.reindex(alts.name).values * .30 * (1 - short)); cur = c[c.name == name].iloc[0]
    capd = np.clip(rng.normal(cap, np.maximum(cap * .15, .5), (N, len(cap))), 0, None) if len(cap) else np.zeros((N, 1)); room = capd.sum(axis=1)
    placed = np.minimum(mine, np.floor(room)); unplaced = mine - placed
    ot_alt = rng.normal(alts.ot.values.mean() - drop if len(alts) else 70, 3, N); delay_days = np.clip(cur.ot - ot_alt, 0, None) * .08 + 0                          # 1 point of on-time ~ 0.08 days
    wait = rng.lognormal(np.log(4), .5, N)                                            # days an unplaced shipment waits for capacity
    extra = placed * delay_days * dc + unplaced * wait * dc
    bl = [_assume([f"Disrupted carrier {name}: {mine} active shipment(s) displaced ({loss:.0%} of its load), read from the shipments table.", f"Reliability drop {drop:g} pts on every alternative (2× for the disrupted carrier); capacity shortage {short:.0%} on the 30% spare capacity each alternative can absorb (±15%).", f"An unplaced shipment waits about 4 days (lognormal); delay cost ${dc:g} per shipment-day; 1 on-time point ≈ 0.08 days."], seed),
          B.kpis(("Shipments displaced", mine, f"{name}, {loss:.0%} capacity lost"), ("Unplaced (median)", f"{np.median(unplaced):.0f}", f"P10–P90 {np.percentile(unplaced,10):.0f}–{np.percentile(unplaced,90):.0f}", "Critical" if np.median(unplaced) > 0 else None), ("Extra cost (median)", usd(np.median(extra)), f"P10–P90 {usd(np.percentile(extra,10))}–{usd(np.percentile(extra,90))}"), ("Top-ranked under disruption", r[r.name != name].name.iloc[0] if len(r[r.name != name]) else "–", "after the reliability drop")),
          _range_table([("Shipments with no capacity", unplaced, "int"), ("Shipments re-placed", placed, "int"), ("Extra delay + waiting cost", extra, "usd")], "Outcome ranges", "cr_rng"),
          B.table(r.head(12)[["name", "rank_now", "rank_dis", "move", "score_now", "score_dis"]].rename(columns={"name": "carrier"}), ["carrier", B.num_col("rank_now", "rank now", "int"), B.num_col("rank_dis", "rank under disruption", "int"), B.num_col("move", "places moved", "int"), B.num_col("score_now", "score now", "num"), B.num_col("score_dis", "score under disruption", "num")], title="Carriers ranked under the disruption (reliability + capacity shortage)", h=330, key="cr_rank")]
    return bl, {"unplaced_p50": float(np.median(unplaced))}

# ------------------------------------------------------------------------------------------ weather
def extra_weather(a):
    rng, seed = _seed(a); area = a.get("area") or "Red Sea"; wind = g(a, "wind", 28); rad = g(a, "radius", 900); dem = g(a, "demurrage", 900); dur = g(a, "duration", 3); la, lo = STORM_AREAS.get(area, STORM_AREAS["Red Sea"])
    try: v = Q("SELECT v.shipment_id, v.lat, v.lon, s.weight_kg/1000.0 t FROM vessels v JOIN shipments s USING(shipment_id)")
    except Exception: return [], {}
    if not len(v): return [], {}
    dist = hav(v.lat.values, _wrap(v.lon.values), la, lo)
    def one(w, D, R):
        inside = dist <= R; d0 = min(7.0, max(0.0, .25 * (w - 12))) * (.4 + .6 * min(D, 6) / 6)                  # base delay grows with how long the storm lasts
        days = d0 * (1 - dist[inside] / R * .5); return int(inside.sum()), float(days.sum()), float(days.mean()) if inside.any() else 0.0
    W = np.clip(rng.normal(wind, 3, N), 8, 45); Dd = np.clip(rng.lognormal(np.log(max(dur, .5)), .35, N), .5, 14); R_ = np.clip(rng.normal(rad, rad * .15, N), 100, 3000)
    res = np.array([one(W[k], Dd[k], R_[k]) for k in range(N)]); nv, tot_days, per_v = res[:, 0], res[:, 1], res[:, 2]; cost = tot_days * dem
    durs = [1, 2, 3, 5, 7, 10]; curve = [round(float(np.percentile([one(W[k], d, R_[k])[1] * dem for k in range(0, N, 10)], 50))) for d in durs]
    bl = [_assume([f"{len(v)} tracked vessels (positions from the vessels table) and the {area} storm centre.", f"Storm wind {wind:g} m/s ± 3, radius {rad:g} nm ± 15%, duration {dur:g} days (lognormal, σ 0.35).", "Delay days = 0.25 × (wind − 12 m/s), capped at 7, × (0.4 + 0.6 × min(duration, 6)/6) × (1 − 0.5 × distance/radius). Demurrage and re-planning cost per shipment-day is your setting."], seed),
          B.kpis(("Vessels in the storm", f"{np.median(nv):.0f}", f"P10–P90 {np.percentile(nv,10):.0f}–{np.percentile(nv,90):.0f} of {len(v)}", "Critical" if np.median(nv) > 5 else None), ("Delay per vessel", f"{np.median(per_v):.1f} d", f"P10–P90 {np.percentile(per_v,10):.1f}–{np.percentile(per_v,90):.1f} d"), ("Demurrage cost", usd(np.median(cost)), f"P10–P90 {usd(np.percentile(cost,10))}–{usd(np.percentile(cost,90))}"), ("Storm duration", f"{dur:g} days", f"intensity {wind:g} m/s")),
          _range_table([("Vessels inside the storm", nv, "int"), ("Delay per vessel", per_v, "days"), ("Total delay (vessel-days)", tot_days, "int"), ("Delay + demurrage cost", cost, "usd")], "Delay days and demurrage cost", "wx_rng"),
          B.card("Median demurrage cost vs storm duration", B.chart(B.bar([f"{d} d" for d in durs], {"cost": curve}, colors=[AMBER]), h=240, key="wx_dur"), sub=f"Wind {wind:g} m/s, radius {rad:g} nm, {dem:g} $/shipment-day")]
    return bl, {"vessels_p50": float(np.median(nv))}

# ------------------------------------------------------------------------------------------ customs
def extra_customs(a):
    rng, seed = _seed(a); hp = g(a, "hold", 20) / 100; dw = g(a, "dwell", 4); sc = g(a, "storage", 180); insp = g(a, "inspect", 10) / 100; miss = g(a, "missing", 8) / 100; md_ = g(a, "miss_days", 3)
    s = Q("SELECT shipment_id, dest_port d, status FROM shipments WHERE status IN ('In Transit','Port Congestion Delay','Anchorage Pending','Customs Hold')")
    n = len(s)
    if not n: return [], {}
    held = rng.binomial(n, hp, N); inspected = rng.binomial(n, insp, N); missing = rng.binomial(n, miss, N)
    dwell = np.clip(rng.lognormal(np.log(max(dw, .5)), .30, N), .5, 30); mdays = np.clip(rng.lognormal(np.log(max(md_, .5)), .40, N), .5, 30)
    days = held * dwell + inspected * 2.0 + missing * mdays                                     # shipment-days spent in customs: holds + 2-day physical inspections + waiting for documents
    cost = days * sc; per_day = (held + inspected * (2 / max(dw, 1)) + missing) * sc / np.maximum(1, (dwell + 2 + mdays) / 3)
    ports = s.groupby("d").size().sort_values(ascending=False).head(10); exp_days = ports * (hp * dw + insp * 2.0 + miss * md_)
    bl = [_assume([f"{n} inbound shipments read from the shipments table (status In Transit, Port Congestion Delay, Anchorage Pending, Customs Hold).", f"{hp:.0%} are put on hold for {dw:g} extra days (lognormal σ 0.30); {insp:.0%} get a physical inspection of 2 days; {miss:.0%} are missing a document and wait about {md_:g} days (lognormal σ 0.40).", f"Holding cost ${sc:g} per shipment-day. Counts are binomial draws, so the range reflects chance."], seed),
          B.kpis(("Holding cost (median)", usd(np.median(cost)), f"P10–P90 {usd(np.percentile(cost,10))}–{usd(np.percentile(cost,90))}", "Critical" if np.median(cost) > 50000 else None), ("Cost per day in customs", usd(np.median(per_day)), f"P10–P90 {usd(np.percentile(per_day,10))}–{usd(np.percentile(per_day,90))}"), ("Missing-document delays", f"{np.median(missing):.0f} shipments", f"P10–P90 {np.percentile(missing,10):.0f}–{np.percentile(missing,90):.0f}"), ("Inspection rate", f"{insp:.0%}", f"{np.median(inspected):.0f} shipments inspected")),
          _range_table([("Shipments held", held, "int"), ("Shipments inspected", inspected, "int"), ("Shipments missing documents", missing, "int"), ("Shipment-days in customs", days, "int"), ("Holding cost", cost, "usd")], "Holding cost and delays", "cu_rng"),
          B.card("Expected shipment-days in customs by destination port", B.chart(B.bar(list(ports.index), {"expected days": [round(float(x), 1) for x in exp_days.values]}, horizontal=True, colors=[VIOLET]), h=300, key="cu_port"))]
    return bl, {"cost_p50": float(np.median(cost))}

EXTRA = {"route": extra_route, "carriers": extra_carrier, "weather": extra_weather, "quotes": extra_quote, "margin": extra_quote, "customs": extra_customs}
def wrap(RUN):
    """simulators first (seeded P10-P90 ranges + assumptions + DB read-only), followed by supporting detail tables/maps."""
    def mk(pid, fn):
        def run(a):
            r = fn(a)
            try: bl, m = EXTRA[pid](a)
            except Exception as e: bl, m = [B.callout(f"The improved panel could not run: {e}", "warn")], {}
            # Put seeded P10-P90 panels and assumptions first; drop legacy single-number KPI/assumption blocks to avoid single-number clutter
            legacy = [b for b in r.get("blocks", []) if not (isinstance(b, dict) and (b.get("t") == "kpis" or (b.get("t") == "callout" and b.get("title") == "Assumptions")))]
            r["blocks"] = bl + legacy; r["m"] = {**r.get("m", {}), **m}; return r
        return run
    return {k: mk(k, f) for k, f in RUN.items()}

# ------------------------------------------------------------------------------------------ extra form fields per simulator
def _r(n, l, lo, hi, v, st=None):
    d = {"name": n, "label": l, "type": "range", "min": lo, "max": hi, "value": v}
    if st: d["step"] = st
    return d
SEED = lambda: {"name": "seed", "label": "Random seed (same seed = same result)", "type": "number", "value": 42}
def _lane_field():
    o = ["(auto: lane with the most alternative routes)"] + lane_options(); return {"name": "lane", "label": "Lane for the three-route comparison", "type": "select", "options": o, "value": o[0]}
FIELDS = {"route": lambda: [_r("fuel", "Fuel price change %", -30, 80, 0), _lane_field(), SEED()],
          "quotes": lambda: [_r("margin", "Target margin change (points)", -10, 10, 0), SEED()],
          "margin": lambda: [_r("margin", "Target margin change (points)", -10, 10, 0), SEED()],
          "carriers": lambda: [_r("reliab", "On-time reliability drop of the alternatives (points)", 0, 30, 5), _r("capacity", "Capacity shortage at the alternatives %", 0, 80, 20), SEED()],
          "weather": lambda: [_r("duration", "Storm duration (days)", 1, 10, 3), SEED()],
          "customs": lambda: [_r("inspect", "Physical inspection rate %", 0, 60, 10), _r("missing", "Shipments missing a document %", 0, 40, 8), _r("miss_days", "Delay per missing document (days)", 1, 14, 3), SEED()]}
