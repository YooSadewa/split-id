import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import { SplitSessionProvider } from './context/SplitSessionContext';
import { AddExpensePage } from './pages/AddExpensePage';
import { CreateBillPage } from './pages/CreateBillPage';
import { GroupOverviewPage } from './pages/GroupOverviewPage';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ScanReceiptPage } from './pages/ScanReceiptPage';
import { SettlementPage } from './pages/SettlementPage';

export function App() {
  return (
    <SplitSessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/buat" element={<CreateBillPage />} />
          <Route path="/g/:token" element={<GroupOverviewPage />} />
          <Route path="/g/:token/tambah" element={<AddExpensePage />} />
          <Route path="/g/:token/scan" element={<ScanReceiptPage />} />
          <Route path="/g/:token/lunas" element={<SettlementPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </SplitSessionProvider>
  );
}

export default App;
