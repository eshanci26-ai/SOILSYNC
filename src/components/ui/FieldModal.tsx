import { useEffect, useState, type FormEvent } from 'react';
import {
  PARAMETER_ORDER,
  SCIENTIFIC_METADATA,
} from '../../data/scientificMetadata';
import { SOIL_PRESETS } from '../../data/soilPresets';
import type { Field, FieldDraft } from '../../types/field';
import type { ParameterKey, SoilParameters } from '../../types/soil';
import { Button } from './Button';

interface FieldModalProps {
  open: boolean;
  editingField: Field | null;
  onSave: (draft: FieldDraft) => void;
  onClose: () => void;
}

const DEFAULT_DRAFT_PARAMS: SoilParameters = {
  ...SOIL_PRESETS[0].parameters,
};

export function FieldModal({
  open,
  editingField,
  onSave,
  onClose,
}: FieldModalProps) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [soilType, setSoilType] = useState('');
  const [areaLabel, setAreaLabel] = useState('');
  const [description, setDescription] = useState('');
  const [defaultParameters, setDefaultParameters] = useState<SoilParameters>(
    DEFAULT_DRAFT_PARAMS
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingField) {
      setName(editingField.name);
      setLocation(editingField.location);
      setSoilType(editingField.soilType);
      setAreaLabel(editingField.areaLabel);
      setDescription(editingField.description);
      setDefaultParameters({ ...editingField.defaultParameters });
    } else {
      setName('');
      setLocation('Dakshina Kannada, Karnataka');
      setSoilType('Laterite Loam');
      setAreaLabel('1.0 acre');
      setDescription('');
      setDefaultParameters({ ...DEFAULT_DRAFT_PARAMS });
    }
    setError(null);
  }, [open, editingField]);

  if (!open) return null;

  const handleParamChange = (key: ParameterKey, rawValue: string) => {
    const parsed = Number(rawValue);
    setDefaultParameters((prev) => ({
      ...prev,
      [key]: Number.isFinite(parsed) ? parsed : prev[key],
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Field name is required.');
      return;
    }
    onSave({
      name,
      location,
      soilType,
      areaLabel,
      description,
      defaultParameters,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="field-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-border-subtle bg-surface-elevated p-5 shadow-lg">
        <h2
          id="field-modal-title"
          className="text-base font-semibold text-text-primary"
        >
          {editingField ? 'Edit Virtual Field' : 'Create Virtual Field'}
        </h2>
        <p className="mt-1 text-xs text-text-secondary">
          Fields isolate simulated readings, baseline parameters, and alert history.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <p className="rounded-lg border border-[var(--status-critical-border)] bg-[var(--status-critical-bg)] px-3 py-2 text-xs text-[var(--status-critical)]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="field-name"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Field Name *
              </label>
              <input
                id="field-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sullia Rubber Terrace"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent"
                required
              />
            </div>

            <div>
              <label
                htmlFor="field-location"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Location / Taluk
              </label>
              <input
                id="field-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Bantwal, Dakshina Kannada"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent"
              />
            </div>

            <div>
              <label
                htmlFor="field-soil-type"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Soil Type
              </label>
              <input
                id="field-soil-type"
                type="text"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                placeholder="e.g., Gravelly Laterite"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent"
              />
            </div>

            <div>
              <label
                htmlFor="field-area"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Area (Optional)
              </label>
              <input
                id="field-area"
                type="text"
                value={areaLabel}
                onChange={(e) => setAreaLabel(e.target.value)}
                placeholder="e.g., 1.2 acres"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent"
              />
            </div>

            <div>
              <label
                htmlFor="field-preset-baseline"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Copy Baseline From Preset
              </label>
              <select
                id="field-preset-baseline"
                defaultValue=""
                onChange={(e) => {
                  const preset = SOIL_PRESETS.find((p) => p.id === e.target.value);
                  if (preset) {
                    setDefaultParameters({ ...preset.parameters });
                  }
                }}
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent"
              >
                <option value="" disabled>
                  Select preset baseline...
                </option>
                {SOIL_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="field-description"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Description / Notes
              </label>
              <textarea
                id="field-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Drainage, slope, or simulation notes..."
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent"
              />
            </div>
          </div>

          <div className="rounded-lg border border-border-subtle bg-surface-muted/40 p-3">
            <p className="mb-2 text-xs font-semibold text-text-primary">
              Default Simulated Baseline Parameters
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {PARAMETER_ORDER.map((key) => {
                const meta = SCIENTIFIC_METADATA[key];
                return (
                  <div key={key}>
                    <label
                      htmlFor={`baseline-${key}`}
                      className="mb-0.5 block text-[11px] text-text-secondary"
                    >
                      {meta.shortLabel} ({meta.unit})
                    </label>
                    <input
                      id={`baseline-${key}`}
                      type="number"
                      step={meta.step}
                      min={meta.min}
                      max={meta.max}
                      value={defaultParameters[key]}
                      onChange={(e) => handleParamChange(key, e.target.value)}
                      className="w-full rounded-md border border-border-subtle bg-surface px-2 py-1 text-xs text-text-primary tabular-nums focus-visible:outline-2 focus-visible:outline-accent"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingField ? 'Save Changes' : 'Create Field'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
