import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";

import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Analytics from "./pages/Analytics";
import Predict from "./pages/Predict";
import RiskMonitoring from "./pages/RiskMonitoring";
import ShapInsights from "./pages/ShapInsights";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import "./App.css";

function App() {

  return (

    <BrowserRouter>

      <div className="app-container">

        <Sidebar />

        <main className="main-content">

          <Routes>

            <Route path="/" element={<Dashboard />} />

            <Route
              path="/customers"
              element={<Customers />}
            />

            <Route
              path="/analytics"
              element={<Analytics />}
            />

            <Route
              path="/predict"
              element={<Predict />}
            />

            <Route
              path="/risk-monitoring"
              element={<RiskMonitoring />}
            />

            <Route
              path="/shap-insights"
              element={<ShapInsights />}
            />

            <Route
              path="/reports"
              element={<Reports />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

          </Routes>

        </main>

      </div>

    </BrowserRouter>

  );
}

export default App;