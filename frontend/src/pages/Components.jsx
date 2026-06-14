import { useState, useEffect } from 'react';
import { componentsAPI } from '../api';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { name: '', component_type: 'part', description: '', purchase_price: '', repair_price: '', stock_quantity: '' };

export default function Components() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await componentsAPI.list({ search });
    setItems(r.data.results || r.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await componentsAPI.update(editing, form); toast.success('Component updated'); }
      else { await componentsAPI.create(form); toast.success('Component added'); }
      setForm(EMPTY); setEditing(null); setShowForm(false); load();
    } catch (err) { toast.error('Error saving component'); }
  };

  const del = async (id) => {
    if (!confirm('Delete this component?')) return;
    await componentsAPI.delete(id); toast.success('Deleted'); load();
  };

  const edit = (item) => { setForm(item); setEditing(item.id); setShowForm(true); };

  return (
    <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>Components & Parts</h1>
        <button onClick={() => { setForm(EMPTY); setEditing(null); setShowForm(true); }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 500 }}>
          <Plus size={16} /> Add Component
        </button>
      </div>

      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search components..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: 8, marginBottom: '1.5rem', fontSize: 14, boxSizing: 'border-box' }} />

      {showForm && (
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>{editing ? 'Edit' : 'New'} Component</h3>
          <form onSubmit={save} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input required placeholder="Component name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inp} />
            <select value={form.component_type} onChange={e => setForm({...form, component_type: e.target.value})} style={inp}>
              <option value="part">Spare Part</option>
              <option value="service">Service / Labor</option>
            </select>
            <input placeholder="Purchase price" type="number" step="0.01" value={form.purchase_price} onChange={e => setForm({...form, purchase_price: e.target.value})} style={inp} />
            <input placeholder="Repair/labor price" type="number" step="0.01" value={form.repair_price} onChange={e => setForm({...form, repair_price: e.target.value})} style={inp} />
            <input placeholder="Stock quantity" type="number" value={form.stock_quantity} onChange={e => setForm({...form, stock_quantity: e.target.value})} style={inp} />
            <input placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={inp} />
            <div style={{ gridColumn: '1/-1', display: 'flex', gap: 8 }}>
              <button type="submit" style={{ background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 500 }}>Save</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            {['Name', 'Type', 'Purchase ₹', 'Repair ₹', 'Stock', 'Actions'].map(h => (
              <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#475569' }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Loading...</td></tr>
            : items.length === 0 ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>No components found</td></tr>
            : items.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: 500 }}>{item.name}</td>
                <td style={{ padding: '12px 16px' }}><span style={{ background: item.component_type === 'part' ? '#dbeafe' : '#dcfce7', color: item.component_type === 'part' ? '#1d4ed8' : '#15803d', borderRadius: 6, padding: '2px 8px', fontSize: 12 }}>{item.component_type}</span></td>
                <td style={{ padding: '12px 16px' }}>₹{item.purchase_price}</td>
                <td style={{ padding: '12px 16px' }}>₹{item.repair_price}</td>
                <td style={{ padding: '12px 16px' }}>{item.stock_quantity}</td>
                <td style={{ padding: '12px 16px', display: 'flex', gap: 8 }}>
                  <button onClick={() => edit(item)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', color: '#3b82f6' }}><Pencil size={14} /></button>
                  <button onClick={() => del(item.id)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const inp = { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, width: '100%', boxSizing: 'border-box' };
