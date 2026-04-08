import React from 'react';
import { TrainingRecord, User as UserType } from '../types';
import { format } from 'date-fns';
import { FileText, Edit, CheckCircle, Save, X } from 'lucide-react';
import { useState } from 'react';

interface RecordDetailsProps {
  t: any;
  record: TrainingRecord;
  user: UserType;
  onEdit: (record: TrainingRecord) => void;
  onSaveGrades?: (recordId: string, grades: any) => void;
}

export default function RecordDetails({ t, record, user, onEdit, onSaveGrades }: RecordDetailsProps) {
  const isAdmin = user.role === 'admin';
  const canEdit = isAdmin || record.createdBy === user.username;
  
  const [isGrading, setIsGrading] = useState(false);
  const [grades, setGrades] = useState(record.grades || {
    q1: 0, q2: 0, q3: 0, q4: 0, q5: 0, q6: 0, q7: 0,
    total: 0,
    gradedAt: '',
    gradedBy: ''
  });

  const handleGradeChange = (q: string, val: string) => {
    const num = Math.min(20, Math.max(0, parseFloat(val) || 0));
    const newGrades = { ...grades, [q]: num };
    
    // Calculate total (simple average or sum? usually /20 means each is /20 and total is /20)
    // Let's assume each question is out of 20, and the total is the average out of 20
    const total = (
      newGrades.q1 + newGrades.q2 + newGrades.q3 + 
      newGrades.q4 + newGrades.q5 + newGrades.q6 + newGrades.q7
    ) / 7;
    
    setGrades({ ...newGrades, total: parseFloat(total.toFixed(2)) });
  };

  const handleSaveGrades = () => {
    if (onSaveGrades) {
      onSaveGrades(record.id, {
        ...grades,
        gradedAt: new Date().toISOString(),
        gradedBy: user.name
      });
      setIsGrading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-emerald-900 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <span className="text-emerald-400">.</span> {record.fullName}
        </h3>
        {canEdit && (
          <button 
            onClick={() => onEdit(record)}
            className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md"
          >
            <Edit className="w-4 h-4" />
            {t.edit}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-emerald-800 bg-emerald-50 p-2 rounded-lg border-r-4 border-emerald-600">
            {t.language === 'ar' ? 'المعلومات الشخصية' : 'Informations Personnelles'}
          </h4>
          <div className="space-y-2 text-sm">
            <p className="flex justify-between border-b border-gray-50 py-1">
              <span className="text-gray-400">* {t.phone}:</span>
              <span className="font-bold text-gray-800">{record.phone || '-'}</span>
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-sm font-bold text-emerald-800 bg-emerald-50 p-2 rounded-lg border-r-4 border-emerald-600">
            {t.location}
          </h4>
          <div className="space-y-2 text-sm">
            <p className="flex justify-between border-b border-gray-50 py-1">
              <span className="text-gray-400">* {t.wilaya}:</span>
              <span className="font-bold text-gray-800">{record.wilaya}</span>
            </p>
            <p className="flex justify-between border-b border-gray-50 py-1">
              <span className="text-gray-400">* {t.moughataa}:</span>
              <span className="font-bold text-gray-800">{record.moughataa}</span>
            </p>
            <p className="flex justify-between border-b border-gray-50 py-1">
              <span className="text-gray-400">* Coords:</span>
              <span className="font-bold text-gray-800">
                {isNaN(record.lat) ? 0 : record.lat}, {isNaN(record.lng) ? 0 : record.lng}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-bold text-emerald-800 bg-emerald-50 p-2 rounded-lg border-r-4 border-emerald-600">
          {t.language === 'ar' ? 'المعلومات الأكاديمية' : 'Informations Académiques'}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <p className="flex justify-between border-b border-gray-50 py-1">
            <span className="text-gray-400">* {t.educationLevel}:</span>
            <span className="font-bold text-gray-800">{record.educationLevel}</span>
          </p>
          <p className="flex justify-between border-b border-gray-50 py-1">
            <span className="text-gray-400">* {t.certificate}:</span>
            <span className="font-bold text-gray-800">{record.certificate || '-'}</span>
          </p>
          <p className="flex justify-between border-b border-gray-50 py-1">
            <span className="text-gray-400">* {t.field}:</span>
            <span className="font-bold text-gray-800">{record.field || '-'}</span>
          </p>
          <p className="flex justify-between border-b border-gray-50 py-1">
            <span className="text-gray-400">* {t.yearsOfService}:</span>
            <span className="font-bold text-gray-800">{isNaN(record.yearsOfService) ? 0 : record.yearsOfService}</span>
          </p>
        </div>
      </div>

      {record.files?.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-emerald-800 bg-emerald-50 p-2 rounded-lg border-r-4 border-emerald-600">
            {t.language === 'ar' ? 'الملفات المرفقة' : 'Fichiers Joints'}
          </h4>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {record.files.map((f, i) => (
              <div key={i} className="aspect-square rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                {f.type.startsWith('image/') ? (
                  <img src={f.data} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                    <FileText className="w-6 h-6" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between bg-emerald-50 p-2 rounded-lg border-r-4 border-emerald-600">
          <h4 className="text-sm font-bold text-emerald-800">
            {t.questions}
          </h4>
          {isAdmin && !isGrading && (
            <button 
              onClick={() => setIsGrading(true)}
              className="text-[10px] bg-emerald-600 text-white px-2 py-1 rounded-md flex items-center gap-1 hover:bg-emerald-700 transition-all"
            >
              <CheckCircle className="w-3 h-3" />
              {t.language === 'ar' ? 'تقييم' : 'Noter'}
            </button>
          )}
        </div>
        
        {isGrading && (
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-bold text-amber-900">{t.language === 'ar' ? 'لوحة التقييم (من 20)' : 'Panneau de Notation (/20)'}</h5>
              <div className="flex gap-2">
                <button onClick={handleSaveGrades} className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"><Save className="w-4 h-4" /></button>
                <button onClick={() => setIsGrading(false)} className="p-1.5 bg-gray-400 text-white rounded-lg hover:bg-gray-500"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map(qNum => (
                <div key={qNum} className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 block text-center">Q{qNum}</label>
                  <input 
                    type="number" 
                    min="0" max="20" step="0.5"
                    value={(grades as any)[`q${qNum}`]}
                    onChange={(e) => handleGradeChange(`q${qNum}`, e.target.value)}
                    className="w-full p-1 text-center border rounded-md text-xs focus:border-emerald-500 outline-none"
                  />
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-amber-100 flex justify-between items-center">
              <span className="text-xs font-bold text-amber-900">{t.language === 'ar' ? 'المعدل النهائي:' : 'Moyenne Finale:'}</span>
              <span className="text-lg font-black text-emerald-700">{grades.total}/20</span>
            </div>
          </div>
        )}

        <div className="space-y-3 text-xs">
          {[0, 1, 2, 3, 4, 5, 6].map(idx => {
            const qNum = idx + 1;
            const grade = record.grades ? (record.grades as any)[`q${qNum}`] : null;
            
            const formatAnswer = () => {
              if (idx === 0) return record.q1 || '-';
              
              const parts = [];
              if (idx === 1) parts.push(record.q2_1, record.q2_2);
              if (idx === 2) parts.push(record.q3_1, record.q3_2);
              if (idx === 3) parts.push(record.q4_1, record.q4_2, record.q4_3);
              if (idx === 4) parts.push(record.q5_1, record.q5_2);
              if (idx === 5) parts.push(record.q6_1, record.q6_2, record.q6_3);
              if (idx === 6) parts.push(record.q7_1, record.q7_2);
              
              const filtered = parts.filter(p => p && p.trim() !== '');
              return filtered.length > 0 ? filtered.join(' | ') : '-';
            };

            return (
              <div key={idx} className="bg-gray-50 p-3 rounded-xl border border-gray-100 relative group">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-bold text-emerald-900">{idx + 1}: {t.qLabels[idx]}</p>
                  {grade !== null && (
                    <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-[10px]">
                      {grade}/20
                    </span>
                  )}
                </div>
                <p className="text-gray-600">
                  {formatAnswer()}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      <div className="pt-4 border-t border-gray-100">
        {record.grades ? (
          <div className="bg-emerald-50 p-4 rounded-2xl flex justify-between items-center">
            <div>
              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">
                {t.language === 'ar' ? 'النتيجة النهائية' : 'Résultat Définitif'}
              </p>
              <p className="text-xs text-gray-500">
                {t.language === 'ar' ? 'تم التقييم بواسطة:' : 'Evalué par:'} {record.grades.gradedBy}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-emerald-800">{record.grades.total}/20</p>
              <p className="text-[10px] text-gray-400">{format(new Date(record.grades.gradedAt), 'dd/MM/yyyy HH:mm')}</p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 p-4 rounded-2xl text-center">
            <p className="text-xs text-gray-400 italic">
              {t.language === 'ar' ? 'لم يتم تقييم هذا الوكيل بعد' : 'Cet agent n\'a pas encore été évalué'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
