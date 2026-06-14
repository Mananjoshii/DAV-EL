# TransitCost Analyzer

TransitCost Analyzer is a full-stack web application designed to help users intelligently compare the real-world costs and efficiency of public transit (specifically, the Bangalore Namma Metro) versus personal vehicle commutes. It calculates realistic, dynamic pricing that considers factors like last-mile auto rickshaw connectivity, official metro hop-count fare brackets, vehicle mileage, fuel costs, and wear-and-tear.

## Core Features

- **Direct Route Comparison**: Compare the exact cost of driving your car versus taking the metro between any two points in the city, factoring in last-mile distances dynamically.
- **Cost Matrix Generation**: Generate a full NxN matrix across all metro stations to visualize broad network affordability.
- **Threshold Analysis**: Mathematically compute the exact "threshold" (equilibrium distance) where driving a car becomes more expensive than taking the metro for any specific route.
- **Station Zones**: Identify the optimal radius around a station where metro transit remains the undisputed most cost-effective option for a majority of commuters.

## Tech Stack
- **Backend**: Python, FastAPI, Pandas
- **Frontend**: React, Next.js / Vite (supports modern JS frameworks via explicit CORS configurations)

---

## Backend Architecture & Module Relationships

The backend is built using a clean, modular structure. Below is a detailed breakdown of how the functions and files interact to power the application.

### 1. `main.py`
The primary entry point for the FastAPI server. It stitches the application together by configuring cross-origin resource sharing (CORS) for the frontend clients and mounting the various API routers (`compare`, `matrix`, `threshold`, `zone`, `stations`).

### 2. `routes/` (API Endpoints)
This directory acts as the controller layer, defining the API endpoints that the frontend interacts with:
- **`compare.py` (`/compare`)**: Handles single-route comparisons. It parses user requests (origin, destination, last-mile km, car configuration), retrieves road coordinates, calculates total road distance, interfaces with the graph router for metro details, and aggregates the final winner.
- **`matrix.py` (`/matrix`)**: Returns a bulk analysis of all stations mapped against each other.
- **`threshold.py` (`/threshold`)**: Returns the exact last-mile boundary where cars become more expensive than the metro.
- **`zone.py` (`/zone`)**: Computes broader viability zones around a single source station.

### 3. `services/` (Business Logic)
This directory holds the heavy lifting and core business rules of the application.
- **`cost_engine.py`**: The "brain" of the application. It imports the graph/fare utilities and orchestrates all bulk computations. It exposes functions like `compute_route()`, `generate_matrix()`, `compute_threshold()`, and `compute_station_zone()`. The engine natively scales both Metro last-mile costs (auto rickshaws) and Car distances symmetrically so the math remains consistently realistic.
- **`car_model.py`**: Contains `compute_car_cost()`, a function that takes distance, mileage, fuel price, wear-and-tear (depreciation per km), and base parking costs to output a highly accurate vehicle transit cost.
- **`distance_service.py` / `geocoding_service.py`**: External hooks to convert station names to Lat/Lng coordinates and calculate physical road distances.

### 4. `utils/` (Algorithmic Helpers)
- **`graph.py`**: Reads `edges.csv` to build a localized in-memory network graph of the metro system. Exposes `shortest_path_info()`, which implements Dijkstra's Algorithm to navigate between stations. Crucially, it tracks not only physical distance but also the **hop count** (number of stations travelled) to enable accurate fare calculation.
- **`fare.py`**: Contains `compute_fare()`, which implements the official BMRCL (Bangalore Namma Metro) fare brackets. It maps the total "hops" taken to the exact Rupee amount (e.g., 1-2 hops = ₹10, 3-4 hops = ₹20, up to ₹90).

### 5. `data/` (Static Datasets)
- **`stations.csv`**: Contains metadata like station names, lines, and latitude/longitude coordinates.
- **`edges.csv`**: Represents the physical layout of the tracks. It defines adjacent stations, the track distance between them, and a `hop_count` (always 1 for adjacent stations) to feed the graph router.

---

## The Pricing Algorithm: How it works

When a user requests a comparison (e.g., *Pattanagere* to *Nayandahalli* with a *2.0 km* last mile):

1. **Metro Calculation**: 
   - `graph.py` uses Dijkstra's algorithm to find the shortest path between the two stations, accumulating total hops. 
   - `fare.py` converts those hops into the actual BMRCL fare (e.g., 3 hops = ₹20).
   - An auto-rickshaw cost is generated based on the `last_mile` distance and added to the metro fare.
2. **Car Calculation**: 
   - The total physical road distance between the two stations is fetched. 
   - The user's `last_mile` distance is added to the car's distance (as the car must also drive this extra distance to the destination).
   - `car_model.py` processes the total distance against fuel efficiency and wear-and-tear models to determine the true cost of driving.
3. **Comparison**: The application evaluates both values and returns the winner, exact breakdown, and total distance to the frontend.

## How to Run the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Activate your virtual environment (assuming one is present):
   ```bash
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
5. The API will be available at `http://127.0.0.1:8000`. You can view the automatic interactive API documentation at `http://127.0.0.1:8000/docs`.
