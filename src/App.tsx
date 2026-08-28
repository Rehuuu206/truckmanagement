import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Trucks } from './pages/Trucks';
import { TruckDetail } from './pages/TruckDetail';
import { Drivers } from './pages/Drivers';
import { Trips } from './pages/Trips';
import { Expenses } from './pages/Expenses';
import { Reports } from './pages/Reports';
import { Settings, Company } from './pages/Settings';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trucks" element={<Trucks />} />
          <Route path="/trucks/:id" element={<TruckDetail />} />
          <Route path="/drivers" element={<Drivers />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/company" element={<Company />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
