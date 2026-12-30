import { Cpu, Layers, Radio } from 'lucide-react';
import {
  DATA_COLLECTION_FLOW,
  HARDWARE_VS_SIMULATION,
  PROPOSED_MCU_SPEC,
  PROPOSED_SENSORS,
} from '../data/proposedHardware';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Card } from '../components/ui/Card';
import { InteractiveSurface } from '../components/ui/InteractiveSurface';

export function DeviceInfoPage() {
  return (
    <div className="space-y-5">
      <Banner
        variant="info"
        title="Proposed Hardware Architecture vs. Current Software Simulation"
      >
        This page documents the <strong>proposed portable IoT hardware</strong>{' '}
        planned for future physical prototyping. The current web application
        operates purely as a software simulation with no physical sensors
        connected.
      </Banner>

      {/* Theme-reactive inline SVG Hardware & Data-Flow Diagram */}
      <Card
        title="System Block Diagram (Proposed Physical Architecture)"
        subtitle="End-to-end signal path from field probes to the SOILSYNC offline web workspace"
        action={<ProvenanceBadge provenance="proposed-hardware" />}
      >
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 880 210"
            role="img"
            aria-label="Proposed SOILSYNC hardware block diagram from soil sensors to ESP32-S3 to SOILSYNC Web App"
            className="mx-auto h-auto min-w-[680px] max-w-full"
          >
            {/* Stage 1: Probes */}
            <rect
              x="12"
              y="18"
              width="210"
              height="174"
              rx="10"
              fill="var(--bg-surface-muted)"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
            />
            <text
              x="117"
              y="40"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="600"
            >
              1. Field Soil Probes
            </text>
            <text x="28" y="68" fill="var(--text-secondary)" fontSize="11">
              • Capacitive Moisture (ADC)
            </text>
            <text x="28" y="94" fill="var(--text-secondary)" fontSize="11">
              • Glass pH Probe (BNC/Op-Amp)
            </text>
            <text x="28" y="120" fill="var(--text-secondary)" fontSize="11">
              • EC + DS18B20 Temp (1-Wire)
            </text>
            <text x="28" y="146" fill="var(--text-secondary)" fontSize="11">
              • NPK Probe (RS-485 Modbus)
            </text>
            <text x="28" y="174" fill="var(--text-muted)" fontSize="10">
              [PROPOSED HARDWARE]
            </text>

            {/* Arrow 1 -> 2 */}
            <line
              x1="222"
              y1="105"
              x2="278"
              y2="105"
              stroke="var(--accent-primary)"
              strokeWidth="2"
            />
            <polygon
              points="278,100 288,105 278,110"
              fill="var(--accent-primary)"
            />

            {/* Stage 2: ESP32-S3 */}
            <rect
              x="290"
              y="28"
              width="240"
              height="154"
              rx="10"
              fill="var(--bg-surface-elevated)"
              stroke="var(--accent-primary)"
              strokeWidth="1.8"
            />
            <text
              x="410"
              y="52"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="600"
            >
              2. ESP32-S3 Controller
            </text>
            <text x="308" y="80" fill="var(--text-secondary)" fontSize="11">
              • Sequential power &amp; ADC filter
            </text>
            <text x="308" y="104" fill="var(--text-secondary)" fontSize="11">
              • 25 °C EC temp compensation
            </text>
            <text x="308" y="128" fill="var(--text-secondary)" fontSize="11">
              • 0.96&quot; OLED local field readout
            </text>
            <text x="308" y="152" fill="var(--text-secondary)" fontSize="11">
              • BLE 5.0 / USB Serial / Wi-Fi AP
            </text>

            {/* Arrow 2 -> 3 */}
            <line
              x1="530"
              y1="105"
              x2="586"
              y2="105"
              stroke="var(--accent-primary)"
              strokeWidth="2"
            />
            <polygon
              points="586,100 596,105 586,110"
              fill="var(--accent-primary)"
            />

            {/* Stage 3: SOILSYNC Web App */}
            <rect
              x="598"
              y="18"
              width="270"
              height="174"
              rx="10"
              fill="var(--accent-soft)"
              stroke="var(--accent-primary)"
              strokeWidth="1.5"
            />
            <text
              x="733"
              y="40"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="600"
            >
              3. SOILSYNC Web App (Offline)
            </text>
            <text x="614" y="68" fill="var(--text-primary)" fontSize="11">
              • Normalized SoilParameters JSON
            </text>
            <text x="614" y="94" fill="var(--text-primary)" fontSize="11">
              • Soil Analyzer &amp; Guidance Engine
            </text>
            <text x="614" y="120" fill="var(--text-primary)" fontSize="11">
              • Illustrative Alert Evaluation
            </text>
            <text x="614" y="146" fill="var(--text-primary)" fontSize="11">
              • LocalStorage History + CSV Export
            </text>
            <text x="614" y="174" fill="var(--accent-primary)" fontSize="10" fontWeight="600">
              [IMPLEMENTED SIMULATION READY]
            </text>
          </svg>
        </div>
      </Card>

      {/* Proposed Hardware vs Current Simulation */}
      <Card
        title="Proposed Hardware vs. Implemented Simulation"
        subtitle="Clear boundary between physical prototyping plans and this software release"
        action={<Layers className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle text-text-muted">
                <th className="py-2 pr-3 font-medium">Layer / Aspect</th>
                <th className="px-3 py-2 font-medium">
                  Proposed Physical Device
                </th>
                <th className="py-2 pl-3 font-medium">
                  Current Web Simulation
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {HARDWARE_VS_SIMULATION.map((row) => (
                <tr key={row.aspect}>
                  <td className="py-2.5 pr-3 font-semibold text-text-primary">
                    {row.aspect}
                  </td>
                  <td className="px-3 py-2.5 text-text-secondary">
                    {row.proposedHardware}
                  </td>
                  <td className="py-2.5 pl-3 text-text-secondary">
                    {row.currentSimulation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Sensor Subsystems */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PROPOSED_SENSORS.map((sensor) => (
          <Card
            key={sensor.id}
            title={sensor.name}
            subtitle={sensor.role}
            action={<ProvenanceBadge provenance="proposed-hardware" />}
          >
            <div className="space-y-2.5 text-xs">
              <p className="text-text-secondary">
                <strong className="text-text-primary">Interface:</strong>{' '}
                {sensor.interfaceType}
              </p>
              <p className="text-text-secondary">
                <strong className="text-text-primary">Parameters:</strong>{' '}
                {sensor.parametersMeasured}
              </p>
              <div className="rounded-lg border border-border-subtle bg-surface-muted/40 p-2.5 leading-relaxed text-text-secondary">
                <strong className="text-text-primary">
                  Calibration &amp; Field Limitations:
                </strong>{' '}
                {sensor.calibrationAndLimits}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Microcontroller & Future Integration Flow */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          className="lg:col-span-5"
          title={PROPOSED_MCU_SPEC.name}
          subtitle="Edge processing and offline-first telemetry"
          action={<Cpu className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />}
        >
          <p className="text-xs leading-relaxed text-text-secondary">
            {PROPOSED_MCU_SPEC.summary}
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-text-secondary">
            {PROPOSED_MCU_SPEC.telemetryOptions.map((opt) => (
              <li key={opt}>{opt}</li>
            ))}
          </ul>
        </Card>

        <Card
          className="lg:col-span-7"
          title="Future Hardware Integration Flow"
          subtitle="How a physical ESP32 unit plugs into the existing SOILSYNC data model"
          action={<Radio className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {DATA_COLLECTION_FLOW.map((item) => (
              <InteractiveSurface
                key={item.step}
                className="rounded-lg border border-border-subtle bg-surface-muted/35 p-3 text-xs"
              >
                <Badge variant="info" className="relative z-[2] mb-1.5">
                  {item.step}
                </Badge>
                <p className="relative z-[2] leading-relaxed text-text-secondary">
                  {item.detail}
                </p>
              </InteractiveSurface>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
