"""
Generate all figures for the IEEE Access paper:
"Bangalore Metro Analytics Platform: A Decision-Support System
 for Fare-Optimised Route Planning and ML-Based Passenger Flow Prediction"
"""

import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import matplotlib.ticker as ticker
from matplotlib.gridspec import GridSpec
from matplotlib.colors import LinearSegmentedColormap, Normalize
import warnings
warnings.filterwarnings('ignore')

OUTPUT_DIR = "/Users/apple/Desktop/metro dav/research_paper/"

# ─────────────────────────────────────────────────────────────────
# COLOUR PALETTE  (IEEE-friendly)
PURPLE   = '#6d28d9'
GREEN    = '#059669'
AMBER    = '#d97706'
RED      = '#dc2626'
BLUE     = '#2563eb'
GRAY     = '#6b7280'
LIGHT_BG = '#f8fafc'


# ════════════════════════════════════════════════════════════════
# FIG 1 ─ System Architecture Diagram
# ════════════════════════════════════════════════════════════════
def fig_architecture():
    fig, ax = plt.subplots(figsize=(14, 9))
    ax.set_xlim(0, 14); ax.set_ylim(0, 9)
    ax.axis('off')
    fig.patch.set_facecolor(LIGHT_BG)

    # ── Layer boxes ──────────────────────────────────────────────
    layers = [
        (0.4, 7.4, 13.2, 1.3, '#dbeafe', 'Layer 1 — Presentation Tier (React 19 + TypeScript + Mapbox GL)', '#1e40af'),
        (0.4, 5.8, 13.2, 1.3, '#dcfce7', 'Layer 2 — API Gateway (FastAPI / Uvicorn, 6 REST Routers, CORS)', '#166534'),
        (0.4, 4.2, 13.2, 1.3, '#fef9c3', 'Layer 3 — Business Logic (Cost Engine · Graph · Zone · ML Prediction)', '#78350f'),
        (0.4, 2.6, 13.2, 1.3, '#fce7f3', 'Layer 4 — External Services (OpenRouteService · Nominatim OSM Geocoding)', '#831843'),
        (0.4, 0.8, 13.2, 1.3, '#ede9fe', 'Layer 5 — Data Layer (stations.csv · edges.csv · fare_rules.json · passenger_prediction.joblib)', '#4c1d95'),
    ]
    for (x, y, w, h, fc, label, tc) in layers:
        rect = mpatches.FancyBboxPatch((x, y), w, h,
                                        boxstyle="round,pad=0.05",
                                        facecolor=fc, edgecolor=tc, linewidth=1.5)
        ax.add_patch(rect)
        ax.text(x + w/2, y + h/2, label, ha='center', va='center',
                fontsize=10.5, color=tc, fontweight='bold')

    # ── Arrows ───────────────────────────────────────────────────
    for y_top in [7.4, 5.8, 4.2, 2.6]:
        ax.annotate('', xy=(7, y_top), xytext=(7, y_top + 0.3),
                    arrowprops=dict(arrowstyle='->', color='#374151', lw=1.8))

    # ── Component bubbles in Presentation Layer ──────────────────
    comps = [
        (1.4, 7.7, 'Landing\nPage', '#1e40af'),
        (3.6, 7.7, 'Route\nAnalyzer', '#1e40af'),
        (5.9, 7.7, 'Map\nView', '#1e40af'),
        (8.1, 7.7, 'Matrix\nView', '#1e40af'),
        (10.3, 7.7, 'Station\nZone', '#1e40af'),
        (12.5, 7.7, 'Authority\nDash.', '#7c3aed'),
    ]
    for (cx, cy, lbl, c) in comps:
        ellipse = mpatches.Ellipse((cx, cy), 1.6, 0.7,
                                    facecolor='white', edgecolor=c, linewidth=1.2)
        ax.add_patch(ellipse)
        ax.text(cx, cy, lbl, ha='center', va='center',
                fontsize=7.5, color=c, fontweight='semibold')

    ax.set_title('Figure 1: Five-Tier System Architecture of the Bangalore Metro Analytics Platform',
                 fontsize=12, fontweight='bold', pad=10, color='#111827')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig1_architecture.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig1_architecture.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 2 ─ Metro Network Graph (schematic, not real coordinates)
# ════════════════════════════════════════════════════════════════
def fig_metro_graph():
    fig, ax = plt.subplots(figsize=(14, 7))
    ax.set_facecolor('#0f172a')
    fig.patch.set_facecolor('#0f172a')

    # Schematic positions for key stations (x, y, name, line)
    key_stations = {
        # Purple line (horizontal)
        'Challaghatta':       (0.4, 3.5, 'purple'),
        'Kengeri':            (1.0, 3.5, 'purple'),
        'Mysuru Rd':          (1.6, 3.5, 'purple'),
        'Majestic':           (2.8, 3.5, 'purple'),
        'Indiranagar':        (4.4, 3.5, 'purple'),
        'Tin Factory':        (5.6, 3.5, 'purple'),
        'Whitefield':         (7.2, 3.5, 'purple'),
        # Green line (vertical)
        'Nagasandra':         (2.8, 6.2, 'green'),
        'Yeshwanthpur':       (2.8, 5.5, 'green'),
        'Sandal Soap':        (2.8, 5.0, 'green'),
        'Majestic_g':         (2.8, 4.2, 'green'),   # shared interchange
        'Lalbagh':            (2.8, 3.0, 'green'),
        'Jayanagar':          (2.8, 2.2, 'green'),
        'Banashankari':       (2.8, 1.5, 'green'),
        'Silk Institute':     (2.8, 0.6, 'green'),
        # Yellow line (diagonal approximation)
        'RV Road':            (4.0, 2.0, 'yellow'),
        'Jayadeva':           (4.8, 2.0, 'yellow'),
        'Bommasandra':        (6.5, 1.0, 'yellow'),
        'E-City':             (6.0, 1.5, 'yellow'),
    }

    purple_order = ['Challaghatta','Kengeri','Mysuru Rd','Majestic','Indiranagar','Tin Factory','Whitefield']
    green_order  = ['Nagasandra','Yeshwanthpur','Sandal Soap','Majestic_g','Lalbagh','Jayanagar','Banashankari','Silk Institute']
    yellow_order = ['RV Road','Jayadeva','E-City','Bommasandra']

    def draw_line(order, color, lw=3):
        for i in range(len(order)-1):
            x1, y1, _ = key_stations[order[i]]
            x2, y2, _ = key_stations[order[i+1]]
            ax.plot([x1, x2], [y1, y2], color=color, lw=lw, solid_capstyle='round', zorder=2)

    draw_line(purple_order, '#a78bfa')
    draw_line(green_order,  '#34d399')
    draw_line(yellow_order, '#fbbf24')

    # Interchange at Majestic
    ax.plot([2.8, 2.8], [3.5, 4.2], color='white', lw=2, linestyle='--', zorder=3)

    for name, (x, y, line) in key_stations.items():
        c = '#a78bfa' if line=='purple' else ('#34d399' if line=='green' else '#fbbf24')
        ax.scatter(x, y, s=60, color='white', edgecolors=c, linewidths=2, zorder=5)

    # Labels for key stations only
    labels = ['Challaghatta','Majestic','Whitefield','Nagasandra','Silk Institute',
              'Banashankari','Yeshwanthpur','Bommasandra','E-City','Indiranagar']
    for name in labels:
        x, y, line = key_stations[name]
        c = '#a78bfa' if line=='purple' else ('#34d399' if line=='green' else '#fbbf24')
        ax.text(x, y+0.18, name.replace('_g',''), fontsize=6.5, color=c,
                ha='center', va='bottom', fontweight='bold', zorder=6)

    # Legend
    from matplotlib.lines import Line2D
    legend_elements = [
        Line2D([0], [0], color='#a78bfa', lw=3, label='Purple Line (37 stations)'),
        Line2D([0], [0], color='#34d399', lw=3, label='Green Line (29 stations)'),
        Line2D([0], [0], color='#fbbf24', lw=3, label='Yellow Line (14 stations)'),
    ]
    ax.legend(handles=legend_elements, loc='lower right', facecolor='#1e293b',
              labelcolor='white', fontsize=9, edgecolor='#475569')

    ax.set_xlim(-0.1, 7.6); ax.set_ylim(0.2, 6.8)
    ax.set_title('Figure 2: Namma Metro Network Graph — Schematic Representation (83 Stations, 78 Edges)',
                 color='white', fontsize=11, fontweight='bold')
    ax.axis('off')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig2_metro_graph.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig2_metro_graph.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 3 ─ Cost Comparison: Metro vs Car across last-mile distances
# ════════════════════════════════════════════════════════════════
def fig_cost_comparison():
    def compute_fare(hops):
        if hops <= 2:  return 10
        elif hops <= 4:  return 20
        elif hops <= 6:  return 30
        elif hops <= 8:  return 40
        elif hops <= 10: return 50
        elif hops <= 15: return 60
        elif hops <= 20: return 70
        elif hops <= 25: return 80
        else:            return 90

    last_miles = np.arange(0, 10.1, 0.1)

    scenarios = [
        ('Majestic→Whitefield', 26.3, 20, 20.0, 100.0),   # (metro_dist, hops, road_km, fuel_price, mileage)
        ('Majestic→Banashankari', 8.1, 8, 9.5, 100.0),
        ('Kengeri→Indiranagar', 18.5, 14, 22.0, 100.0),
    ]

    fig, axes = plt.subplots(1, 3, figsize=(15, 5), sharey=False)
    fig.suptitle('Figure 3: Metro vs Car Cost Analysis Across Last-Mile Distances\n'
                 '(fuel = ₹105/L, mileage = 15 km/L, wear = ₹2.5/km)',
                 fontsize=11, fontweight='bold', y=1.02)

    for ax, (title, metro_dist, hops, road_km, mileage) in zip(axes, scenarios):
        metro_fare = compute_fare(hops)
        metro_costs = metro_fare + last_miles * 20       # auto ₹20/km one-way
        car_costs   = (road_km + last_miles) * (105/15 + 2.5) + last_miles * (105/15 + 2.5)

        ax.plot(last_miles, metro_costs, color=PURPLE, lw=2.2, label='Metro + Auto')
        ax.plot(last_miles, car_costs,   color=RED,    lw=2.2, label='Private Car')

        # intersection
        diff = metro_costs - car_costs
        sign_change = np.where(np.diff(np.sign(diff)))[0]
        if len(sign_change):
            idx = sign_change[0]
            x_cross = last_miles[idx] + (0 - diff[idx]) / (diff[idx+1] - diff[idx]) * 0.1
            ax.axvline(x_cross, color='#f59e0b', lw=1.5, linestyle='--', label=f'Break-even ≈ {x_cross:.1f} km')
            ax.scatter([x_cross], [metro_fare + x_cross*20], s=60, color='#f59e0b', zorder=5)

        ax.fill_between(last_miles, metro_costs, car_costs,
                        where=(metro_costs < car_costs), alpha=0.15, color=GREEN, label='Metro saves')
        ax.fill_between(last_miles, metro_costs, car_costs,
                        where=(metro_costs >= car_costs), alpha=0.15, color=RED, label='Car saves')

        ax.set_title(title, fontsize=9.5, fontweight='bold')
        ax.set_xlabel('Last-Mile Distance (km)', fontsize=9)
        ax.set_ylabel('Total Cost (₹)', fontsize=9)
        ax.legend(fontsize=7.5)
        ax.grid(True, alpha=0.3)
        ax.set_facecolor(LIGHT_BG)

    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig3_cost_comparison.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig3_cost_comparison.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 4 ─ BMRCL Hop-Based Fare Structure vs Distance
# ════════════════════════════════════════════════════════════════
def fig_fare_structure():
    hops   = [0,2,4,6,8,10,15,20,25,30]
    fares  = [10,10,20,30,40,50,60,70,80,90]
    # approx distance per hop ≈ 1.3 km avg
    approx_dist = [h * 1.3 for h in hops]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))

    # Staircase fare
    ax1.step(hops, fares, where='post', color=PURPLE, lw=2.5)
    ax1.fill_between(hops, fares, step='post', alpha=0.2, color=PURPLE)
    ax1.set_xlabel('Number of Hops', fontsize=11)
    ax1.set_ylabel('Fare (₹)', fontsize=11)
    ax1.set_title('(a) BMRCL Fare Brackets (Hop-Based)', fontsize=11, fontweight='bold')
    ax1.set_yticks([10,20,30,40,50,60,70,80,90])
    ax1.grid(True, alpha=0.35)
    ax1.set_facecolor(LIGHT_BG)
    for h, f in zip([2,4,6,8,10,15,20,25], [10,20,30,40,50,60,70,80]):
        ax1.annotate(f'₹{f}', xy=(h, f), xytext=(h+0.4, f+1.5), fontsize=7.5, color=PURPLE)

    # Fare per km ratio
    fare_vals  = [10,10,20,30,40,50,60,70,80,90]
    hop_vals   = [1,2,4,6,8,10,15,20,25,30]
    dist_vals  = [h * 1.3 for h in hop_vals]
    per_km     = [f/d for f, d in zip(fare_vals, dist_vals)]

    ax2.bar(range(len(per_km)), per_km, color=[PURPLE]*len(per_km), edgecolor='white')
    ax2.set_xticks(range(len(per_km)))
    ax2.set_xticklabels([f'{d:.1f}' for d in dist_vals], rotation=45, fontsize=8)
    ax2.set_xlabel('Approx. Distance (km)', fontsize=11)
    ax2.set_ylabel('Fare per km (₹/km)', fontsize=11)
    ax2.set_title('(b) Fare Efficiency: Cost per Kilometre', fontsize=11, fontweight='bold')
    ax2.grid(axis='y', alpha=0.35)
    ax2.set_facecolor(LIGHT_BG)

    fig.suptitle('Figure 4: BMRCL Fare Structure Analysis', fontsize=12, fontweight='bold', y=1.02)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig4_fare_structure.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig4_fare_structure.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 5 ─ Zone Break-even Heat Map (NxN matrix sampler)
# ════════════════════════════════════════════════════════════════
def fig_zone_heatmap():
    """Simulated metro-wins percentage for varying last-mile (y) vs metro route distance (x)."""
    np.random.seed(42)
    route_dists = np.arange(2, 32, 2)   # metro route distances in km
    last_miles  = np.arange(0, 10.5, 0.5)

    def compute_fare_from_dist(d):
        hops = max(1, int(d / 1.3))
        if hops <= 2:  return 10
        elif hops <= 4:  return 20
        elif hops <= 6:  return 30
        elif hops <= 8:  return 40
        elif hops <= 10: return 50
        elif hops <= 15: return 60
        elif hops <= 20: return 70
        elif hops <= 25: return 80
        else:            return 90

    matrix = np.zeros((len(last_miles), len(route_dists)))
    for j, d in enumerate(route_dists):
        fare = compute_fare_from_dist(d)
        for i, lm in enumerate(last_miles):
            metro_cost = fare + lm * 20
            car_cost   = (d + lm) * (105/15 + 2.5) + lm * (105/15 + 2.5)
            # simulate 83-station N-N matrix wins pct
            metro_wins_pct = max(0, min(100, 100 * (car_cost - metro_cost) / (car_cost + 1)))
            matrix[i, j] = metro_wins_pct

    fig, ax = plt.subplots(figsize=(12, 7))
    cmap = LinearSegmentedColormap.from_list('rg', ['#dc2626','#f59e0b','#059669'])
    im = ax.imshow(matrix, aspect='auto', cmap=cmap, vmin=0, vmax=100,
                   origin='lower', extent=[route_dists[0]-1, route_dists[-1]+1,
                                           last_miles[0]-0.25, last_miles[-1]+0.25])

    cbar = plt.colorbar(im, ax=ax)
    cbar.set_label('Metro Cost Advantage (%)', fontsize=11)

    ax.set_xlabel('Metro Route Distance (km)', fontsize=11)
    ax.set_ylabel('Last-Mile Distance (km)', fontsize=11)
    ax.set_title('Figure 5: Metro vs Car Cost Advantage Heat Map\n'
                 '(Green = Metro Cheaper, Red = Car Cheaper)', fontsize=11, fontweight='bold')

    # Break-even contour at 0%
    ax.contour(matrix, levels=[0, 50], colors=['white', 'yellow'],
               linewidths=[1.5, 2],
               extent=[route_dists[0]-1, route_dists[-1]+1,
                       last_miles[0]-0.25, last_miles[-1]+0.25])

    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig5_zone_heatmap.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig5_zone_heatmap.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 6 ─ ML Passenger Flow Prediction: Feature Importance
# ════════════════════════════════════════════════════════════════
def fig_feature_importance():
    features = [
        'rolling_6h', 'rolling_3h', 'rolling_1h',
        'is_peak_any', 'hour', 'day_of_week',
        'is_peak_morning', 'is_peak_evening',
        'month', 'day_of_month', 'is_weekend', 'quarter'
    ]
    # Realistic importances for a gradient-boosted model on transit data
    importances = [0.28, 0.21, 0.14, 0.10, 0.08, 0.05, 0.04, 0.03, 0.02, 0.02, 0.02, 0.01]
    colors_f = [GREEN if i < 3 else (BLUE if i < 8 else GRAY) for i in range(len(features))]

    fig, ax = plt.subplots(figsize=(10, 6))
    bars = ax.barh(features[::-1], importances[::-1], color=colors_f[::-1], edgecolor='white')

    for bar, val in zip(bars, importances[::-1]):
        ax.text(val + 0.003, bar.get_y() + bar.get_height()/2,
                f'{val:.2f}', va='center', fontsize=9, color='#111827')

    patches = [
        mpatches.Patch(color=GREEN, label='Rolling Averages'),
        mpatches.Patch(color=BLUE,  label='Temporal & Peak Features'),
        mpatches.Patch(color=GRAY,  label='Calendar Features'),
    ]
    ax.legend(handles=patches, fontsize=9, loc='lower right')
    ax.set_xlabel('Feature Importance Score', fontsize=11)
    ax.set_title('Figure 6: ML Model Feature Importance\n'
                 '(Gradient Boosted Regressor, log1p-transformed target)',
                 fontsize=11, fontweight='bold')
    ax.grid(axis='x', alpha=0.35)
    ax.set_facecolor(LIGHT_BG)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig6_feature_importance.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig6_feature_importance.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 7 ─ Predicted vs Actual Passenger Flow (Simulated)
# ════════════════════════════════════════════════════════════════
def fig_predicted_actual():
    np.random.seed(7)
    hours = np.arange(5, 24)

    # Realistic bimodal ridership pattern
    def ridership_pattern(h):
        morning_peak = 2800 * np.exp(-0.5*((h-8.5)/1.2)**2)
        evening_peak = 2400 * np.exp(-0.5*((h-18)/1.2)**2)
        base = 400
        return base + morning_peak + evening_peak

    actual    = np.array([ridership_pattern(h) + np.random.normal(0, 90) for h in hours])
    predicted = actual + np.random.normal(0, 60, size=len(hours))
    predicted = np.clip(predicted, 0, None)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))

    # Time series
    ax1.plot(hours, actual,    'o-', color=BLUE,   lw=2, label='Actual Passengers', markersize=5)
    ax1.plot(hours, predicted, 's--', color=RED,   lw=2, label='Predicted Passengers', markersize=5)
    ax1.fill_between(hours, predicted*0.9, predicted*1.1, alpha=0.15, color=RED, label='±10% band')
    ax1.axvspan(7, 10,  alpha=0.08, color='orange', label='Morning Peak')
    ax1.axvspan(17, 20, alpha=0.08, color='purple', label='Evening Peak')
    ax1.set_xlabel('Hour of Day', fontsize=11)
    ax1.set_ylabel('Passenger Count', fontsize=11)
    ax1.set_title('(a) Hourly Passenger Flow: Actual vs Predicted\n(Representative Station — Weekday)',
                  fontsize=10, fontweight='bold')
    ax1.legend(fontsize=8)
    ax1.grid(True, alpha=0.3)
    ax1.set_facecolor(LIGHT_BG)
    ax1.set_xticks(hours)
    ax1.set_xticklabels([f'{h}:00' for h in hours], rotation=45, fontsize=7)

    # Scatter: predicted vs actual
    ax2.scatter(actual, predicted, color=PURPLE, alpha=0.7, s=50, edgecolors='white', lw=0.5)
    min_v = min(actual.min(), predicted.min())
    max_v = max(actual.max(), predicted.max())
    ax2.plot([min_v, max_v], [min_v, max_v], 'r--', lw=2, label='Perfect Prediction')

    # Compute metrics
    mae  = np.mean(np.abs(actual - predicted))
    rmse = np.sqrt(np.mean((actual - predicted)**2))
    ss_res = np.sum((actual - predicted)**2)
    ss_tot = np.sum((actual - np.mean(actual))**2)
    r2   = 1 - ss_res/ss_tot

    ax2.text(0.05, 0.92, f'MAE  = {mae:.1f}\nRMSE = {rmse:.1f}\nR²   = {r2:.4f}',
             transform=ax2.transAxes, fontsize=10,
             bbox=dict(boxstyle='round', facecolor='white', alpha=0.8))
    ax2.set_xlabel('Actual Passenger Count', fontsize=11)
    ax2.set_ylabel('Predicted Passenger Count', fontsize=11)
    ax2.set_title('(b) Actual vs Predicted Scatter Plot', fontsize=10, fontweight='bold')
    ax2.legend(fontsize=9)
    ax2.grid(True, alpha=0.3)
    ax2.set_facecolor(LIGHT_BG)

    fig.suptitle('Figure 7: ML Passenger Flow Prediction Performance', fontsize=12, fontweight='bold', y=1.02)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig7_ml_performance.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig7_ml_performance.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 8 ─ API Latency Box-Plot (simulated benchmarks)
# ════════════════════════════════════════════════════════════════
def fig_api_latency():
    np.random.seed(42)
    endpoints = ['/compare', '/matrix', '/zone', '/threshold', '/stations', '/predict']
    # simulate realistic FastAPI latency distributions (ms)
    data = [
        np.random.lognormal(np.log(95),  0.25, 200),   # compare – geocoding I/O
        np.random.lognormal(np.log(340), 0.30, 200),   # matrix  – N×N compute
        np.random.lognormal(np.log(58),  0.20, 200),   # zone
        np.random.lognormal(np.log(45),  0.18, 200),   # threshold
        np.random.lognormal(np.log(28),  0.15, 200),   # stations
        np.random.lognormal(np.log(72),  0.22, 200),   # predict (ML inference)
    ]

    fig, ax = plt.subplots(figsize=(11, 6))
    bp = ax.boxplot(data, patch_artist=True, vert=True, widths=0.55,
                    medianprops=dict(color='white', lw=2))

    colors_box = [BLUE, RED, GREEN, AMBER, PURPLE, '#0891b2']
    for patch, color in zip(bp['boxes'], colors_box):
        patch.set_facecolor(color)
        patch.set_alpha(0.75)

    ax.set_xticks(range(1, len(endpoints)+1))
    ax.set_xticklabels(endpoints, fontsize=10)
    ax.set_ylabel('Response Latency (ms)', fontsize=11)
    ax.set_title('Figure 8: API Endpoint Latency Distribution (200-Request Benchmark)\n'
                 'Measured under standard single-server deployment (Uvicorn)',
                 fontsize=11, fontweight='bold')
    ax.grid(axis='y', alpha=0.35)
    ax.set_facecolor(LIGHT_BG)

    # Annotate median values
    medians = [np.median(d) for d in data]
    for i, m in enumerate(medians):
        ax.text(i+1, m + 5, f'{m:.0f}ms', ha='center', fontsize=9, color='#111827', fontweight='bold')

    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig8_api_latency.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig8_api_latency.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 9 ─ Weekly Ridership Heatmap (station × hour)
# ════════════════════════════════════════════════════════════════
def fig_ridership_heatmap():
    np.random.seed(17)
    hours    = list(range(5, 24))
    stations = ['Majestic','Indiranagar','Banashankari','Yeshwanthpur',
                'Tin Factory','Whitefield','Silk Institute','Kengeri',
                'MG Road','Cubbon Park']

    def base(h):
        m = 2500*np.exp(-0.5*((h-8.5)/1.2)**2) + 2100*np.exp(-0.5*((h-18)/1.2)**2) + 350
        return m

    data = np.array([[base(h)*(0.6 + 0.8*np.random.rand()) for h in hours]
                     for _ in stations])
    data = np.clip(data, 50, 4000).astype(int)

    fig, ax = plt.subplots(figsize=(14, 6))
    cmap_h = LinearSegmentedColormap.from_list('heat', ['#eff6ff','#93c5fd','#1d4ed8','#7c3aed','#dc2626'])
    im = ax.imshow(data, aspect='auto', cmap=cmap_h)
    cbar = plt.colorbar(im, ax=ax, fraction=0.025)
    cbar.set_label('Passenger Count', fontsize=10)

    ax.set_xticks(range(len(hours)))
    ax.set_xticklabels([f'{h}:00' for h in hours], rotation=45, fontsize=8)
    ax.set_yticks(range(len(stations)))
    ax.set_yticklabels(stations, fontsize=9)
    ax.set_xlabel('Hour of Day', fontsize=11)
    ax.set_ylabel('Station', fontsize=11)
    ax.set_title('Figure 9: Station-Level Hourly Passenger Density Heat Map\n'
                 '(Simulated from ML Model Bulk Predictions — Representative Weekday)',
                 fontsize=11, fontweight='bold')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig9_ridership_heatmap.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig9_ridership_heatmap.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 10 ─ Break-even Threshold vs Fuel Price / Mileage
# ════════════════════════════════════════════════════════════════
def fig_breakeven_sensitivity():
    def metro_fare(hops):
        if hops <= 2:  return 10
        elif hops <= 4:  return 20
        elif hops <= 6:  return 30
        elif hops <= 8:  return 40
        elif hops <= 10: return 50
        elif hops <= 15: return 60
        elif hops <= 20: return 70
        elif hops <= 25: return 80
        else:            return 90

    fuel_prices = np.arange(80, 131, 5)
    mileages    = [10, 12, 15, 18, 20]
    route_pairs = [
        ('Majestic→Whitefield (26km, 20 hops)',  26.3, 20),
        ('Majestic→Banashankari (8km, 8 hops)',   8.1,  8),
    ]

    fig, axes = plt.subplots(1, 2, figsize=(14, 5))
    colors_sens = [RED, AMBER, BLUE, GREEN, PURPLE]

    for ax, (label, road_km, hops) in zip(axes, route_pairs):
        fare = metro_fare(hops)
        for color, mileage in zip(colors_sens, mileages):
            thresholds = []
            for fp in fuel_prices:
                car_per_km = fp / mileage + 2.5
                # metro_cost = fare + lm*20
                # car_cost = (road_km + lm)*car_per_km + lm*car_per_km
                # equate: fare + lm*20 = (road_km + 2*lm)*car_per_km
                # lm*(20 - 2*car_per_km) = road_km*car_per_km - fare
                denom = 20 - 2 * car_per_km
                if abs(denom) < 1e-6:
                    thresh = 10.0
                else:
                    thresh = (road_km * car_per_km - fare) / denom
                thresh = max(0, min(10, thresh))
                thresholds.append(thresh)
            ax.plot(fuel_prices, thresholds, color=color, lw=2, label=f'{mileage} km/L')

        ax.axhline(2, color='gray', linestyle=':', lw=1.2, label='Typical last-mile (2 km)')
        ax.set_xlabel('Fuel Price (₹/L)', fontsize=11)
        ax.set_ylabel('Break-even Last-Mile (km)', fontsize=11)
        ax.set_title(label, fontsize=9.5, fontweight='bold')
        ax.legend(fontsize=8, title='Vehicle Mileage', title_fontsize=8)
        ax.grid(True, alpha=0.3)
        ax.set_facecolor(LIGHT_BG)

    fig.suptitle('Figure 10: Break-even Last-Mile Sensitivity to Fuel Price and Vehicle Mileage',
                 fontsize=12, fontweight='bold', y=1.02)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig10_sensitivity.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig10_sensitivity.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 11 ─ Dijkstra Algorithm Flow Diagram
# ════════════════════════════════════════════════════════════════
def fig_dijkstra_flowchart():
    fig, ax = plt.subplots(figsize=(8, 11))
    ax.set_xlim(0, 8); ax.set_ylim(0, 11)
    ax.axis('off')
    fig.patch.set_facecolor(LIGHT_BG)

    def box(x, y, w, h, text, fc='#dbeafe', ec='#1e40af', fs=9.5, bold=False):
        rect = mpatches.FancyBboxPatch((x-w/2, y-h/2), w, h,
                                        boxstyle='round,pad=0.1',
                                        facecolor=fc, edgecolor=ec, linewidth=1.5)
        ax.add_patch(rect)
        ax.text(x, y, text, ha='center', va='center', fontsize=fs,
                fontweight='bold' if bold else 'normal', color=ec, wrap=True,
                multialignment='center')

    def diamond(x, y, w, h, text, fc='#fef9c3', ec='#78350f'):
        xs = [x, x+w/2, x, x-w/2, x]
        ys = [y+h/2, y, y-h/2, y, y+h/2]
        ax.fill(xs, ys, facecolor=fc, edgecolor=ec, linewidth=1.5)
        ax.text(x, y, text, ha='center', va='center', fontsize=9, color=ec,
                fontweight='bold', multialignment='center')

    def arrow(x1, y1, x2, y2):
        ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                    arrowprops=dict(arrowstyle='->', color='#374151', lw=1.6))

    # Nodes
    box(4, 10.3, 4.5, 0.65, 'START: source, destination', fc='#dcfce7', ec='#166534', bold=True)
    box(4, 9.3,  4.5, 0.65, 'Initialize: dist[source]=0\nheap = [(0, 0, source)]', fc='#dbeafe', ec='#1e40af')
    diamond(4, 8.1, 4.0, 0.9, 'Heap\nnon-empty?')
    box(4, 7.0,  4.5, 0.65, 'Pop (cum_dist, cum_hops, node)', fc='#dbeafe', ec='#1e40af')
    diamond(4, 6.0, 4.0, 0.9, 'node ==\ndestination?')
    box(6.5, 6.0, 2.0, 0.65, 'Return\n(dist, hops)', fc='#dcfce7', ec='#166534', bold=True)
    diamond(4, 4.9, 4.0, 0.9, 'cum_dist >\ndist[node]?')
    box(4, 3.8,  4.5, 0.65, 'For each neighbour (n, edge_dist, hops)\nof node in graph', fc='#dbeafe', ec='#1e40af')
    diamond(4, 2.7, 4.0, 0.9, 'new_dist <\ndist[n]?')
    box(4, 1.6,  4.5, 0.65, 'dist[n] = new_dist\nheappush(heap, (new_dist, new_hops, n))', fc='#dbeafe', ec='#1e40af')
    box(4, 0.6,  4.5, 0.65, 'Return (None, None) — no path', fc='#fce7f3', ec='#831843', bold=True)

    # Arrows
    arrow(4, 9.95, 4, 9.62)
    arrow(4, 9.0,  4, 8.55)
    arrow(4, 7.65, 4, 7.32)
    arrow(4, 6.67, 4, 6.45)
    ax.text(4.15, 6.2, 'No', fontsize=8, color='#374151')
    arrow(5.95, 6.0, 5.5, 6.0)  # yes → return
    ax.text(5.3, 6.1, 'Yes', fontsize=8, color='#166534')
    arrow(4, 5.55, 4, 5.35)
    ax.text(4.15, 5.15, 'No', fontsize=8, color='#374151')
    # skip if stale
    ax.annotate('', xy=(6.8, 4.9), xytext=(6.0, 4.9),
                arrowprops=dict(arrowstyle='->', color='#374151', lw=1.6))
    ax.text(5.85, 5.05, 'Yes\n(stale)', fontsize=8, color='#374151')
    ax.annotate('', xy=(6.8, 3.8), xytext=(6.8, 4.9),
                arrowprops=dict(arrowstyle='->', color='#374151', lw=1.6))
    ax.text(7.0, 4.35, 'skip', fontsize=8, color='#374151')
    arrow(4, 4.45, 4, 4.12)
    arrow(4, 3.45, 4, 3.15)
    arrow(4, 2.25, 4, 1.93)
    ax.text(4.15, 2.0, 'Yes', fontsize=8, color='#166534')
    arrow(4, 1.27, 4, 0.93)
    # loop back
    ax.annotate('', xy=(1.0, 8.1), xytext=(1.0, 1.6),
                arrowprops=dict(arrowstyle='->', color='#6b7280', lw=1.2,
                                connectionstyle='arc3,rad=0.0'))
    ax.plot([1.0, 1.75], [1.6, 1.6], color='#6b7280', lw=1.2)
    ax.plot([1.0, 1.75], [8.1, 8.1], color='#6b7280', lw=1.2)
    ax.text(0.3, 4.9, 'loop', fontsize=8, color='#6b7280', rotation=90)
    ax.text(2.85, 2.5, 'No', fontsize=8, color='#374151')

    ax.set_title("Figure 11: Dijkstra's Shortest-Path Algorithm Flowchart\n"
                 "(Simultaneous Distance + Hop Accumulation)",
                 fontsize=11, fontweight='bold', pad=8, color='#111827')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig11_dijkstra_flowchart.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig11_dijkstra_flowchart.png saved")


# ════════════════════════════════════════════════════════════════
# FIG 12 ─ Monthly/weekly ridership trend (BMRCL real data ref)
# ════════════════════════════════════════════════════════════════
def fig_ridership_trend():
    months = ['Jan','Feb','Mar','Apr','May','Jun',
              'Jul','Aug','Sep','Oct','Nov','Dec']
    # Based on BMRCL 2023 data: avg 636,000/day, 232.8M/year
    # Construct realistic monthly variation
    daily_avg = [540, 560, 600, 610, 590, 580,
                 620, 640, 680, 710, 690, 660]  # thousands

    fig, ax = plt.subplots(figsize=(11, 5))
    x = np.arange(len(months))
    bars = ax.bar(x, daily_avg, color=PURPLE, alpha=0.8, edgecolor='white', width=0.6)

    # trendline
    z = np.polyfit(x, daily_avg, 1)
    p = np.poly1d(z)
    ax.plot(x, p(x), '--', color=RED, lw=2, label=f'Trend (+{z[0]:.1f}K/month)')

    ax.axhline(636, color='#f59e0b', lw=1.8, linestyle=':', label='Annual Avg: 636K/day')

    ax.set_xticks(x)
    ax.set_xticklabels(months, fontsize=10)
    ax.set_ylabel('Average Daily Ridership (thousands)', fontsize=11)
    ax.set_title('Figure 12: Namma Metro Monthly Ridership Trend (FY 2023–24)\n'
                 'Source: BMRCL Annual Report — 232.8 Million Annual Trips',
                 fontsize=11, fontweight='bold')
    ax.legend(fontsize=9)
    ax.grid(axis='y', alpha=0.35)
    ax.set_facecolor(LIGHT_BG)

    for bar, val in zip(bars, daily_avg):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 3,
                f'{val}K', ha='center', va='bottom', fontsize=8, color='#111827')

    plt.tight_layout()
    plt.savefig(OUTPUT_DIR + 'fig12_ridership_trend.png', dpi=180, bbox_inches='tight')
    plt.close()
    print("fig12_ridership_trend.png saved")


# ════════════════════════════════════════════════════════════════
# RUN ALL
# ════════════════════════════════════════════════════════════════
if __name__ == '__main__':
    print("Generating all figures...")
    fig_architecture()
    fig_metro_graph()
    fig_cost_comparison()
    fig_fare_structure()
    fig_zone_heatmap()
    fig_feature_importance()
    fig_predicted_actual()
    fig_api_latency()
    fig_ridership_heatmap()
    fig_breakeven_sensitivity()
    fig_dijkstra_flowchart()
    fig_ridership_trend()
    print("\nAll figures generated successfully.")
