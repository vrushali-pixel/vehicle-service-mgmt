import { useState, useEffect } from 'react';
import { vehiclesAPI } from '../api';
import { Plus, Pencil, Trash2, Car } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { owner_name: '', owner_phone: '', owner_email: '', vehicle_number: '', make: '', model: '', year: new Date().getFullYear(), color: '', mileage: 0, status: 'pending', notes: '' };
const STATUS_COLORS = { pending: '#fef3c7,#d97706', in_progress: '#dbeafe,#1d4ed8', completed: '#dcfce7,#15803d', delivered: '#f3e8ff,#7c3aed' };

export default function Vehicles() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    const r = await vehiclesAPI.list({ search });
    setItems(r.data.results || r.data);
  };
  useEffect(() => { load(); }, [search]);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await vehiclesAPI.update(editing, form); toast.success('Vehicle updated'); }
      else { await vehiclesAPI.create(form); toast.success('Vehicle added'); }
      setForm(EMPTY); setEditing(null); setShowForm(false); load();
    } catch (err) { toast.error(err.response?.data ? JSON.stringify(err.response.data) : 'Error saving'); }
  };

  const del = async (id) => { if (!confirm('Delete?')) return; await vehiclesAPI.delete(id); toast.success('Deleted'); load(); };
  const edit = (item) => { setForm(item); setEditing(item.id); setShowForm(true); };

  return (
    <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>Vehicles</h1>
        <button onClick={() => { setForm(EMPTY); setEditing(null); setShowForm(true); }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 500 }}>
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by owner, vehicle number, make..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: 8, marginBottom: '1.5rem', fontSize: 14, boxSizing: 'border-box' }} />

      {showForm && (
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>{editing ? 'Edit' : 'New'} Vehicle</h3>
          <form onSubmit={save} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <input required placeholder="Owner name *" value={form.owner_name} onChange={e => setForm({...form, owner_name: e.target.value})} style={inp} />
            <input placeholder="Phone" value={form.owner_phone} onChange={e => setForm({...form, owner_phone: e.target.value})} style={inp} />
            <input placeholder="Email" type="email" value={form.owner_email} onChange={e => setForm({...form, owner_email: e.target.value})} style={inp} />
            <input required placeholder="Vehicle number * (e.g. MH12AB1234)" value={form.vehicle_number} onChange={e => setForm({...form, vehicle_number: e.target.value})} style={inp} />
            <input required placeholder="Make * (e.g. Maruti)" value={form.make} onChange={e => setForm({...form, make: e.target.value})} style={inp} />
            <input required placeholder="Model * (e.g. Swift)" value={form.model} onChange={e => setForm({...form, model: e.target.value})} style={inp} />
            <input required type="number" placeholder="Year *" value={form.year} onChange={e => setForm({...form, year: e.target.value})} style={inp} />
            <input placeholder="Color" value={form.color} onChange={e => setForm({...form, color: e.target.value})} style={inp} />
            <input type="number" placeholder="Mileage (km)" value={form.mileage} onChange={e => setForm({...form, mileage: e.target.value})} style={inp} />
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} style={inp}>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="delivered">Delivered</option>
            </select>
            <input placeholder="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} style={{ ...inp, gridColumn: '2/-1' }} />
            <div style={{ gridColumn: '1/-1', display: 'flex', gap: 8 }}>
              <button type="submit" style={{ background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 500 }}>Save</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1rem' }}>
        {items.length === 0
          ? <p style={{ color: '#94a3b8' }}>No vehicles found.</p>
          : items.map(v => {
              const [bg, fg] = (STATUS_COLORS[v.status] || '#f1f5f9,#475569').split(',');
              return (
                <div key={v.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{v.vehicle_number}</div>
                      <div style={{ color: '#475569', fontSize: 14 }}>{v.make} {v.model} ({v.year})</div>
                    </div>
                    <span style={{ background: bg, color: fg, borderRadius: 6, padding: '2px 10px', fontSize: 12, fontWeight: 500 }}>{v.status.replace('_', ' ')}</span>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 13, color: '#64748b' }}>
                    <div>{v.owner_name} {v.owner_phone && `· ${v.owner_phone}`}</div>
                    {v.color && <div>Color: {v.color} · {v.mileage.toLocaleString()} km</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <button onClick={() => edit(v)} style={{ flex: 1, background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, padding: '6px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4, fontSize: 13 }}><Pencil size={13} /> Edit</button>
                    <button onClick={() => del(v.id)} style={{ background: 'none', border: '1px solid #fee2e2', borderRadius: 6, padding: '6px 10px', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button>
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
}

const inp = { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, width: '100%', boxSizing: 'border-box' };
