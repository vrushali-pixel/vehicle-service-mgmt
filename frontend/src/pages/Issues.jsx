import { useState, useEffect } from 'react';
import { issuesAPI, vehiclesAPI, componentsAPI } from '../api';
import { Plus, Trash2, ChevronDown, ChevronUp, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { vehicle: '', title: '', description: '', resolution_type: 'repair', labor_cost: '0' };

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [components, setComponents] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [addComp, setAddComp] = useState({});

  const load = async () => {
    const [ir, vr, cr] = await Promise.all([
      issuesAPI.list(), vehiclesAPI.list(), componentsAPI.list()
    ]);
    setIssues(ir.data.results || ir.data);
    setVehicles(vr.data.results || vr.data);
    setComponents(cr.data.results || cr.data);
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await issuesAPI.create(form);
      toast.success('Issue created');
      setForm(EMPTY); setShowForm(false); load();
    } catch { toast.error('Error creating issue'); }
  };

  const del = async (id) => { if (!confirm('Delete issue?')) return; await issuesAPI.delete(id); toast.success('Deleted'); load(); };

  const addComponent = async (issueId) => {
    const d = addComp[issueId];
    if (!d?.component) return;
    try {
      await issuesAPI.addComponent(issueId, { component: d.component, quantity: d.quantity || 1, unit_price: d.unit_price || 0 });
      toast.success('Component added');
      setAddComp(p => ({ ...p, [issueId]: {} }));
      load();
    } catch { toast.error('Error adding component'); }
  };

  const removeComp = async (issueId, compId) => {
    await issuesAPI.removeComponent(issueId, compId);
    toast.success('Removed'); load();
  };

  const getPrice = async (id) => {
    const r = await issuesAPI.calculatePrice(id);
    toast.success(`Total: ₹${r.data.total_cost.toFixed(2)} (Parts: ₹${r.data.parts_cost} + Labor: ₹${r.data.labor_cost})`);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>Issues</h1>
        <button onClick={() => setShowForm(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 500 }}>
          <Plus size={16} /> New Issue
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>New Issue</h3>
          <form onSubmit={save} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <select required value={form.vehicle} onChange={e => setForm({...form, vehicle: e.target.value})} style={inp}>
              <option value="">Select Vehicle *</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.vehicle_number} - {v.make} {v.model}</option>)}
            </select>
            <input required placeholder="Issue title *" value={form.title} onChange={e => setForm({...form, title: e.target.value})} style={inp} />
            <textarea required placeholder="Description *" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ ...inp, gridColumn: '1/-1', minHeight: 80 }} />
            <select value={form.resolution_type} onChange={e => setForm({...form, resolution_type: e.target.value})} style={inp}>
              <option value="new_part">New Part</option>
              <option value="repair">Repair Service</option>
              <option value="both">New Part + Repair</option>
            </select>
            <input type="number" step="0.01" placeholder="Labor cost (₹)" value={form.labor_cost} onChange={e => setForm({...form, labor_cost: e.target.value})} style={inp} />
            <div style={{ gridColumn: '1/-1', display: 'flex', gap: 8 }}>
              <button type="submit" style={{ background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 500 }}>Create</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {issues.map(issue => (
          <div key={issue.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setExpanded(expanded === issue.id ? null : issue.id)}>
              <div>
                <div style={{ fontWeight: 600 }}>{issue.title}</div>
                <div style={{ fontSize: 13, color: '#64748b' }}>Vehicle: {issue.vehicle_number} · Labor: ₹{issue.labor_cost} · Status: {issue.status}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: '#10b981', fontWeight: 600 }}>Total: ₹{issue.total_cost?.toFixed(2)}</span>
                {expanded === issue.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
            </div>
            {expanded === issue.id && (
              <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid #f1f5f9' }}>
                <p style={{ color: '#475569', fontSize: 14, marginBottom: '1rem', paddingTop: '0.75rem' }}>{issue.description}</p>
                <div style={{ marginBottom: '1rem' }}>
                  <strong style={{ fontSize: 13 }}>Components used:</strong>
                  {issue.issue_components.length === 0 ? <p style={{ color: '#94a3b8', fontSize: 13 }}>None added yet</p>
                    : issue.issue_components.map(ic => (
                      <div key={ic.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f8fafc', fontSize: 13 }}>
                        <span>{ic.component_detail?.name} × {ic.quantity}</span>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span style={{ color: '#10b981' }}>₹{ic.subtotal}</span>
                          <button onClick={() => removeComp(issue.id, ic.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={13} /></button>
                        </div>
                      </div>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <select value={addComp[issue.id]?.component || ''} onChange={e => setAddComp(p => ({...p, [issue.id]: {...p[issue.id], component: e.target.value}}))} style={{ ...inp, minWidth: 200 }}>
                    <option value="">Add component...</option>
                    {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input type="number" min="1" placeholder="Qty" value={addComp[issue.id]?.quantity || ''} onChange={e => setAddComp(p => ({...p, [issue.id]: {...p[issue.id], quantity: e.target.value}}))} style={{ ...inp, width: 70 }} />
                  <input type="number" step="0.01" placeholder="Unit price ₹" value={addComp[issue.id]?.unit_price || ''} onChange={e => setAddComp(p => ({...p, [issue.id]: {...p[issue.id], unit_price: e.target.value}}))} style={{ ...inp, width: 120 }} />
                  <button onClick={() => addComponent(issue.id)} style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: 13 }}>+ Add</button>
                  <button onClick={() => getPrice(issue.id)} style={{ background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: 13 }}>Calculate Price</button>
                  <button onClick={() => del(issue.id)} style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: 13 }}>Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const inp = { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' };
