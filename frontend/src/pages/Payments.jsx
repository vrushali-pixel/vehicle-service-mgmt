import { useState, useEffect } from 'react';
import { paymentsAPI, vehiclesAPI, issuesAPI } from '../api';
import { Plus, CreditCard, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({ vehicle: '', parts_cost: '', labor_cost: '', tax: '', notes: '' });
  const [showForm, setShowForm] = useState(false);
  const [processing, setProcessing] = useState(null);

  const load = async () => {
    const [pr, vr] = await Promise.all([paymentsAPI.list(), vehiclesAPI.list()]);
    setPayments(pr.data.results || pr.data);
    setVehicles(vr.data.results || vr.data);
  };
  useEffect(() => { load(); }, []);

  const totalAmount = () => {
    const parts = parseFloat(form.parts_cost) || 0;
    const labor = parseFloat(form.labor_cost) || 0;
    const tax = parseFloat(form.tax) || 0;
    return (parts + labor + tax).toFixed(2);
  };

  const create = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, amount: totalAmount() };
      await paymentsAPI.create(data);
      toast.success('Payment record created');
      setForm({ vehicle: '', parts_cost: '', labor_cost: '', tax: '', notes: '' });
      setShowForm(false); load();
    } catch { toast.error('Error creating payment'); }
  };

  const simulate = async (id, method) => {
    setProcessing(id);
    try {
      await paymentsAPI.simulate(id, { payment_method: method });
      toast.success('Payment simulated successfully!');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
    finally { setProcessing(null); }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>Payments</h1>
        <button onClick={() => setShowForm(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 500 }}>
          <Plus size={16} /> New Payment
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Create Payment</h3>
          <form onSubmit={create} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <select required value={form.vehicle} onChange={e => setForm({...form, vehicle: e.target.value})} style={{ ...inp, gridColumn: '1/-1' }}>
              <option value="">Select Vehicle *</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.vehicle_number} - {v.owner_name}</option>)}
            </select>
            <input type="number" step="0.01" placeholder="Parts cost (₹)" value={form.parts_cost} onChange={e => setForm({...form, parts_cost: e.target.value})} style={inp} />
            <input type="number" step="0.01" placeholder="Labor cost (₹)" value={form.labor_cost} onChange={e => setForm({...form, labor_cost: e.target.value})} style={inp} />
            <input type="number" step="0.01" placeholder="Tax (₹)" value={form.tax} onChange={e => setForm({...form, tax: e.target.value})} style={inp} />
            <div style={{ ...inp, background: '#f0fdf4', border: '1px solid #bbf7d0', fontWeight: 700, color: '#15803d', display: 'flex', alignItems: 'center' }}>
              Total: ₹{totalAmount()}
            </div>
            <textarea placeholder="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} style={{ ...inp, gridColumn: '1/-1', minHeight: 60 }} />
            <div style={{ gridColumn: '1/-1', display: 'flex', gap: 8 }}>
              <button type="submit" style={{ background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 500 }}>Create</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {payments.map(p => (
          <div key={p.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {p.status === 'paid' ? <CheckCircle size={16} color="#10b981" /> : <Clock size={16} color="#f59e0b" />}
                  <span style={{ fontWeight: 700, fontSize: 18, color: '#1e293b' }}>₹{parseFloat(p.amount).toFixed(2)}</span>
                  <span style={{ fontSize: 12, background: p.status === 'paid' ? '#dcfce7' : '#fef3c7', color: p.status === 'paid' ? '#15803d' : '#d97706', padding: '2px 8px', borderRadius: 6 }}>{p.status}</span>
                </div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                  Vehicle: {p.vehicle_detail?.vehicle_number || p.vehicle} · {p.vehicle_detail?.owner_name}
                  {p.paid_at && ` · Paid: ${new Date(p.paid_at).toLocaleDateString()}`}
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                  Parts: ₹{p.parts_cost} · Labor: ₹{p.labor_cost} · Tax: ₹{p.tax}
                  {p.payment_method && ` · Method: ${p.payment_method}`}
                </div>
              </div>
              {p.status !== 'paid' && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['cash', 'upi', 'card'].map(m => (
                    <button key={m} onClick={() => simulate(p.id, m)} disabled={processing === p.id}
                      style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 500, opacity: processing === p.id ? 0.6 : 1 }}>
                      Pay via {m.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const inp = { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, width: '100%', boxSizing: 'border-box' };
