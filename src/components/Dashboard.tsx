import { useState } from 'react';
import { User, TrainingRecord, Language, TabType, CertificateConfig } from '../types';
import { 
  LogOut, 
  PlusCircle, 
  Database, 
  ChartLine, 
  PieChart, 
  Settings as SettingsIcon,
  Hospital,
  User as UserIcon,
  ChevronLeft,
  ChevronRight,
  Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import RecordForm from './RecordForm';
import RecordList from './RecordList';
import Stats from './Stats';
import Certificates from './Certificates';
import Settings from './Settings';
import { useEffect } from 'react';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  records: TrainingRecord[];
  setRecords: (records: TrainingRecord[]) => void;
  saveRecord: (record: TrainingRecord) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: any;
  logo: string | null;
  setLogo: (logo: string | null) => void;
  certificateConfig: CertificateConfig;
  setCertificateConfig: (config: CertificateConfig) => void;
}

export default function Dashboard({ 
  user, 
  onLogout, 
  records, 
  setRecords, 
  saveRecord,
  deleteRecord,
  language, 
  setLanguage, 
  t,
  logo,
  setLogo,
  certificateConfig,
  setCertificateConfig
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('form');
  const [editingRecord, setEditingRecord] = useState<TrainingRecord | null>(null);

  const allTabs = [
    { id: 'form', label: t.newForm, icon: PlusCircle },
    { id: 'list', label: t.database, icon: Database },
    { id: 'reports', label: t.reports, icon: ChartLine },
    { id: 'stats', label: t.stats, icon: PieChart },
    { id: 'certificates', label: t.certificates, icon: Trophy },
    { id: 'settings', label: t.settings, icon: SettingsIcon },
  ];

  const tabs = user.role === 'admin' ? allTabs : allTabs.filter(t => t.id === 'form');

  const handleEdit = (record: TrainingRecord) => {
    setEditingRecord(record);
    setActiveTab('form');
  };

  const handleSave = async (record: TrainingRecord) => {
    await saveRecord(record);
    setEditingRecord(null);
    setActiveTab('list');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white shadow-md sticky top-0 z-50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-800 rounded-xl flex items-center justify-center text-white shadow-lg overflow-hidden">
            {logo ? (
              <img src={logo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <Hospital className="w-6 h-6" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold text-emerald-900 leading-tight">{t.appName}</h2>
            <p className="text-[10px] text-gray-500">{t.trainingUnit}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex bg-gray-100 p-1 rounded-xl gap-1">
            <button 
              onClick={() => setLanguage('ar')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${language === 'ar' ? 'bg-emerald-800 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
            >
              AR
            </button>
            <button 
              onClick={() => setLanguage('fr')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${language === 'fr' ? 'bg-emerald-800 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
            >
              FR
            </button>
          </div>

          <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
            <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-gray-800">{user.name}</p>
              <p className="text-[10px] text-gray-500">{user.role === 'admin' ? t.admin : t.user}</p>
            </div>
          </div>

          <button 
            onClick={onLogout}
            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-xl shadow-lg transition-all"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {/* Banner */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-sm border border-gray-100 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-800" />
          <h1 className="text-2xl font-bold text-emerald-900 mb-2">{t.ministry}</h1>
          <h2 className="text-lg font-semibold text-emerald-600 mb-4">{t.appName}</h2>
          <div className="w-24 h-1 bg-gray-100 mx-auto mb-4" />
          <p className="text-sm text-gray-600 font-medium max-w-2xl mx-auto leading-relaxed">
            Identification des besoins en formation dans le domaine de la communication pour les agents du programme
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as TabType);
                if (tab.id !== 'form') setEditingRecord(null);
              }}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2 ${
                activeTab === tab.id 
                  ? 'bg-emerald-800 border-emerald-800 text-white shadow-xl -translate-y-1' 
                  : 'bg-white border-transparent text-gray-500 hover:border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              <tab.icon className="w-6 h-6" />
              <span className="text-xs font-bold">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 min-h-[600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'form' && (
                <RecordForm 
                  t={t} 
                  user={user}
                  onSave={handleSave} 
                  editingRecord={editingRecord} 
                  onCancel={() => {
                    setEditingRecord(null);
                    setActiveTab('list');
                  }}
                />
              )}
              {activeTab === 'list' && (
                <RecordList 
                  t={t} 
                  records={records} 
                  user={user}
                  onEdit={handleEdit} 
                  onDelete={deleteRecord}
                  onDeleteAll={() => setRecords([])}
                  onUpdateRecord={saveRecord}
                />
              )}
              {activeTab === 'stats' && <Stats t={t} records={records} />}
              {activeTab === 'reports' && <Stats t={t} records={records} isReportMode />}
              {activeTab === 'certificates' && (
                <Certificates 
                  t={t} 
                  records={records} 
                  config={certificateConfig} 
                  logo={logo}
                />
              )}
              {activeTab === 'settings' && (
                <Settings 
                  t={t} 
                  records={records} 
                  setRecords={setRecords} 
                  user={user}
                  certificateConfig={certificateConfig}
                  setCertificateConfig={setCertificateConfig}
                  logo={logo}
                  setLogo={setLogo}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 p-6 text-center text-gray-400 text-xs">
        &copy; 2026 {t.appName} - {t.ministry}
      </footer>
    </div>
  );
}
