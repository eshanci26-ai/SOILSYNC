# SOILSYNC — Project Overview & Requirements

## 1. Executive Summary

**SOILSYNC — Smart Soil Health Monitoring System** is a Student Innovation Project (SIP) addressing the gap between slow, periodic laboratory soil testing and day-to-day field management decisions.

The initial deliverable is a **local-first, offline-capable web application** that serves as a **digital simulation and diagnostic platform** for a proposed portable multi-parameter soil monitoring device measuring:
1. **Soil Moisture** (`% VWC`)
2. **Soil pH** (`pH`)
3. **Electrical Conductivity (EC)** (`dS/m`)
4. **Nitrogen (N)** (`mg/kg`)
5. **Phosphorus (P)** (`mg/kg`)
6. **Potassium (K)** (`mg/kg`)

---

## 2. Regional & Agricultural Context: Dakshina Kannada, Karnataka

Dakshina Kannada lies in coastal/foothill Karnataka with high annual monsoon rainfall (often exceeding 3,000–4,000 mm/year) and predominantly **laterite and red-lateritic soils** supporting crops such as arecanut, coconut, paddy, cashew, black pepper, and rubber.

Key regional soil characteristics modeled in SOILSYNC's presets and educational explanations:
- **Soil Acidity**: Intense rainfall leaches basic cations ($\text{Ca}^{2+}$, $\text{Mg}^{2+}$, $\text{K}^{+}$), leaving acidic soils (commonly $\text{pH } 4.5\text{–}5.8$).
- **Phosphorus Fixation**: Acidic laterites rich in iron ($\text{Fe}$) and aluminum ($\text{Al}$) oxides strongly bind soluble phosphate, reducing plant availability even when total P is present.
- **Monsoon Nutrient Leaching**: High-permeability laterite profiles experience rapid downward movement of mobile nutrients—especially nitrate-nitrogen ($\text{NO}_3^-$) and exchangeable potassium ($\text{K}^+$)—during heavy rains.
- **Seasonal Moisture Extremes**: Waterlogging/saturation in low-lying terraces during peak monsoon versus rapid moisture deficit in well-drained slopes during dry summer months.

> **Important Scope Boundary**: SOILSYNC models these regional patterns for educational and demonstration purposes. It does **not** claim to replace region-specific Krishi Vigyan Kendra (KVK) or agricultural university laboratory soil health cards.

---

## 3. Provenance Separation (Strict Requirement)

To maintain academic and engineering integrity, every feature and UI screen must explicitly separate four layers:

| Layer | Label in UI / Docs | What It Covers |
| :--- | :--- | :--- |
| **Proposed Hardware** | `PROPOSED HARDWARE` | Future ESP32-based portable probe unit, capacitive moisture sensor, glass pH electrode, temperature-compensated EC probe, RS-485 NPK probe, OLED/BLE/Wi-Fi telemetry. |
| **Simulated Hardware** | `SIMULATED` | Interactive virtual sensor values, sampling cadence, simulated probe noise, and monsoon/drying drift scenarios inside the browser. |
| **Software Analysis** | `SOFTWARE ANALYSIS` | Deterministic rule-based parameter evaluations, cross-parameter interaction insights, general management guidance, and alert checks. |
| **Demonstration Data** | `DEMO DATA` | Pre-seeded Dakshina Kannada virtual fields, historical sample series, and illustrative threshold ranges. |

---

## 4. Integrated Application Modules (A–H)

All eight modules live within a single cohesive React application:

### Module A — Dashboard
- High-level soil health overview for the currently selected field.
- Six dedicated parameter cards (Moisture, pH, EC, Nitrogen, Phosphorus, Potassium) showing current/latest value, unit, status pill, and provenance badge.
- Quick field selector in header/dashboard.
- Active simulator connection status indicator (`Idle` / `Live Sampling` / `Paused` — always marked simulated).
- Recent saved readings list (latest 5 for active field).
- Active unacknowledged alerts summary with direct link to Alerts.
- Historical trend preview chart (Recharts mini multi-line or selectable parameter sparkline/trend).

### Module B — Virtual Sensor Simulator
- Interactive range sliders + precise numeric inputs for all 6 parameters.
- Five Dakshina Kannada preset soil profiles for one-click demonstrations:
  1. *Balanced Garden Loam (Demo Ideal)*
  2. *Acidic Laterite — Monsoon Leached (Bantwal Profile)*
  3. *Dry Pre-Monsoon Laterite Slope (Belthangady Profile)*
  4. *Lowland Saturated Paddy Terrace (Puttur Profile)*
  5. *High-EC / Over-Fertilized Plot (Salinity Stress Demo)*
- Simulation engine controls:
  - Toggle **Live Sampling** (`idle` / `sampling` / `paused`).
  - Toggle realistic **Sensor Noise** (bounded random jitter per tick).
  - Select **Environmental Scenario Drift** (`none`, `monsoon-leaching`, `dry-evaporation`).
- **Save Reading** button: commits current simulated values as a timestamped `SensorReading` for the active field, evaluates alert rules, and updates Dashboard/History.
- **Reset Simulation** button: restores the active preset or field's baseline parameters without erasing saved history.

### Module C — Soil Health Analysis
- Evaluates the current reading (live simulator or latest saved reading for the active field, selectable).
- Per-parameter breakdown card:
  - Measured value & unit
  - Illustrative status band (e.g., *Low*, *Moderate / Optimal Band*, *Elevated*, *Critical*)
  - What the parameter represents physically/chemically
  - Factors affecting field interpretation (moisture, temperature, soil texture, buffering)
  - Uncertainty and sensor limitation notes
- **Cross-Parameter Relationship Insights**:
  - *Acidity + Phosphorus Availability*: Explains Fe/Al phosphate fixation risk when $\text{pH} < 5.5$ in laterite soils.
  - *High Moisture + Nutrient Retention*: Flags leaching vulnerability for N and K when moisture exceeds field capacity.
  - *EC + Moisture Dilution/Concentration*: Explains why EC readings shift with soil water content and why high EC + low moisture intensifies osmotic stress.
  - *pH + EC / Base Saturation*: Notes how very low pH with very low EC often reflects strongly leached, base-poor lateritic profiles.
- Clear **Educational & Diagnostic Limitation Banner** stating that software analysis cannot substitute for laboratory soil testing.

### Module D — Recommendations
- Generates general, non-prescriptive soil-management guidance derived from the active analysis:
  - **Irrigation Guidance**: General watering/drainage considerations based on moisture band and recent trend.
  - **Acidity & Soil Conditioning Info**: General information on soil pH management principles and verifying lime requirements via lab buffer-pH testing.
  - **Nutrient Stewardship Info**: Timing, split application, organic matter retention, and avoiding monsoon runoff loss.
  - **Diagnostic Next Steps**: Recommending lab validation when readings indicate potential concern or high sensor uncertainty.
- Every recommendation card explicitly renders:
  - **Why this appeared** (exact parameter values and condition that triggered it)
  - **Priority / Category** (`Irrigation`, `Acidity`, `Nutrients`, `Salinity & EC`, `Verification`)
  - **Scope & Limitations** (explicitly noting no exact fertilizer dosage or crop-specific prescription is generated).

### Module E — Historical Data and Analytics
- Displays all saved `SensorReading` records for the selected field (or across fields for summary).
- Interactive Recharts visualizations:
  - Single- or multi-parameter **Time-Series Trend Chart** with toggles for Moisture, pH, EC, N, P, K (handling dual/normalized scales cleanly so `%`, `pH`, `dS/m`, and `mg/kg` are legible without distortion).
  - **Reading-to-Reading Comparison**: Pick any two saved timestamps and view side-by-side values and computed deltas ($\Delta$).
- **Date-Range Filtering**: Quick presets (`Last 7 days`, `Last 30 days`, `All time`) plus custom start/end date inputs.
- **Data Table**: Sortable/filterable table of saved readings with provenance tags and delete option (with confirmation).
- **CSV Export**: Client-side RFC-4180-safe CSV download of filtered readings for the active field (including units and provenance column).

### Module F — Alerts and Notifications
- **Configurable Alert Rules**: Users can enable/disable rules, adjust illustrative min/max thresholds, and set severity (`info`, `warning`, `critical`).
- Explicit UI badge on threshold editors: *"Illustrative Demo Threshold — not a universal agronomic standard."*
- **Alert Generation**: Triggered when a reading is saved (or during live simulation with per-rule cooldown protection to prevent duplicate alert flooding).
- **Alert History & Management**:
  - Filter by field, severity, and status (`Active` vs `Acknowledged`).
  - Each alert shows timestamp, parameter, observed value, threshold breached, plain-language explanation, and an **Acknowledge** / **Clear Acknowledged** action.
  - **Reset Default Rules** action to restore safe illustrative defaults.

### Module G — Field Management
- Create, edit, switch, and delete virtual fields.
- Each field stores: name, location/taluk note (e.g., Bantwal, Puttur, Belthangady), soil type description (e.g., Gravelly Laterite, Sandy Loam), area/notes, and creation/update timestamps.
- Strictly isolates `SensorReading[]` and `Alert[]` per `fieldId`.
- Deletion protection: deleting a field requires confirmation and cascades cleanly to its readings/alerts (preventing orphaned records; ensures at least a clean empty-field state or easy re-seed option).

### Module H — Device Information
- Explains the **proposed physical IoT device** versus the **implemented browser simulation**:
  - Hardware block diagram (SVG architecture diagram) showing Sensors $\rightarrow$ Signal Conditioning / ADC / RS-485 $\rightarrow$ ESP32-S3 Microcontroller $\rightarrow$ Local OLED + BLE/Wi-Fi Telemetry $\rightarrow$ SOILSYNC Web App.
  - Individual sensor cards detailing sensing principle, typical interface, calibration needs, and known field limitations (especially capacitive moisture in gravelly laterite and solid-state NPK probe inaccuracies).
  - Step-by-step **Data Collection & Future Hardware Integration Flow** (explaining how Web Bluetooth / Web Serial / local REST/MQTT gateway could feed the exact same `SoilParameters` TypeScript contract in a future hardware phase without rewriting the analysis, alert, or charting layers).

---

## 5. Scientific Accuracy & Assumptions Summary

| Parameter | Unit | Simulator Range | Illustrative Demo Bands (Non-Prescriptive) | Key Scientific Limitations & Assumptions |
| :--- | :--- | :--- | :--- | :--- |
| **Moisture** | `% VWC` | `0 – 100` | Very Dry `<15`, Low `15–25`, Moderate `25–45`, High `45–65`, Saturated `>65` | Volumetric Water Content depends heavily on soil texture, porosity, and compaction; capacitive probes require soil-specific calibration in stony/lateritic soils. |
| **Soil pH** | `pH` | `3.5 – 9.0` | Strongly Acidic `<5.0`, Acidic `5.0–5.8`, Slightly Acidic/Neutral `5.8–7.2`, Alkaline `>7.2` | Glass electrodes require regular 2-point buffer calibration (pH 4.0 & 7.0) and moist soil contact; pH alone does not measure lime requirement (which depends on soil buffering capacity). |
| **EC** | `dS/m` | `0.00 – 4.00` | Very Low `<0.20`, Normal `0.20–1.00`, Elevated `1.00–2.00`, High Salinity `>2.00` | Measures bulk ion concentration, not individual nutrient species; strongly influenced by soil moisture and temperature (standard reporting assumes 25°C compensation). |
| **Nitrogen (N)** | `mg/kg` | `0 – 300` | Low `<50`, Moderate `50–120`, Adequate/High `>120` | Portable NPK sensors exhibit significant cross-ion interference and moisture sensitivity; lab Kjeldahl/alkaline permanganate methods remain required for true N status. |
| **Phosphorus (P)** | `mg/kg` | `0 – 150` | Low `<15`, Moderate `15–40`, Adequate/High `>40` | Available P in acidic laterites is heavily governed by Fe/Al fixation; portable probes cannot replicate Bray-1 or Olsen extraction chemistry. |
| **Potassium (K)** | `mg/kg` | `0 – 350` | Low `<60`, Moderate `60–150`, Adequate/High `>150` | Exchangeable $\text{K}^+$ fluctuates rapidly with monsoon leaching; requires Ammonium Acetate extraction in a lab for reliable baseline calibration. |
