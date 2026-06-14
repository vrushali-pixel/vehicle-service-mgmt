import { useState, useEffect } from 'react';
import { paymentsAPI, vehiclesAPI, issuesAPI } from '../api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { DollarSign, Car, Wrench, Clock } from 'lucide-react';

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={24} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>{value}</div>
        <div style={{ fontSize: 13, color: '#64748b' }}>{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [yearlyData, setYearlyData] = useState([]);
  const [vehicleCount, setVehicleCount] = useState(0);
  const [openIssues, setOpenIssues] = useState(0);

  useEffect(() => {
    paymentsAPI.summary().then(r => setSummary(r.data)).catch(() => {});
    paymentsAPI.revenueDaily(30).then(r => setDailyData(r.data)).catch(() => {});
    paymentsAPI.revenueMonthly(new Date().getFullYear()).then(r => setMonthlyData(r.data)).catch(() => {});
    paymentsAPI.revenueYearly().then(r => setYearlyData(r.data)).catch(() => {});
    vehiclesAPI.list().then(r => setVehicleCount(r.data.count || r.data.length || 0)).catch(() => {});
    issuesAPI.list({ search: 'open' }).then(r => setOpenIssues(r.data.count || 0)).catch(() => {});
  }, []);

  return (
    <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: '1.5rem', color: '#1e293b' }}>Dashboard</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Today's Revenue" value={`₹${summary?.today_revenue?.toFixed(2) || '0.00'}`} icon={DollarSign} color="#10b981" />
        <StatCard label="Month Revenue" value={`₹${summary?.month_revenue?.toFixed(2) || '0.00'}`} icon={DollarSign} color="#3b82f6" />
        <StatCard label="Total Revenue" value={`₹${summary?.total_revenue?.toFixed(2) || '0.00'}`} icon={DollarSign} color="#8b5cf6" />
        <StatCard label="Pending Payments" value={summary?.pending_payments || 0} icon={Clock} color="#f59e0b" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: '1rem', color: '#1e293b' }}>Daily Revenue (Last 30 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: '1rem', color: '#1e293b' }}>Monthly Revenue ({new Date().getFullYear()})</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} tickFormatter={m => m?.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem' }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: '1rem', color: '#1e293b' }}>Yearly Revenue</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={yearlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="year" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
            <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
