import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { loadRoutes, saveRoute, deleteRoute } from '../../lib/masters';
import type { RouteMaster } from '../../types/masters';

interface RouteMasterScreenProps {
  onClose: () => void;
}

export const RouteMasterScreen: React.FC<RouteMasterScreenProps> = ({ onClose }) => {
  const [routes, setRoutes] = useState<RouteMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadRoutes().then((list) => {
      setRoutes(list);
      setLoading(false);
    }).catch(() => {
      setRoutes([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = routes[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = routes[parseInt(idx)];
    if (target) {
      await deleteRoute(target.id);
      setRoutes((prev) => prev.filter((r) => r.id !== target.id));
    }
  };

  const handleSave = async (route: RouteMaster) => {
    const saved = await saveRoute(route);
    if (editingId) {
      setRoutes((prev) => prev.map((r) => (r.id === editingId ? saved : r)));
    } else {
      setRoutes((prev) => [...prev, saved]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="ROUTE MASTER" appLabel="Marg ERP 9+ — Masters > Distribution > Route Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="ROUTE MASTER"
        appLabel="Marg ERP 9+ — Masters > Distribution > Route Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={routes.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = routes.filter((r) =>
            r.routeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.areaName.toLowerCase().includes(searchTerm.toLowerCase())
          );
          
          const columns = [
            { key: 'routeCode', label: 'Route Code', width: 120 },
            { key: 'routeName', label: 'Route Name', width: 250 },
            { key: 'areaName', label: 'Area Name', width: 200 },
            { key: 'salesmanName', label: 'Salesman', width: 200 },
            { key: 'defaultDiscount', label: 'Disc %', width: 100 },
            { key: 'status', label: 'Status', width: 100 },
          ];

          const rows = filtered.map((route, i) => ({
            id: route.id,
            cells: {
              routeCode: route.routeCode,
              routeName: route.routeName,
              areaName: route.areaName,
              salesmanName: route.salesmanName,
              defaultDiscount: route.defaultDiscount + '%',
              status: route.status,
            },
            isFocused: i === selectedIndex,
          }));

          return (
            <MargTable
              columns={columns}
              rows={rows}
              emptyRowCount={15 - rows.length}
              headerBackground="green"
            />
          );
        }}
      />
    );
  }

  return <RouteForm route={routes.find((r) => r.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface RouteFormProps {
  route?: RouteMaster;
  onSave: (route: RouteMaster) => void;
  onCancel: () => void;
}

const formFields = ['route-code', 'route-name', 'route-area', 'route-salesman', 'route-discount', 'route-status'];

const RouteForm: React.FC<RouteFormProps> = ({ route, onSave, onCancel }) => {
  const [formData, setFormData] = useState<RouteMaster>(
    route || {
      id: '',
      routeCode: `RT-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      routeName: '',
      areaName: '',
      salesmanName: '',
      defaultDiscount: '0',
      status: 'Active',
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'route-master.save', label: 'Save Route', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'route-master.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof RouteMaster) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const sectionStyle = {
    padding: '8px 12px',
    border: '1px solid var(--marg-border)',
    background: '#f8f6f0',
    marginBottom: 8,
  };

  const sectionHeaderStyle = {
    background: 'var(--marg-green-dark)',
    color: 'var(--marg-active-text)',
    padding: '2px 8px',
    fontSize: 'var(--marg-font-size-sm)',
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: -8,
    marginLeft: -12,
    marginRight: -12,
  };

  return (
    <WorkAreaScreenFrame title="ROUTE MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Distribution" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Route Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Route Code" value={formData.routeCode} onChange={handleChange('routeCode')} mono id="route-code" onKeyDown={handleKeyDown} />
              <MargInput label="Route Name" value={formData.routeName} onChange={handleChange('routeName')} id="route-name" onKeyDown={handleKeyDown} />
              <MargInput label="Area Name" value={formData.areaName} onChange={handleChange('areaName')} id="route-area" onKeyDown={handleKeyDown} />
              <MargInput label="Salesman Name" value={formData.salesmanName} onChange={handleChange('salesmanName')} id="route-salesman" onKeyDown={handleKeyDown} />
              <MargInput label="Default Discount %" value={formData.defaultDiscount} onChange={handleChange('defaultDiscount')} mono id="route-discount" onKeyDown={handleKeyDown} />
              <MargInput label="Status" value={formData.status} onChange={handleChange('status')} id="route-status" onKeyDown={handleKeyDown} />
            </div>
          </div>

        </div>
      </div>

      <div
        style={{
          padding: '2px 8px',
          background: '#d4d0c8',
          fontSize: 'var(--marg-font-size-xs)',
          borderTop: '1px solid var(--marg-border-light)',
          display: 'flex',
          gap: 16,
          color: 'var(--marg-text-muted)',
        }}
      >
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>Esc</strong>-Cancel</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
