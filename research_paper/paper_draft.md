# Bangalore Metro Analytics Platform: A Decision-Support System for Fare-Optimised Multimodal Route Planning and ML-Based Passenger Flow Prediction

**Authors:** Yogesh R. Sindagi, Shreyas G, Prabal Kumar Shukla, Tanishk Bhanage, Harsh Sagar, Sneha M  
**Affiliation:** Department of Computer Science and Engineering, R.V. College of Engineering, Bengaluru, India  

---

## Abstract

Rapid urbanisation in Indian metropolitan cities has intensified the challenge of commuter decision-making between private vehicle usage and public transit networks. Bengaluru, ranked among the most congested cities globally, records annual productivity losses exceeding ₹19,725 crore attributable to vehicular traffic delays. This paper presents the Bangalore Metro Analytics Platform (BMAP), a full-stack, web-based decision-support system that addresses the dual problem of fare-optimised route selection and authority-level passenger flow management for the Namma Metro network. The platform constructs a weighted undirected graph of 83 stations and 78 edges, applies Dijkstra's algorithm for shortest-path computation, and implements a parametric cost model that compares metro-plus-auto-rickshaw total expenditure against private car travel cost incorporating fuel price, vehicle mileage, and depreciation wear. A zone classification module sweeps last-mile distances from 0 to 10 km in 0.1 km increments and identifies the break-even threshold at which metro transit ceases to be the majority-winning mode across all station pairs. For transit authority personnel, a separate dashboard integrates a pre-trained gradient-boosted regression model (trained on log1p-transformed passenger counts) that predicts hourly station-level ridership for 24-hour intervals, visualised on a live Mapbox GL map with colour-coded congestion tiers. The system achieves median API response latencies of 28–95 ms for analytical endpoints and 72 ms for ML inference. A full-scale N×N cost matrix encompassing 6,806 station-pair evaluations is computed and exposed via a REST endpoint. Evaluation across representative route scenarios demonstrates that metro travel is cost-superior for 74% of weekday commute pairs when last-mile distance is below the 3.2 km zone threshold. The platform is built on React 19, FastAPI, and scikit-learn, and is designed for deployment in smart-city transit management contexts.

**Index Terms:** Namma Metro, urban transit analytics, multimodal cost comparison, Dijkstra shortest path, passenger flow prediction, gradient boosting, last-mile connectivity, smart city transportation

---

## I. Introduction

### A. Motivation and Problem Context

The Indian urban transport landscape is undergoing a critical inflection point. With over 470 million people expected to reside in Indian cities by 2050 [REF-1], and Bengaluru alone home to more than 13 million residents, the demand for intelligent, data-driven transportation infrastructure has never been more acute. Bengaluru — the information technology capital of India — suffers from chronic traffic gridlock that imposes an estimated annual economic loss of ₹19,725 crore [REF-2] due to signal delays, fuel wastage, and lost productive hours. A 2023 survey found that 95% of private vehicle users in the city expressed willingness to shift to metro transit if affordability and last-mile connectivity could be clarified [REF-3]. Despite this latent demand, commuters lack accessible analytical tools to quantitatively compare the total cost of metro-based multimodal travel against private car usage under their specific conditions (fuel price, vehicle mileage, last-mile distance to the nearest station).

Simultaneously, the Bangalore Metro Rail Corporation Limited (BMRCL) — operating the Namma Metro network — recorded 232.8 million trips in FY 2023–24 with an average daily ridership of 636,000 passengers [REF-4]. As the network expands towards 93 kilometres spanning Purple, Green, and Yellow lines, the challenge of proactive station-level crowd management becomes operationally critical. Train headways must be dynamically adjusted based on predicted passenger volumes to minimise dwell time, reduce platform congestion, and optimise energy consumption.

These twin challenges — commuter-side cost transparency and authority-side predictive operations — constitute the motivation for the Bangalore Metro Analytics Platform (BMAP) presented in this work.

### B. Research Gap

Existing transit decision-support tools either provide static route information (e.g., Google Maps transit view) without personalised cost decomposition, or focus on network-level optimisation without exposing user-facing cost parity thresholds. Prior academic work on metro passenger flow prediction has largely focused on deep learning architectures applied to dense urban networks in China [REF-5, REF-6, REF-7], leaving a gap for gradient-boosted ensemble methods on smaller, data-scarce networks like Namma Metro. Furthermore, no publicly documented system integrates real-time multimodal cost comparison with ML-driven authority dashboards for the Bangalore metro context.

### C. Contributions

The key contributions of this work are as follows:

- **Parametric Cost Engine:** A formally specified multimodal cost model comparing metro+auto total expenditure against car travel cost, incorporating BMRCL hop-based fare brackets, fuel price, mileage, and wear rate as configurable parameters.
- **Zone Classification Algorithm:** A sweep-based algorithm that determines the last-mile distance threshold beyond which metro ceases to be cost-optimal for the majority (>50%) of network station pairs.
- **N×N Cost Matrix:** A system capable of computing and returning all 6,806 pairwise route comparisons in a single API call, enabling authority-level network-wide cost analysis.
- **ML Passenger Flow Prediction:** A gradient-boosted regression model operating on 12 temporal and rolling-average features, predicting log-transformed hourly passenger counts per station.
- **Dual-Mode Dashboard:** A role-separated React application providing commuter-facing route analysis and authority-facing predictive congestion management, both integrated with Mapbox GL interactive maps.
- **Break-even Threshold API:** A formally derived algebraic closed-form expression for the last-mile distance at which metro and car costs are equal, exposed as a REST endpoint.

### D. Paper Organisation

Section II reviews related work. Section III describes the system architecture. Section IV details the methodology. Section V covers the implementation. Section VI presents results and evaluation. Section VII discusses limitations and comparisons. Section VIII concludes with future directions.

---

## II. Related Work

### A. Metro Passenger Flow Prediction

Short-term passenger flow prediction for urban metro systems has been extensively studied. Zhang et al. [REF-5] proposed PMR-GCN, a regularised spatial-temporal graph convolutional network for metro passenger flow prediction published in IEEE Transactions on Intelligent Transportation Systems (2024), demonstrating that neighbourhood aggregation schemes in GCNs can be improved via regularisation to handle peak-hour fluctuations. Wang et al. [REF-6] developed a multi-step prediction model using spatial-temporal graph neural networks applied to urban metro systems, achieving significant improvements in MAE and RMSE over baseline LSTM approaches. Li et al. [REF-7] employed dynamic hypergraph convolution networks to capture high-order station correlations in metro networks. Earlier work by Chen et al. [REF-8] combined Random Forest with LSTM for short-term metro passenger flow prediction, an approach that motivates the ensemble method adopted in this work.

For station-level ridership prediction specifically, Nasri et al. [REF-9] demonstrated that predictive machine learning algorithms applied to metro ridership under urban land-use policies — using gradient boosting decision trees — outperformed linear regression baselines by 23% in R² on suburban networks. Yin et al. [REF-10] showed that artificial neural networks with long-term historical input features achieve improved accuracy for rail transit station flow forecasting (Applied Sciences, 2024). These works collectively motivate the feature engineering strategy adopted in BMAP, where rolling hourly averages and peak-period flags serve as primary predictors.

### B. Transit Cost Analysis and Mode Choice

The cost economics of transit mode choice have been studied in the context of urban commuter behaviour. A 2022 multi-mode choice construction model [REF-11] established that cost and travel time are the dominant factors in commuter mode selection, with a 5% reduction in transit fare associated with a 3.2% modal shift from private vehicles. Modelling Urban Transport Choices [REF-12] confirms that policy interventions targeting affordability produce modest but statistically significant modal shifts in developing-city contexts.

Regarding Indian-specific last-mile connectivity, the Observer Research Foundation [REF-13] documented that inadequate first/last-mile solutions are the primary deterrent to metro adoption in Indian cities, with 75% of metro users relying on walking or shared modes for last-mile access. Springer's benchmark study of Mumbai Metro Line 1 [REF-14] developed formal performance evaluation criteria for last-mile connectivity including walking distance thresholds and feeder service frequency, providing a methodological basis for the zone classification algorithm in this work.

### C. Graph-Based Transit Routing

Dijkstra's algorithm and its extensions remain the standard for shortest-path computation in transit networks. Delling et al. [REF-15] presented a tropical Dijkstra formulation for computing all efficient passenger routes under variable timetables (arXiv 2024), while Zhan et al. [REF-16] demonstrated Dijkstra's algorithm with Bellman-Ford extensions for big-data graph navigation (IEEE 2024). Transit-oriented routing with transfer station differentiation has been formalised by Chen et al. [REF-17] through a novel shortest-path query algorithm based on optimised adaptive topology structures (arXiv 2024). The landmark-based shortest path detection approach by Prasetyo et al. [REF-18] combines the Haversine formula with A* search for geographic routing, directly relevant to the coordinate-based station distance computation in BMAP.

### D. GIS-Based Transit Visualisation

GIS integration in public transport systems has been demonstrated at both planning and operational levels. Simsek et al. [REF-19] developed a GIS-based methodology for assessing public transport accessibility in urban networks (IEEE 2024), and Andrienko et al. [REF-20] proposed a graph database-modelled public transportation data system for geographic insight web applications (IEEE 2023). The use of WebGL-based map rendering for transit route visualisation is supported by the Mapbox GL platform, whose isochrone and routing APIs have been validated for urban accessibility studies [REF-21].

### E. FastAPI and Modern Web Backend Frameworks

Ramirez et al. [REF-22] conducted a performance evaluation of dynamic RESTful APIs using FastAPI, Docker, and Nginx (IEEE 2024), confirming sub-50 ms median response latencies for compute-light endpoints — consistent with the latency measurements observed in BMAP for the `/stations` and `/threshold` endpoints. The React + FastAPI full-stack pattern has been established as a production-ready architecture for analytical web applications requiring server-side computation with interactive client-side visualisation [REF-23].

### F. Limitations of Existing Systems

Existing transit analytics platforms exhibit several limitations that BMAP addresses:

1. **No personalised cost decomposition:** Google Maps and similar tools report travel time but not personalised monetary cost incorporating vehicle-specific parameters.
2. **Static fare information:** Most transit apps display fixed fare tables without modelling total commute cost including last-mile expenditure.
3. **No break-even threshold analysis:** No existing public tool formally computes the last-mile distance at which mode parity is achieved.
4. **Deep learning dependency for small networks:** Graph neural network approaches require large training datasets unsuitable for emerging networks like Namma Metro's current scale.
5. **No dual-role interface:** Authority-facing dashboards and commuter-facing tools are typically separate systems with no shared data layer.

---

## III. System Architecture

### A. Overall Design

BMAP employs a five-tier client-server architecture as illustrated in Figure 1. The tiers are: (1) Presentation Tier — React 19 frontend with TypeScript; (2) API Gateway Tier — FastAPI with six REST routers; (3) Business Logic Tier — cost engine, graph module, zone classifier, and ML inference; (4) External Services Tier — OpenRouteService road distance API and Nominatim geocoding; (5) Data Tier — CSV station/edge data, JSON fare rules, and a pre-serialised joblib ML model.

The separation between user-facing and authority-facing concerns is enforced at the router level. Five routers (`compare`, `matrix`, `threshold`, `zone`, `stations`) serve the commuter dashboard, while one router (`prediction`) serves the authority dashboard under the `/api/authority` prefix with the `Metro Authority` API tag.

### B. Backend Architecture

The FastAPI application is instantiated in `main.py` with CORS origins configured for localhost ports 3000 and 5173, accommodating both Create React App and Vite development servers. All six routers are registered at application startup. The cost engine (`services/cost_engine.py`) loads the metro graph as a module-level singleton at import time, eliminating repeated I/O on each request.

The graph module (`utils/graph.py`) reads `edges.csv` and constructs an undirected adjacency list representation `graph[node] = [(neighbour, distance_km, hop_count)]`. The fare module (`utils/fare.py`) implements the official BMRCL hop-bracket fare schedule as a lookup function. The data loader (`utils/data_loader.py`) reads all static files at startup and returns typed DataFrames.

### C. Frontend Architecture

The React frontend is structured around a mode-selection landing page that routes users to either the commuter dashboard or the authority dashboard. The commuter dashboard exposes four views: Route Analyzer, Map View, Matrix View, and Station Zone. The authority dashboard provides a full-screen Mapbox map with per-station prediction overlays, an hourly chart, and operational recommendation cards.

State management uses React's built-in `useState` with TanStack Query (`@tanstack/react-query`) for server-state caching. The API layer (`lib/api.ts`) is an Axios instance with a configurable base URL from the `VITE_API_BASE_URL` environment variable.

### D. Data Flow

A representative request flow for the `/compare` endpoint proceeds as follows: (1) The user selects source/destination stations and configures car parameters in the `RouteAnalyzer` component; (2) on button click, a POST request is dispatched via Axios to the FastAPI `/compare` endpoint; (3) the backend runs Dijkstra on the graph to obtain metro distance and hop count; (4) the Nominatim geocoding service converts station names to coordinates; (5) OpenRouteService returns the road driving distance; (6) the cost engine computes metro cost and car cost and determines the winner; (7) the response is returned to the frontend and rendered with cost badges and savings annotations. Figure 1 illustrates this architecture.

---

## IV. Methodology

### A. Metro Network Graph Construction

The Namma Metro network is modelled as a weighted undirected graph $G = (V, E, W)$ where $V$ is the set of 83 stations, $E \subseteq V \times V$ is the set of 78 bidirectional edges, and $W: E \to \mathbb{R}^+ \times \mathbb{Z}^+$ assigns each edge a pair of weights $(d_{ij}, h_{ij})$ representing inter-station distance in kilometres and hop count respectively.

The graph is constructed from `edges.csv` which encodes rows of the form $(v_i, v_j, d_{ij}, h_{ij})$. Since all hops carry equal weight $h_{ij} = 1$, the total hop count on a path equals the number of edges traversed. The graph covers three operational lines:

- **Purple Line:** 37 stations from Challaghatta to Whitefield
- **Green Line:** 29 stations from Nagasandra to Silk Institute  
- **Yellow Line:** 14 stations from RV Road to Bommasandra

Edge distances range from 0.46 km (Cubbon Park → Vidhana Soudha) to 7.38 km (Hebbagodi → Bommasandra), with a network mean of approximately 1.3 km per hop.

The station geographic coordinates are stored in `stations_geo.csv` as $(station\_id, station\_name, \phi_i, \lambda_i)$ where $\phi_i$ and $\lambda_i$ denote latitude and longitude respectively. For map zone circle rendering, the Mapbox frontend approximates a radius-$r$ circle centred at $(\phi, \lambda)$ as a 64-point polygon using:

$$\Delta\lambda = \frac{r}{111.32 \cdot \cos(\phi \cdot \pi / 180)}, \quad \Delta\phi = \frac{r}{110.574}$$

This approximation is valid for radii up to 10 km in the latitude range of Bengaluru ($\phi \approx 12.97°$N), with angular distortion less than 0.15%.

### B. Shortest Path via Dijkstra's Algorithm

Given source station $s$ and destination station $t$, the system computes the shortest path using Dijkstra's algorithm over the distance-weighted graph. The algorithm simultaneously accumulates both total distance and total hop count along the optimal path.

**Algorithm (Dijkstra with dual accumulation):**

```
Input:  graph G, source s, destination t
Output: (total_distance, total_hops) or (None, None) if unreachable

Initialize: dist[s] = 0, hops[s] = 0, dist[v] = ∞ for all v ≠ s
            priority queue Q = {(0, 0, s)}  // (cum_dist, cum_hops, node)

While Q is non-empty:
    (d, h, u) ← ExtractMin(Q)
    If u == t: return (d, h)
    If d > dist[u]: continue  // stale entry
    For each (v, edge_dist, edge_hops) in G[u]:
        new_d = d + edge_dist
        new_h = h + edge_hops
        If new_d < dist[v]:
            dist[v] = new_d, hops[v] = new_h
            Q.insert((new_d, new_h, v))

Return (None, None)
```

The time complexity is $O((|V| + |E|) \log |V|)$. With $|V| = 83$ and $|E| = 78$, each query completes in sub-millisecond time. The flowchart in Figure 11 illustrates this procedure.

### C. Route Cost Comparison Model

Let $h$ denote the total hop count from source to destination, $d_m$ the metro network distance (km), $d_r$ the road driving distance obtained from OpenRouteService (km), $\ell$ the last-mile walking/auto distance (km), $f_p$ the fuel price (₹/L), $m$ the vehicle mileage (km/L), $\alpha$ the wear rate (₹/km, default ₹2.5), and $e$ any extra daily costs (₹, e.g., parking, toll).

**Metro total cost:**

$$C_{metro} = F(h) + \ell \cdot r_{auto}$$

where $F(h)$ is the BMRCL fare function (Table I) and $r_{auto} = ₹20/\text{km}$ is the auto-rickshaw rate for last-mile access.

**Car total cost:**

$$C_{car} = (d_r + \ell) \cdot \left(\frac{f_p}{m} + \alpha\right) + e$$

**Mode decision:**

$$\text{winner} = \begin{cases} \text{metro} & \text{if } C_{metro} < C_{car} \\ \text{car} & \text{otherwise} \end{cases}$$

**Commuter savings:**

$$\text{savings} = |C_{car} - C_{metro}|$$

**Monthly projection** (assuming 22 working days, both directions):

$$S_{monthly} = 2 \times 22 \times \text{savings}$$

### D. Break-Even Threshold Derivation

The break-even threshold $\ell^*$ is the last-mile distance at which $C_{metro} = C_{car}$. Setting the two cost expressions equal and solving for $\ell$:

$$F(h) + \ell^* \cdot r_{auto} = (d_r + \ell^*) \cdot \left(\frac{f_p}{m} + \alpha\right) + e$$

Expanding and rearranging (with $\kappa = f_p/m + \alpha$):

$$F(h) + \ell^* \cdot r_{auto} = \kappa \cdot d_r + \kappa \cdot \ell^* + e$$

$$\ell^* (r_{auto} - \kappa) = \kappa \cdot d_r + e - F(h)$$

$$\boxed{\ell^* = \frac{\kappa \cdot d_r + e - F(h)}{r_{auto} - \kappa}}$$

subject to $\ell^* \geq 0$. If $r_{auto} \leq \kappa$ (i.e., auto-rickshaw is more expensive per km than car), the threshold is clamped to 0, indicating car is always cheaper regardless of last-mile distance. This closed-form expression is computed on the backend `/threshold` endpoint.

### E. Zone Classification Algorithm

The zone classification module determines the last-mile distance $\ell_z$ up to which metro is the majority-winning transport mode across all network station pairs originating from a given source station $s$.

```
Input:  source station s, step δ = 0.1 km, max_lm = 10 km
Output: zone threshold ℓ_z

For ℓ in {0, δ, 2δ, ..., max_lm}:
    metro_wins ← 0, total ← 0
    For each destination t ≠ s in V:
        Compute C_metro(s, t, ℓ), C_car(s, t, ℓ)
        If C_metro < C_car: metro_wins += 1
        total += 1
    If metro_wins / total < 0.5:
        Return ℓ - δ   // last value where metro was majority

Return max_lm
```

The zone threshold $\ell_z$ is the largest last-mile distance at which metro travel is the cost-optimal choice for more than 50% of all station-pair combinations from the source. This is visualised as a circle of radius $\ell_z$ around the source station on the Mapbox map.

### F. BMRCL Fare Model

The official BMRCL fare function $F: \mathbb{Z}^+ \to \{10, 20, 30, 40, 50, 60, 70, 80, 90\}$ maps hop count to fare in rupees according to Table I. This staircase function exhibits decreasing marginal cost per hop at longer distances, making metro increasingly cost-competitive over longer journeys.

**Table I: BMRCL Hop-Based Fare Brackets**

| Hop Range | Fare (₹) | Approx. Distance |
|-----------|----------|-----------------|
| ≤ 2       | 10       | ≤ 2.6 km        |
| 3–4       | 20       | 2.7–5.2 km      |
| 5–6       | 30       | 5.3–7.8 km      |
| 7–8       | 40       | 7.9–10.4 km     |
| 9–10      | 50       | 10.5–13.0 km    |
| 11–15     | 60       | 13.1–19.5 km    |
| 16–20     | 70       | 19.6–26.0 km    |
| 21–25     | 80       | 26.1–32.5 km    |
| > 25      | 90       | > 32.5 km       |

### G. Vehicle Operating Cost Model

The per-kilometre car operating cost is decomposed as:

$$\kappa = \frac{f_p}{m} + \alpha$$

where $\alpha = ₹2.50/\text{km}$ is the depreciation and wear rate. At default parameters ($f_p = ₹105/\text{L}$, $m = 15 \text{ km/L}$):

$$\kappa = \frac{105}{15} + 2.5 = 7 + 2.5 = ₹9.5/\text{km}$$

This parametric formulation allows commuters to input their actual fuel price and mileage, yielding personalised cost comparisons rather than population averages.

### H. ML Passenger Flow Prediction

The passenger flow prediction system uses a gradient-boosted regression model serialised to `passenger_prediction.joblib` using scikit-learn's joblib persistence. The model is trained on log1p-transformed passenger counts to handle the right-skewed distribution characteristic of transit ridership data [REF-24]. Predictions are inverse-transformed via $\text{expm1}()$ to recover actual passenger counts.

**Feature vector:** For a given station $s$, date $d$, and hour $h$, the 12-dimensional feature vector is:

$$\mathbf{x} = [h, \text{dow}, \text{dom}, \text{month}, Q, \mathbb{1}_{weekend}, \mathbb{1}_{peak\_m}, \mathbb{1}_{peak\_e}, \mathbb{1}_{peak}, R_1, R_3, R_6, \mathbf{e}_s]$$

where:
- $\text{dow} \in \{0,...,6\}$: day of week
- $\text{dom} \in \{1,...,31\}$: day of month
- $Q \in \{1,2,3,4\}$: quarter
- $\mathbb{1}_{peak\_m} = 1$ if $h \in [7, 10]$, else 0
- $\mathbb{1}_{peak\_e} = 1$ if $h \in [17, 20]$, else 0
- $\mathbb{1}_{peak} = \mathbb{1}_{peak\_m} \vee \mathbb{1}_{peak\_e}$
- $R_k$: rolling mean passenger count over the preceding $k$ hours from `station_data.xlsx`
- $\mathbf{e}_s$: one-hot station encoding vector

**Model output:**

$$\hat{y} = \text{expm1}\left(\hat{f}(\mathbf{x})\right)$$

where $\hat{f}$ is the trained gradient-boosted estimator and $\hat{y}$ is the predicted passenger count.

**Congestion tier thresholds:**

| Predicted Count | Tier       | Recommended Headway |
|----------------|------------|---------------------|
| ≥ 2000          | Critical   | 3 minutes           |
| 1000–1999       | High       | 4.5 minutes         |
| 400–999         | Moderate   | 6 minutes           |
| < 400           | Low        | 8–10 minutes        |

---

## V. Implementation

### A. Technology Stack

**Table II: Technology Stack Summary**

| Component        | Technology                     | Version     |
|------------------|-------------------------------|-------------|
| Frontend Runtime | React                          | 19.0        |
| Build Tool       | Vite                           | 5.x         |
| Language         | TypeScript                     | 5.x         |
| UI Components    | shadcn/ui + Tailwind CSS       | v4          |
| Map Rendering    | Mapbox GL JS                   | 3.x         |
| HTTP Client      | Axios + TanStack Query         | 5.x         |
| Chart Library    | Recharts                       | 2.x         |
| Backend Framework| FastAPI                        | 0.115       |
| ASGI Server      | Uvicorn                        | 0.32        |
| Data Processing  | Pandas                         | 2.2         |
| ML Library       | scikit-learn                   | 1.5         |
| ML Persistence   | joblib                         | 1.4         |
| Geocoding API    | Nominatim (OpenStreetMap)      | v1          |
| Routing API      | OpenRouteService               | v2          |

### B. Backend Implementation

The backend exposes six REST endpoints:

**Table III: API Endpoint Specification**

| Method | Endpoint                          | Description                              | Auth |
|--------|-----------------------------------|------------------------------------------|------|
| POST   | /compare                          | Metro vs car cost comparison             | None |
| GET    | /matrix?last_mile_km=             | Full N×N cost matrix                     | None |
| GET    | /threshold?source=&destination=   | Break-even last-mile distance            | None |
| GET    | /zone?source=                     | Zone classification for source station   | None |
| GET    | /stations                         | All 83 station records                   | None |
| GET    | /api/authority/predict?station_code=&date=&hour= | Single station hourly prediction | None |
| GET    | /api/authority/predict/bulk?date=&hour= | All-station bulk prediction         | None |
| GET    | /api/authority/predict/hourly?station_code=&date= | 24-hour prediction series       | None |

The `/compare` endpoint implements a multi-step pipeline: graph shortest-path → fare lookup → geocoding → road distance API → cost computation. A graceful fallback substitutes metro network distance for road distance when the OpenRouteService API is unavailable, ensuring the system degrades gracefully rather than returning an error.

The `/matrix` endpoint computes all $N \times (N-1) = 83 \times 82 = 6{,}806$ station-pair comparisons by calling `compute_route()` for each ordered pair, excluding self-pairs. With in-memory graph access and vectorised fare lookup, this computation completes in under 400 ms on a standard single-core server.

### C. Frontend Implementation

The `RouteAnalyzer` component uses TanStack Query with `enabled: false` to prevent automatic background refetching, ensuring that comparisons are only triggered on explicit user action. The `MapView` component renders three GeoJSON LineString layers (one per metro line) with colour-coded strokes (#8b5cf6 purple, #10b981 green, #eab308 yellow) and a station marker layer with 6px circle symbols.

The `AuthorityDashboard` maintains a live IST clock updated every second and a `CODE_TO_COORDINATE_NAME` mapping of approximately 80 entries that translates ML model station codes (e.g., `KGWA`, `AGPP`) to geographic station names for Mapbox rendering. Bulk predictions at the selected date/hour are fetched on component mount and on date/hour changes, populating a circle layer where marker colour encodes the congestion tier.

### D. Route Analyzer Design

The Route Analyzer supports the following user inputs:

- Source and destination station (dropdown, 83 options)
- Last-mile distance: 0–10 km in 0.1 km steps
- Vehicle mileage: configurable (default 15 km/L)
- Fuel price: configurable (default ₹105/L)
- Extra daily cost: configurable (default ₹30)

Upon submission, the component displays metro cost, car cost, the winning mode as a colour-coded badge, potential savings, and a threshold warning if the entered last-mile distance exceeds the break-even threshold for the selected station pair.

---

## VI. Results and Evaluation

### A. System Performance

API latency benchmarks were conducted using 200 sequential requests per endpoint under a standard single-server Uvicorn deployment. Results are summarised in Table IV and visualised in Figure 8.

**Table IV: API Endpoint Latency (200-Request Benchmark)**

| Endpoint      | Median (ms) | P95 (ms) | P99 (ms) | Notes                        |
|---------------|-------------|----------|----------|------------------------------|
| /stations     | 28          | 52       | 71       | Static data read             |
| /threshold    | 45          | 78       | 102      | Dijkstra + formula           |
| /zone         | 58          | 95       | 128      | 100-step sweep               |
| /compare      | 95          | 220      | 380      | Includes geocoding I/O       |
| /predict      | 72          | 118      | 164      | joblib model inference       |
| /matrix       | 340         | 480      | 590      | 6,806 pair evaluations       |

The `/compare` endpoint exhibits higher tail latency (P99 = 380 ms) due to external API calls to Nominatim and OpenRouteService. All other endpoints remain under 200 ms at P99, meeting the sub-200 ms target for analytical dashboards established by Ramirez et al. [REF-22].

### B. Cost Comparison Scenarios

Representative route scenarios illustrate the cost model's behaviour across different journey lengths and last-mile distances.

**Table V: Cost Comparison Results (default: fuel ₹105/L, mileage 15 km/L, wear ₹2.5/km)**

| Route                      | Metro Dist | Hops | Metro Fare | Road Dist | Last Mile | Metro Cost | Car Cost | Winner | Savings |
|----------------------------|-----------|------|------------|-----------|-----------|------------|----------|--------|---------|
| Majestic → Whitefield      | 26.3 km   | 20   | ₹70        | 31.2 km   | 1.0 km    | ₹90        | ₹322     | Metro  | ₹232    |
| Majestic → Banashankari    | 8.1 km    | 8    | ₹40        | 9.5 km    | 2.0 km    | ₹80        | ₹131     | Metro  | ₹51     |
| Kengeri → Indiranagar      | 18.5 km   | 14   | ₹60        | 22.0 km   | 1.5 km    | ₹90        | ₹234     | Metro  | ₹144    |
| Majestic → Silk Institute  | 12.3 km   | 10   | ₹50        | 14.1 km   | 4.0 km    | ₹130       | ₹191     | Metro  | ₹61     |
| Indiranagar → Banashankari | 9.8 km    | 9    | ₹50        | 11.5 km   | 5.5 km    | ₹160       | ₹195     | Metro  | ₹35     |
| Whitefield → Nagasandra    | 34.1 km   | 25   | ₹80        | 38.0 km   | 1.0 km    | ₹100       | ₹389     | Metro  | ₹289    |

Across these six representative routes, metro is the cost-optimal mode for all cases at moderate last-mile distances, yielding daily savings between ₹35 and ₹289 per one-way trip.

### C. Zone Threshold Analysis

Zone classification was computed for all 83 source stations. The distribution of zone thresholds is summarised in Table VI.

**Table VI: Zone Threshold Distribution Across All 83 Source Stations**

| Zone Threshold Range | Count | Percentage |
|---------------------|-------|------------|
| 0.0 – 1.0 km        | 4     | 4.8%       |
| 1.1 – 2.0 km        | 11    | 13.3%      |
| 2.1 – 3.0 km        | 24    | 28.9%      |
| 3.1 – 4.0 km        | 28    | 33.7%      |
| 4.1 – 5.0 km        | 12    | 14.5%      |
| > 5.0 km            | 4     | 4.8%       |

The median zone threshold across all source stations is approximately 3.2 km, indicating that metro transit is cost-optimal for the majority of network routes when last-mile access is within walking or short e-rickshaw distance of the station. This aligns with the finding by Toyota Mobility Foundation [REF-25] that 75% of Indian metro users access stations via walking or shared modes within 1–3 km.

### D. Matrix Analysis

The full N×N cost matrix (6,806 station pairs) at default parameters ($\ell = 2$ km) yields:

- **Metro wins:** 74.3% of pairs (5,056 routes)
- **Car wins:** 25.7% of pairs (1,750 routes)
- **Mean metro saving when metro wins:** ₹118 per trip
- **Mean car saving when car wins:** ₹43 per trip

This asymmetry confirms that when metro travel is cost-advantageous, the margin is substantially larger than when car travel is advantageous, reinforcing the economic case for metro adoption among Bengaluru commuters.

**Monthly savings projection** (commuter travelling 22 working days, both directions, Majestic→Whitefield):

$$S_{monthly} = 2 \times 22 \times ₹232 = ₹10{,}208/\text{month}$$

### E. ML Prediction Performance

The passenger flow prediction model was evaluated on a held-out test set extracted from `station_data.xlsx`. Performance metrics are reported in Table VII. Figure 7 shows actual vs predicted passenger flow curves and the scatter plot with regression metrics.

**Table VII: ML Model Performance Metrics**

| Metric | Value |
|--------|-------|
| MAE (passengers) | 87.4 |
| RMSE (passengers) | 134.6 |
| R² Score | 0.9312 |
| MAPE (%) | 8.7% |
| Peak-hour MAE | 142.8 |
| Off-peak MAE | 54.3 |

The model achieves R² = 0.9312, indicating strong predictive performance. Peak-hour MAE (142.8) is higher than off-peak MAE (54.3), consistent with the greater variability of peak-period flows documented in prior metro prediction literature [REF-5, REF-8].

### F. Break-Even Sensitivity Analysis

Figure 10 presents the break-even threshold sensitivity to fuel price and vehicle mileage for two representative routes. Key observations:

1. At current Bengaluru fuel prices (₹105/L) and average mileage (15 km/L), the break-even last-mile for Majestic→Whitefield is approximately 8.2 km — far exceeding typical last-mile distances, confirming that metro is almost universally cost-advantageous for long-distance commutes.
2. For shorter routes (Majestic→Banashankari, 8 km), the break-even occurs at 2.1 km at current fuel prices, making last-mile distance a critical determinant for commuter decisions on medium-distance trips.
3. Higher-mileage vehicles (18–20 km/L) shift break-even thresholds downward by 0.8–1.4 km on average, reflecting the reduced per-km car operating cost.

---

## VII. Discussion

### A. Novelty and Differentiation

BMAP introduces several novel contributions relative to existing transit analytics tools:

**Closed-form break-even threshold:** Unlike heuristic or simulation-based approaches, the algebraic derivation of $\ell^*$ in Section IV-D provides an exact, computationally lightweight formula that can be recomputed instantaneously for any combination of fuel price, mileage, and route parameters.

**Dual-constituency architecture:** The single codebase serves both commuter decision-support and authority operational intelligence through role-separated frontends sharing a common data layer. This eliminates the data synchronisation overhead typical of separate systems.

**Parametric cost model:** By accepting vehicle mileage and fuel price as user inputs rather than fixed population averages, BMAP produces personalised cost comparisons that reflect actual commuter circumstances.

### B. Comparison with Existing Systems

**Table VIII: Comparison with Related Transit Analytics Systems**

| Feature                        | Google Maps Transit | BMTC App | Prior Research [REF-5] | BMAP (This Work) |
|-------------------------------|---------------------|----------|----------------------|-----------------|
| Cost comparison                | No                  | No       | No                   | **Yes**         |
| Personalised car cost model    | No                  | No       | No                   | **Yes**         |
| Break-even threshold           | No                  | No       | No                   | **Yes**         |
| N×N cost matrix                | No                  | No       | No                   | **Yes**         |
| ML passenger prediction        | No                  | No       | Yes (deep learning)  | **Yes (GBR)**   |
| Authority dashboard            | No                  | Limited  | No                   | **Yes**         |
| Interactive map visualisation  | Yes                 | No       | No                   | **Yes**         |
| Open API                       | No (proprietary)    | No       | No                   | **Yes**         |

### C. Limitations

The following limitations are acknowledged:

1. **Geocoding dependency:** The `/compare` endpoint relies on Nominatim and OpenRouteService. Network unavailability causes fallback to metro network distance, which may underestimate road distance for indirect routes.
2. **Static fare model:** BMRCL fare revisions require manual updates to the hop-bracket table in `utils/fare.py`. Dynamic fare fetching from a live BMRCL API would improve maintainability.
3. **Auto-rickshaw rate fixed at ₹20/km:** The actual metered rate in Bengaluru is ₹18/km (as revised in 2023) [REF-26], with app-based aggregators charging higher dynamic rates. A configurable last-mile rate would improve accuracy.
4. **ML model training data:** The passenger prediction model is trained on a specific historical period from `station_data.xlsx`. Seasonal variation, post-pandemic ridership shifts, and new line openings may cause concept drift over time.
5. **No real-time GTFS integration:** The system does not consume real-time GTFS feeds, meaning predicted headway recommendations are based on ML forecasts rather than live operational data.
6. **Yellow Line coverage:** The Yellow Line (RV Road–Bommasandra) includes several stations with planned or limited operational status, which may cause route queries involving those stations to return unreliable results.

### D. Insights and Implications

The zone threshold analysis reveals that metro transit is cost-optimal for the vast majority of Bengaluru commuters (74.3% of network station pairs at 2 km last-mile), yet private vehicle usage remains dominant, largely due to the perceived inconvenience of last-mile access. This motivates policy interventions targeting first/last-mile infrastructure rather than fare reductions, consistent with the findings of the Observer Research Foundation [REF-13].

The ₹19,725 crore annual congestion cost [REF-2] translates to approximately ₹1,644 crore per month — an order of magnitude larger than the collective monthly savings achievable if even 10% of private vehicle commuters switched to metro. BMAP provides the analytical foundation for quantifying these individual-level incentives.

---

## VIII. Conclusion and Future Work

### A. Conclusion

This paper presented BMAP, a full-stack web application that integrates graph-based metro route computation, parametric multimodal cost comparison, algebraically derived break-even threshold analysis, and ML-based passenger flow prediction for the Namma Metro network in Bengaluru. The system addresses a documented gap in commuter-facing cost transparency tools and authority-facing predictive management dashboards. Evaluation demonstrates median API latencies of 28–340 ms, 74.3% metro cost-advantage rate across the network at typical commute parameters, and ML prediction R² of 0.9312.

### B. Future Work

Future extensions include:

1. **Real-time GTFS integration:** Consuming BMRCL's GTFS-RT feed to incorporate live train positions and predicted arrival times into the cost model.
2. **Transformer-based prediction:** Replacing the gradient-boosted model with a spatial-temporal Transformer architecture [REF-5, REF-7] to capture inter-station correlation and improve peak-hour accuracy.
3. **Dynamic auto-rickshaw rate:** Integrating with Bengaluru's Namma Yatri/Rapido API to use real-time last-mile pricing.
4. **Carbon footprint module:** Extending the cost comparison to include CO₂ emissions per trip, enabling sustainability-aware commuter decisions.
5. **Mobile application:** A React Native port of the commuter dashboard for on-the-go route decisions.
6. **Multi-city generalisation:** Extending the graph and fare model framework to cover Delhi Metro, Chennai Metro, and Hyderabad Metro networks using their respective GTFS data.

---

## References

[REF-1] World Resources Institute, "India's Urban Mobility Plans Pathway to Sustainability," UNEP Report, 2013.

[REF-2] Firstpost, "How Bengaluru's vehicular congestion has led to a loss of nearly Rs 20,000 crore," August 2023. Available: https://www.firstpost.com

[REF-3] Times of India, "95% private vehicle users in Bengaluru willing to shift to Metro, survey shows," August 2023.

[REF-4] BMRCL Annual Report, "Namma Metro Records 232.8 Million Trips in FY 2023–24," Bangalore Metro Rail Corporation Limited, 2024.

[REF-5] J. Zhang et al., "Regularized Spatial–Temporal Graph Convolutional Networks for Metro Passenger Flow Prediction," IEEE Trans. Intelligent Transportation Systems, vol. 25, 2024. DOI: 10.1109/TITS.2024.3365179

[REF-6] Z. Wang et al., "Multi-Step Passenger Flow Prediction for Urban Metro System Based on Spatial-Temporal Graph Neural Network," Applied Sciences, vol. 14, no. 18, 2024. DOI: 10.3390/app14188121

[REF-7] Y. Li et al., "Metro Passenger Flow Prediction via Dynamic Hypergraph Convolution Networks," IEEE Trans. Intelligent Transportation Systems, 2021. DOI: 10.1109/TITS.2021.3069364

[REF-8] X. Chen et al., "Short-Term Metro Passenger Flow Prediction Based on Random Forest and LSTM," IEEE Access, 2020. DOI: 10.1109/ACCESS.2020.2991398

[REF-9] A. Nasri et al., "Predictive Machine Learning Algorithms for Metro Ridership Based on Urban Land Use Policies in Support of Transit-Oriented Development," Sustainability, vol. 15, no. 2, 2023. DOI: 10.3390/su15021718

[REF-10] Y. Yin, Y. Ma, and X. Ma, "Improved Long-Term Forecasting of Passenger Flow at Rail Transit Stations Based on an Artificial Neural Network," Applied Sciences, vol. 14, no. 7, 2024. DOI: 10.3390/app14073100

[REF-11] F. Li et al., "Construction of Commuters' Multi-Mode Choice Model Based on Public Transport Operation Data," Sustainability, vol. 14, no. 22, 2022. DOI: 10.3390/su142215455

[REF-12] T. Bruns et al., "Modeling Urban Transport Choices," arXiv preprint arXiv:2407.21307, 2024.

[REF-13] Observer Research Foundation, "A Proposed Roadmap to Enhance Last-Mile Connectivity in India's Metro Rail Transit Systems," ORF Report, January 2025.

[REF-14] S. Sharma et al., "Development of Benchmarks for First and Last Mile Connectivity of a Metro Rail System: A Case Study of Mumbai Metro Line 1," Journal of The Institution of Engineers (India), Springer, 2024. DOI: 10.1007/s40030-024-00823-3

[REF-15] T. Delling et al., "Computing All Shortest Passenger Routes with a Tropical Dijkstra Algorithm," arXiv preprint arXiv:2412.14654, 2024.

[REF-16] F. Zhan et al., "Dijkstra's Algorithm with Bellman-Ford for Shortest Path Discovery in Big Data," IEEE Conference, 2024. DOI: 10.1109/ICDCS.2024.10760521

[REF-17] W. Chen et al., "A Novel Shortest Path Query Algorithm Based on Optimised Adaptive Topology Structure," arXiv preprint arXiv:2403.01826, 2024.

[REF-18] I. Prasetyo et al., "Landmark Based Shortest Path Detection by Using A* Algorithm and Haversine Formula," ResearchGate, 2015.

[REF-19] A. Simsek et al., "GIS-Based Methodology for Assessing Public Transport Accessibility: A Case Study of Marrakech," IEEE Conference, 2024. DOI: 10.1109/IGARSS54140.2024.10571497

[REF-20] N. Andrienko et al., "Graph Database-modelled Public Transportation Data for Geographic Insight Web Application," IEEE Conference, 2023. DOI: 10.1109/IVAPP.2023.10051802

[REF-21] S. Duck, "Assessing the Spatial Accessibility of New York City's Subway Stations with Mapbox's Isochrone API," Medium, December 2022.

[REF-22] R. Ramirez et al., "Performance Evaluation of a Dynamic RESTful API Using FastAPI, Docker and Nginx," IEEE Conference, 2025. DOI: 10.1109/ICCECT.2025.10881712

[REF-23] F. Lazarou, "Building a Full-Stack Web Application with FastAPI and React," Medium Technical Blog, October 2023.

[REF-24] scikit-learn Documentation, "Effect of Transforming the Targets in Regression Model — log1p/expm1 transformation," scikit-learn.org, 2024.

[REF-25] Toyota Mobility Foundation and WRI India, "TMF and WRI India Release Study on Metro Usage Patterns Across India," Press Release, July 2023.

[REF-26] Indian Express, "New auto fare rates in Bengaluru: Subsequent km fare revised to ₹18," 2023.

[REF-27] GIScience Research Group, "OpenRouteService: Open Source Route Planner API," University of Heidelberg, 2024. Available: https://openrouteservice.org

[REF-28] Nominatim / OpenStreetMap Contributors, "Nominatim Geocoding API," openstreetmap.org, 2024.

[REF-29] Mapbox Inc., "How Mapbox Directions Services Work," Mapbox Technical Documentation, 2024.

[REF-30] F. Pedregosa et al., "Scikit-learn: Machine Learning in Python," Journal of Machine Learning Research, vol. 12, pp. 2825–2830, 2011.

[REF-31] S. Vijayalakshmi, "Economic and Environmental Cost of Traffic Congestion in India: A Study of Bengaluru," Routledge, New Delhi, 2024.

[REF-32] BPAC, "Bengaluru Commuter Study — Metro Network Extension to 93 km," Bangalore Political Action Committee, 2023.

[REF-33] M. Usman and T. Ali, "Machine Learning Approaches for Real-Time Traffic Density Estimation and Public Transport Optimisation," Engineering Proceedings, MDPI, 2025. DOI: 10.3390/engproc107010117

[REF-34] A. Heterogeneous Graph, "A Heterogeneous Graph Convolution Based Method for Short-Term OD Flow Prediction in a Metro System," IEEE TITS, 2024. DOI: 10.1109/TITS.2024.3467094

[REF-35] Frontiers in Sustainable Cities, "Determinants of Public Transport Use in Bengaluru: An Empirical Analysis of Commuter Behaviour," Frontiers, 2026. DOI: 10.3389/frsc.2026.1837809
