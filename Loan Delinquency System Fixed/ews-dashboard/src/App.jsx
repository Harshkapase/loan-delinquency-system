import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Predict from './pages/Predict';
import Analytics from './pages/Analytics';
import ShapInsights from './pages/ShapInsights';
import RiskMonitoring from './pages/RiskMonitoring';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/predict" element={<Predict />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/shap" element={<ShapInsights />} />
        <Route path="/monitoring" element={<RiskMonitoring />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  );
}
