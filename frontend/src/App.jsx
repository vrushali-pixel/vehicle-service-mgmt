import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Components from './pages/Components';
import Issues from './pages/Issues';
import Payments from './pages/Payments';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 60px)', background: '#f8fafc' }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/components" element={<Components />} />
          <Route path="/issues" element={<Issues />} />
          <Route path="/payments" element={<Payments />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
