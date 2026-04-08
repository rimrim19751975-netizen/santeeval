import { useState, useEffect } from 'react';
import { Language, User, TrainingRecord, CertificateConfig } from './types';
import { translations } from './i18n/translations';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

export default function App() {
  const [language, setLanguage] = useState<Language>('ar');
  const [user, setUser] = useState<User | null>(null);
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [logo, setLogo] = useState<string | null>(null);
  const [certificateConfig, setCertificateConfig] = useState<CertificateConfig>({
    signatoryName: 'Dr. Sidi Ould Zahaf',
    signatoryTitle: 'Directeur'
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [recordsRes, settingsRes, configRes] = await Promise.all([
        fetch('/api/records'),
        fetch('/api/settings'),
        fetch('/api/config/certificate')
      ]);

      if (recordsRes.ok) setRecords(await recordsRes.json());
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        setLogo(settings.logo);
      }
      if (configRes.ok) setCertificateConfig(await configRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('session_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    fetchData();
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('session_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('session_user');
  };

  const updateRecords = async (newRecords: TrainingRecord[]) => {
    try {
      if (newRecords.length === 0 && records.length > 0) {
        await fetch('/api/records', { method: 'DELETE' });
      } else if (newRecords.length > 0) {
        await fetch('/api/records/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newRecords)
        });
      }
      fetchData();
    } catch (error) {
      console.error('Error updating records:', error);
    }
  };

  const saveRecord = async (record: TrainingRecord) => {
    try {
      await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      fetchData();
    } catch (error) {
      console.error('Error saving record:', error);
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      await fetch(`/api/records/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (error) {
      console.error('Error deleting record:', error);
    }
  };

  const updateLogo = async (newLogo: string | null) => {
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logo: newLogo })
      });
      setLogo(newLogo);
    } catch (error) {
      console.error('Error updating logo:', error);
    }
  };

  const updateCertificateConfig = async (config: CertificateConfig) => {
    try {
      await fetch('/api/config/certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      setCertificateConfig(config);
    } catch (error) {
      console.error('Error updating certificate config:', error);
    }
  };

  const t = translations[language];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-emerald-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className={language === 'ar' ? 'font-sans' : 'font-sans'} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {!user ? (
        <Login 
          onLogin={handleLogin} 
          language={language} 
          setLanguage={setLanguage} 
          t={t} 
          logo={logo}
        />
      ) : (
        <Dashboard 
          user={user} 
          onLogout={handleLogout} 
          records={records} 
          setRecords={updateRecords}
          saveRecord={saveRecord}
          deleteRecord={deleteRecord}
          language={language} 
          setLanguage={setLanguage} 
          t={t} 
          logo={logo}
          setLogo={updateLogo}
          certificateConfig={certificateConfig}
          setCertificateConfig={updateCertificateConfig}
        />
      )}
    </div>
  );
}
