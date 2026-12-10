# ResQSwarm

An autonomous multi-agent emergency response and disaster relief supply-chain logistics dashboard for the coastal Andhra Pradesh / Telangana corridor. It monitors live weather hazards, tracks mixed-type relief fleets, manages warehouse inventory, computes risk-weighted safe routes, and autonomously dispatches and re-routes relief orders with transparent reasoning.

## Agents

- **Weather Monitoring Agent**: Polls Open-Meteo (with automatic simulated fallback) and classifies zone hazard levels (`LOW` / `MEDIUM` / `HIGH` / `SEVERE`).
- **Fleet Tracking Agent**: Simulates live GPS movement, fuel consumption, capacity tracking, and breakdowns across trucks, vans, drones, and boats.
- **Inventory Agent**: Tracks multi-warehouse stock (`water`, `food`, `medical`, `blankets`, `fuel`, `tents`), reserves supplies, and raises low-stock alerts.
- **Route Planning Agent**: Runs risk-weighted Dijkstra over the coastal road network to find primary and alternate routes while excluding blocked roads.
- **Demand / Request Agent**: Scores and prioritizes incoming relief requests by urgency, affected population, and wait time.
- **Coordinator (Orchestrator) Agent**: Splits sourcing across warehouses, dispatches vehicles, handles mid-delivery rerouting and breakdowns, supports Manual Override, and logs plain-language reasoning.

## How to Run

1. Open a terminal in this folder and start a local static server:
   ```powershell
   python -m http.server 8000
   ```
2. Open **`http://localhost:8000`** in your browser (or open `index.html` directly).
3. Click **▶ Run Demo** in the top bar to watch the full 7-step autonomous disaster response scenario.
