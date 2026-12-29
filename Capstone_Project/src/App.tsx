import { useState } from 'react';
import { Layout, type ViewKey } from '@/components/Layout';
import { ToastProvider } from '@/components/Toast';
import { Dashboard } from '@/views/Dashboard';
import { Patients } from '@/views/Patients';
import { Doctors } from '@/views/Doctors';
import { Appointments } from '@/views/Appointments';
import { Records } from '@/views/Records';

function App() {
  const [view, setView] = useState<ViewKey>('dashboard');

  return (
    <ToastProvider>
      <Layout view={view} onNavigate={setView}>
        {view === 'dashboard' && <Dashboard onNavigate={setView} />}
        {view === 'patients' && <Patients />}
        {view === 'doctors' && <Doctors />}
        {view === 'appointments' && <Appointments />}
        {view === 'records' && <Records />}
      </Layout>
    </ToastProvider>
  );
}

export default App;
