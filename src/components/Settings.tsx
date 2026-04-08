import React from 'react';
import { TrainingRecord, User as UserType, CertificateConfig } from '../types';
import { 
  Download, 
  Upload, 
  Trash2, 
  AlertTriangle, 
  Info,
  ShieldCheck,
  Database,
  FileSpreadsheet,
  Printer,
  Hospital
} from 'lucide-react';
import * as XLSX from 'xlsx';

import Modal from './ui/Modal';

interface SettingsProps {
  t: any;
  records: TrainingRecord[];
  setRecords: (records: TrainingRecord[]) => void;
  user: UserType;
  certificateConfig: CertificateConfig;
  setCertificateConfig: (config: CertificateConfig) => void;
  logo: string | null;
  setLogo: (logo: string | null) => void;
}

export default function Settings({ 
  t, 
  records, 
  setRecords, 
  user, 
  certificateConfig, 
  setCertificateConfig,
  logo,
  setLogo
}: SettingsProps) {
  const isAdmin = user.role === 'admin';
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = React.useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = React.useState(false);
  const [isErrorModalOpen, setIsErrorModalOpen] = React.useState(false);

  const handleBackup = () => {
    const data = JSON.stringify({
      version: '3.0-react',
      date: new Date().toISOString(),
      records: records
    }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const backup = JSON.parse(ev.target?.result as string);
        if (backup.records && Array.isArray(backup.records)) {
          setRecords(backup.records);
          setIsSuccessModalOpen(true);
        }
      } catch (err) {
        setIsErrorModalOpen(true);
      }
    };
    reader.readAsText(file);
  };

  const [isImporting, setIsImporting] = React.useState(false);

  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];

        if (data.length < 2) {
          setIsImporting(false);
          return;
        }

        const headers = (data[0] || []).map(h => String(h).trim().toLowerCase());
        const rows = data.slice(1);

        const findCol = (possibleNames: string[]) => {
          const lowerPossible = possibleNames.map(n => n.toLowerCase());
          // Try exact match first
          const exactIdx = headers.findIndex(h => lowerPossible.includes(h));
          if (exactIdx !== -1) return exactIdx;
          // Then try inclusion
          return headers.findIndex(h => lowerPossible.some(n => h.includes(n)));
        };

        // Define mappings for both Arabic and French
        const qLabelsAr = [
          'عرف الاتصال العام',
          'اذكر اثنتين من مقاربات الاتصال',
          'اذكر اثنتين من استراتيجيات الاتصال',
          'اذكر ثلاثة من تقنيات الاتصال البيني',
          'اذكر اثنتين من أنواع الوسائط الاتصالية',
          'اذكر ثلاثة من قدرات المنعش أو المسهل',
          'اذكر اثنتين من مراحل تغيير السلوك'
        ];
        const qLabelsFr = [
          'Définir la communication générale',
          'Citer deux approches de communication',
          'Citer deux stratégies de communication',
          'Citer trois techniques de communication interpersonnelle',
          'Citer deux types de médias de communication',
          "Citer trois capacités de l'animateur/facilitateur",
          'Citer deux étapes du changement comportemental'
        ];

        const colMap = {
          wilaya: findCol(['الولاية', 'wilaya', 'region', 'province', 'v_wilaya', 'wilaya_nom']),
          moughataa: findCol(['المقاطعة', 'moughataa', 'moughata', 'préfecture', 'prefecture', 'district', 'commune', 'v_moughataa', 'moughataa_nom']),
          fullName: findCol(['الاسم الكامل', 'nom complet', 'nom', 'full name', 'fullname', 'evaluateur', 'enquêteur', 'agent', 'nom de l\'enquêteur', 'nom de l\'evaluateur', 'v_nom_complet', 'nom_complet']),
          phone: findCol(['الهاتف', 'téléphone', 'phone', 'tel', 'mobile', 'contact', 'v_telephone', 'telephone']),
          educationLevel: findCol(['المستوى الدراسي', 'niveau d\'études', 'niveau d\'etude', 'education level', 'scolarité', 'niveau d\'instruction', 'v_niveau_etude', 'niveau_etudes']),
          certificate: findCol(['آخر شهادة', 'dernier diplôme', 'diplome', 'certificate', 'diplôme', 'attestation', 'v_dernier_diplome', 'diplome_obtenu']),
          field: findCol(['المجال', 'domaine', 'field', 'specialite', 'spécialité', 'filière', 'v_domaine', 'specialite_etude']),
          yearsOfService: findCol(['سنوات الخدمة', 'années de service', 'annees de service', 'years of service', 'anciennete', 'expérience', 'experience', 'durée de service', 'v_annees_service', 'anciennete_service']),
          lat: findCol(['lat', 'latitude', 'خط العرض', 'gps_lat', 'coord_y', '_gps_latitude', 'v_lat']),
          lng: findCol(['lng', 'longitude', 'خط الطول', 'gps_lng', 'coord_x', '_gps_longitude', 'v_lng']),
          q1: findCol(['q1', 'question 1', '1.', 'q.1', 'v_q1', '1:', qLabelsAr[0], qLabelsFr[0]]),
          q2_1: findCol(['q2_1', 'q2', 'question 2', 'question 2.1', '2.1', 'q.2.1', 'v_q2_1', '2:', '2.', qLabelsAr[1], qLabelsFr[1]]),
          q2_2: findCol(['q2_2', 'question 2.2', '2.2', 'q.2.2', 'v_q2_2']),
          q3_1: findCol(['q3_1', 'q3', 'question 3', 'question 3.1', '3.1', 'q.3.1', 'v_q3_1', '3:', '3.', qLabelsAr[2], qLabelsFr[2]]),
          q3_2: findCol(['q3_2', 'question 3.2', '3.2', 'q.3.2', 'v_q3_2']),
          q4_1: findCol(['q4_1', 'q4', 'question 4', 'question 4.1', '4.1', 'q.4.1', 'v_q4_1', '4:', '4.', qLabelsAr[3], qLabelsFr[3]]),
          q4_2: findCol(['q4_2', 'question 4.2', '4.2', 'q.4.2', 'v_q4_2']),
          q4_3: findCol(['q4_3', 'question 4.3', '4.3', 'q.4.3', 'v_q4_3']),
          q5_1: findCol(['q5_1', 'q5', 'question 5', 'question 5.1', '5.1', 'q.5.1', 'v_q5_1', '5:', '5.', qLabelsAr[4], qLabelsFr[4]]),
          q5_2: findCol(['q5_2', 'question 5.2', '5.2', 'q.5.2', 'v_q5_2']),
          q6_1: findCol(['q6_1', 'q6', 'question 6', 'question 6.1', '6.1', 'q.6.1', 'v_q6_1', '6:', '6.', qLabelsAr[5], qLabelsFr[5]]),
          q6_2: findCol(['q6_2', 'question 6.2', '6.2', 'q.6.2', 'v_q6_2']),
          q6_3: findCol(['q6_3', 'question 6.3', '6.3', 'q.6.3', 'v_q6_3']),
          q7_1: findCol(['q7_1', 'q7', 'question 7', 'question 7.1', '7.1', 'q.7.1', 'v_q7_1', '7:', '7.', qLabelsAr[6], qLabelsFr[6]]),
          q7_2: findCol(['q7_2', 'question 7.2', '7.2', 'q.7.2', 'v_q7_2']),
        };

        const safeNum = (val: any, fallback: number = 0) => {
          const n = Number(val);
          return isNaN(n) ? fallback : n;
        };

        const newRecords: TrainingRecord[] = rows.map((row, index) => {
          const getVal = (idx: number) => idx !== -1 ? String(row[idx] || '') : '';
          const getNum = (idx: number, fallback: number = 0) => idx !== -1 ? safeNum(row[idx], fallback) : fallback;

          return {
            id: `excel-${Date.now()}-${index}`,
            wilaya: getVal(colMap.wilaya),
            moughataa: getVal(colMap.moughataa),
            fullName: getVal(colMap.fullName),
            phone: getVal(colMap.phone),
            educationLevel: getVal(colMap.educationLevel),
            certificate: getVal(colMap.certificate),
            field: getVal(colMap.field),
            yearsOfService: getNum(colMap.yearsOfService),
            lat: getNum(colMap.lat, 18.0669),
            lng: getNum(colMap.lng, -15.9884),
            files: [],
            q1: getVal(colMap.q1),
            q2_1: getVal(colMap.q2_1),
            q2_2: getVal(colMap.q2_2),
            q3_1: getVal(colMap.q3_1),
            q3_2: getVal(colMap.q3_2),
            q4_1: getVal(colMap.q4_1),
            q4_2: getVal(colMap.q4_2),
            q4_3: getVal(colMap.q4_3),
            q5_1: getVal(colMap.q5_1),
            q5_2: getVal(colMap.q5_2),
            q6_1: getVal(colMap.q6_1),
            q6_2: getVal(colMap.q6_2),
            q6_3: getVal(colMap.q6_3),
            q7_1: getVal(colMap.q7_1),
            q7_2: getVal(colMap.q7_2),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: user.username,
          };
        });

        await setRecords([...records, ...newRecords]);
        setIsSuccessModalOpen(true);
      } catch (err) {
        console.error(err);
        setIsErrorModalOpen(true);
      } finally {
        setIsImporting(false);
        e.target.value = ''; // Reset input
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDeleteAll = () => {
    setIsConfirmDeleteOpen(true);
  };

  const confirmDeleteAll = () => {
    setRecords([]);
    setIsConfirmDeleteOpen(false);
    setIsSuccessModalOpen(true);
  };

  return (
    <div className="space-y-8">
      <Modal isOpen={isConfirmDeleteOpen} onClose={() => setIsConfirmDeleteOpen(false)} title={t.confirmDelete}>
        <div className="text-center py-6">
          <Trash2 className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 mb-8">{t.language === 'ar' ? 'لا يمكن التراجع عن هذا الإجراء.' : 'Cette action est irréversible.'}</p>
          <div className="flex gap-4">
            <button onClick={confirmDeleteAll} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-600 transition-all">{t.yesDelete}</button>
            <button onClick={() => setIsConfirmDeleteOpen(false)} className="flex-1 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-200 transition-all">{t.cancel}</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isSuccessModalOpen} onClose={() => setIsSuccessModalOpen(false)} title={t.success}>
        <div className="text-center py-6">
          <ShieldCheck className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <p className="text-gray-600 mb-8">{t.success}</p>
          <button onClick={() => setIsSuccessModalOpen(false)} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-all">OK</button>
        </div>
      </Modal>

      <Modal isOpen={isErrorModalOpen} onClose={() => setIsErrorModalOpen(false)} title={t.error}>
        <div className="text-center py-6">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 mb-8">{t.error}</p>
          <button onClick={() => setIsErrorModalOpen(false)} className="w-full bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-all">OK</button>
        </div>
      </Modal>
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          {t.settings}
        </h2>
      </div>

      <div className="bg-amber-50 p-6 rounded-3xl border-r-4 border-amber-500 flex items-start gap-4">
        <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
        <div>
          <h4 className="text-amber-900 font-bold mb-1">{t.language === 'ar' ? 'تحذير' : 'Avertissement'}</h4>
          <p className="text-sm text-amber-800 opacity-80">Certaines actions sont irréversibles. Veuillez sauvegarder vos données régulièrement.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <Database className="w-4 h-4" /> {t.language === 'ar' ? 'إدارة البيانات' : 'Gestion des Données'}
          </div>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={handleBackup}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all"
            >
              <Download className="w-4 h-4" /> {t.backup}
            </button>
            <label className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer">
              <Upload className="w-4 h-4" /> {t.restore}
              <input type="file" className="hidden" accept=".json" onChange={handleRestore} />
            </label>
            
            {isAdmin && (
              <>
                <label className={`bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer ${isImporting ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {isImporting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-4 h-4" />
                  )}
                  {isImporting ? (t.language === 'ar' ? 'جاري الاستيراد...' : 'Importation...') : 'Import Excel'}
                  <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleExcelImport} disabled={isImporting} />
                </label>
                <button 
                  onClick={handleDeleteAll}
                  className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" /> {t.deleteAll}
                </button>
              </>
            )}
          </div>
        </div>

        {isAdmin && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <Hospital className="w-4 h-4" /> {t.appLogo}
            </div>
            <div className="bg-white p-6 rounded-3xl border border-gray-100 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-emerald-800 rounded-2xl flex items-center justify-center text-white shadow-lg overflow-hidden shrink-0">
                  {logo ? (
                    <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Hospital className="w-10 h-10" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer">
                    <Upload className="w-3 h-3" /> {t.uploadLogo}
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => setLogo(ev.target?.result as string);
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                  </label>
                  {logo && (
                    <button 
                      onClick={() => setLogo(null)}
                      className="w-full bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                    >
                      <Trash2 className="w-3 h-3" /> {t.language === 'ar' ? 'حذف الشعار' : 'Supprimer le Logo'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <Printer className="w-4 h-4" /> {t.language === 'ar' ? 'إعدادات الشهادة' : 'Paramètres du Certificat'}
            </div>
            <div className="bg-white p-6 rounded-3xl border border-gray-100 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500">{t.signatoryName}</label>
                <input 
                  type="text" 
                  value={certificateConfig.signatoryName}
                  onChange={(e) => setCertificateConfig({ ...certificateConfig, signatoryName: e.target.value })}
                  className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 outline-none transition-all text-sm"
                  placeholder="Ex: Dr. Ahmed Salem"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500">{t.signatoryTitle}</label>
                <select 
                  value={certificateConfig.signatoryTitle}
                  onChange={(e) => setCertificateConfig({ ...certificateConfig, signatoryTitle: e.target.value })}
                  className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 outline-none transition-all text-sm"
                >
                  <option value={t.director}>{t.director}</option>
                  <option value={t.directress}>{t.directress}</option>
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <Info className="w-4 h-4" /> {t.language === 'ar' ? 'معلومات النظام' : 'Infos Système'}
          </div>
          <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 space-y-3 text-sm">
            <p className="flex justify-between">
              <span className="text-gray-400">Version:</span>
              <span className="font-bold text-gray-800">3.0 React Edition</span>
            </p>
            <p className="flex justify-between">
              <span className="text-gray-400">Institution:</span>
              <span className="font-bold text-gray-800">Ministère Santé - Mauritanie</span>
            </p>
            <p className="flex justify-between">
              <span className="text-gray-400">Storage:</span>
              <span className="font-bold text-gray-800">Firebase Firestore</span>
            </p>
            <p className="flex justify-between">
              <span className="text-gray-400">Langues:</span>
              <span className="font-bold text-gray-800">العربية | Français</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
