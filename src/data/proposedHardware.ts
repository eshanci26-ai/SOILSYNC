export interface HardwareComponentSpec {
  id: string;
  name: string;
  role: string;
  interfaceType: string;
  parametersMeasured: string;
  calibrationAndLimits: string;
}

export interface HardwareComparisonRow {
  aspect: string;
  proposedHardware: string;
  currentSimulation: string;
}

export const PROPOSED_MCU_SPEC = {
  name: 'ESP32-S3 Portable Controller (Proposed)',
  summary:
    'Low-power dual-core Wi-Fi + BLE 5.0 microcontroller with hardware UART/I2C/SPI/ADC interfaces, local 0.96" OLED readout for field screening, and rechargeable Li-ion battery pack.',
  telemetryOptions: [
    'BLE GATT characteristic for direct phone/laptop field pairing (Web Bluetooth)',
    'USB-C CDC Serial JSON stream for offline laptop diagnostics (Web Serial)',
    'Optional local Wi-Fi AP/HTTP endpoint when operating without internet',
  ],
};

export const PROPOSED_SENSORS: HardwareComponentSpec[] = [
  {
    id: 'hw-moisture',
    name: 'Capacitive Soil Moisture Probe',
    role: 'Volumetric Water Content (% VWC)',
    interfaceType: 'Analog Voltage -> 12-bit ADC (with averaging filter)',
    parametersMeasured: 'Soil Moisture (% VWC)',
    calibrationAndLimits:
      'Corrosion-resistant capacitive probe avoids electrolysis of resistive probes, but requires two-point dry/saturated calibration per soil texture (especially in gravelly Dakshina Kannada laterites).',
  },
  {
    id: 'hw-ph',
    name: 'Spear-Tip Glass Soil pH Electrode',
    role: 'Hydrogen Ion Activity (pH)',
    interfaceType: 'BNC -> High-Impedance Op-Amp Buffer -> ADC',
    parametersMeasured: 'Soil pH (0–14 scale)',
    calibrationAndLimits:
      'Requires regular 2-point calibration in pH 4.0 and 7.0 buffers, clean distilled-water rinsing, and moist soil contact. Does not measure soil buffering capacity or exact lime requirement.',
  },
  {
    id: 'hw-ec',
    name: 'Electrical Conductivity (EC) + DS18B20 Temp Probe',
    role: 'Bulk Soluble Ion Concentration (dS/m)',
    interfaceType: 'AC Excitation / Analog + 1-Wire Temperature Sensor',
    parametersMeasured: 'Electrical Conductivity (dS/m, compensated to 25 °C)',
    calibrationAndLimits:
      'Bulk EC depends strongly on soil moisture and temperature. Cannot separate nitrate/potassium from sodium/chloride; requires lab 1:2 or saturated-paste correlation.',
  },
  {
    id: 'hw-npk',
    name: 'RS-485 Soil NPK Sensor Module',
    role: 'Indicative N, P, K Screening (mg/kg)',
    interfaceType: 'RS-485 Modbus RTU (via MAX485 Transceiver -> UART)',
    parametersMeasured: 'Nitrogen (N), Phosphorus (P), Potassium (K) estimates',
    calibrationAndLimits:
      'Solid-state/ion-selective NPK probes have substantial cross-ion interference and moisture dependency. Readings are screening approximations only and must be calibrated against lab Kjeldahl, Bray-1/Olsen, and Ammonium Acetate extractions.',
  },
];

export const HARDWARE_VS_SIMULATION: HardwareComparisonRow[] = [
  {
    aspect: 'Sensor Acquisition',
    proposedHardware:
      'Physical probes sampled by ESP32-S3 ADC, 1-Wire, and RS-485 Modbus RTU.',
    currentSimulation:
      'Virtual Simulator sliders, 5 Dakshina Kannada presets, and optional 2s noise/drift ticks.',
  },
  {
    aspect: 'Connectivity',
    proposedHardware:
      'Web Bluetooth (BLE), USB-C Web Serial, or local Wi-Fi AP to browser.',
    currentSimulation:
      '100% browser-local execution; zero physical hardware or network required.',
  },
  {
    aspect: 'Analysis, Alerts & Storage',
    proposedHardware:
      'Uses the exact same TypeScript analysis, alert, charting, and LocalStorage pipeline.',
    currentSimulation:
      'Identical software analysis, illustrative thresholds, Recharts, and LocalStorage persistence.',
  },
  {
    aspect: 'Provenance Tagging',
    proposedHardware: "Tagged source: 'physical-device' once integrated.",
    currentSimulation:
      "Tagged source: 'virtual-simulator' or 'demo-seed' with explicit UI badges.",
  },
];

export const DATA_COLLECTION_FLOW = [
  {
    step: '1. Probe Excitation & Sampling',
    detail:
      'ESP32-S3 powers sensors sequentially (preventing ground loops), reads stabilized ADC/Modbus frames, and applies temperature compensation.',
  },
  {
    step: '2. On-Device Edge Formatting',
    detail:
      'Firmware packages a compact JSON payload with raw/calibrated parameters and device health status, displaying a quick summary on the local OLED.',
  },
  {
    step: '3. Local Transport (BLE / USB Serial)',
    detail:
      'Device streams packets offline to the SOILSYNC web app over Web Bluetooth or Web Serial—no cloud server required in the field.',
  },
  {
    step: '4. Shared SoilSync Domain Pipeline',
    detail:
      'Incoming readings map directly to the SoilParameters TypeScript interface (source: "physical-device"), reusing the existing analyzer, alert engine, history charts, and CSV exporter.',
  },
];
