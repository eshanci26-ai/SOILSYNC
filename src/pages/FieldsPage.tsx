import {
  CheckCircle2,
  Edit3,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { FieldModal } from '../components/ui/FieldModal';
import { useSoilSync } from '../state/SoilSyncContext';
import type { Field, FieldDraft } from '../types/field';

export function FieldsPage() {
  const { state, dispatch } = useSoilSync();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [deletingField, setDeletingField] = useState<Field | null>(null);

  const openCreateModal = () => {
    setEditingField(null);
    setModalOpen(true);
  };

  const openEditModal = (field: Field) => {
    setEditingField(field);
    setModalOpen(true);
  };

  const handleSaveField = (draft: FieldDraft) => {
    if (editingField) {
      dispatch({ type: 'UPDATE_FIELD', fieldId: editingField.id, draft });
    } else {
      dispatch({ type: 'CREATE_FIELD', draft });
    }
    setModalOpen(false);
    setEditingField(null);
  };

  const handleConfirmDelete = () => {
    if (deletingField) {
      dispatch({ type: 'DELETE_FIELD', fieldId: deletingField.id });
      setDeletingField(null);
    }
  };

  return (
    <div className="space-y-5">
      <Banner variant="info" title="Virtual Field Workspace">
        Each field stores its own isolated simulated readings, baseline soil
        parameters, and alert history in your browser&apos;s LocalStorage.
      </Banner>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-text-secondary">
            {state.fields.length}{' '}
            {state.fields.length === 1 ? 'virtual field' : 'virtual fields'}{' '}
            configured
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => dispatch({ type: 'RESTORE_DEMO_FIELDS' })}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restore Demo Fields</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateModal}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Virtual Field</span>
          </Button>
        </div>
      </div>

      {state.fields.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No virtual fields configured"
          description="Create a new virtual field or restore the Dakshina Kannada demonstration plots to begin simulating soil readings."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => dispatch({ type: 'RESTORE_DEMO_FIELDS' })}
              >
                Load Dakshina Kannada Demo Fields
              </Button>
              <Button variant="primary" size="sm" onClick={openCreateModal}>
                Create Virtual Field
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {state.fields.map((field) => {
            const isActive = field.id === state.activeFieldId;
            const readingCount = state.readings.filter(
              (r) => r.fieldId === field.id
            ).length;
            const activeAlerts = state.alerts.filter(
              (a) => a.fieldId === field.id && !a.acknowledged
            ).length;

            return (
              <Card
                key={field.id}
                className={
                  isActive ? 'ring-2 ring-accent ring-offset-1 ring-offset-canvas' : ''
                }
                title={field.name}
                subtitle={field.location || 'Location not specified'}
                action={
                  <div className="flex items-center gap-1.5">
                    {field.isDemoSeed && (
                      <ProvenanceBadge provenance="demo-seed" />
                    )}
                    {isActive && <Badge variant="optimal">Active</Badge>}
                  </div>
                }
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
                    <span>
                      <strong className="font-medium text-text-primary">
                        Soil:
                      </strong>{' '}
                      {field.soilType || 'Unspecified'}
                    </span>
                    {field.areaLabel && (
                      <span>
                        <strong className="font-medium text-text-primary">
                          Area:
                        </strong>{' '}
                        {field.areaLabel}
                      </span>
                    )}
                  </div>

                  {field.description && (
                    <p className="text-xs leading-relaxed text-text-secondary">
                      {field.description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-surface-muted/60 p-2.5 text-xs">
                    <div>
                      <span className="text-text-muted">Saved Readings</span>
                      <p className="font-semibold text-text-primary tabular-nums">
                        {readingCount}
                      </p>
                    </div>
                    <div>
                      <span className="text-text-muted">Active Alerts</span>
                      <p className="font-semibold text-text-primary tabular-nums">
                        {activeAlerts}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-text-primary">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--icon-accent)]" aria-hidden="true" />
                        Selected Field
                      </span>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          dispatch({ type: 'SELECT_FIELD', fieldId: field.id })
                        }
                      >
                        Select Field
                      </Button>
                    )}

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${field.name}`}
                        onClick={() => openEditModal(field)}
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${field.name}`}
                        onClick={() => setDeletingField(field)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--status-critical)]" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <FieldModal
        open={modalOpen}
        editingField={editingField}
        onSave={handleSaveField}
        onClose={() => {
          setModalOpen(false);
          setEditingField(null);
        }}
      />

      <ConfirmDialog
        open={deletingField !== null}
        title="Delete Virtual Field?"
        description={
          deletingField
            ? `Deleting "${deletingField.name}" will permanently remove this field and all of its saved readings and alerts from LocalStorage.`
            : ''
        }
        confirmLabel="Delete Field"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingField(null)}
      />
    </div>
  );
}
