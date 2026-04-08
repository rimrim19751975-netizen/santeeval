import React, { useState } from 'react';
import { TrainingRecord, User as UserType } from '../types';
import { 
  Search, 
  Eye, 
  Edit, 
  Trash2, 
  FileSpreadsheet, 
  FileText, 
  Printer,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Database,
  MessageCircle,
  Bell,
  Users,
  Trophy,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import Modal from './ui/Modal';
import RecordDetails from './RecordDetails';
import { getArabicFont } from '../lib/arabicFont';
// @ts-ignore
import reshaper from 'arabic-reshaper';

import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toPng } from 'html-to-image';

interface RecordListProps {
  t: any;
  records: TrainingRecord[];
  user: UserType;
  onEdit: (record: TrainingRecord) => void;
  onDelete: (id: string) => void;
  onDeleteAll: () => void;
  onUpdateRecord?: (record: TrainingRecord) => void;
}

export default function RecordList({ t, records, user, onEdit, onDelete, onDeleteAll, onUpdateRecord }: RecordListProps) {
  const isAdmin = user.role === 'admin';
  const [search, setSearch] = useState('');
  const [wilayaFilter, setWilayaFilter] = useState('');
  const [moughataaFilter, setMoughataaFilter] = useState('');
  const [eduFilter, setEduFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<TrainingRecord | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<string | null>(null);
  const [isWhatsAppBulkModalOpen, setIsWhatsAppBulkModalOpen] = useState(false);
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
  const [whatsappTarget, setWhatsappTarget] = useState('');

  const formatQuestion = (q1?: string, q2?: string, q3?: string) => {
    const parts = [q1, q2, q3].filter(p => p && String(p).trim() !== '');
    return parts.length > 0 ? parts.join(' | ') : '-';
  };

  const PAGE_SIZE = 10;

  const filtered = records.filter(r => {
    const matchesSearch = !search || 
      r.fullName.toLowerCase().includes(search.toLowerCase()) ||
      r.wilaya.toLowerCase().includes(search.toLowerCase()) ||
      r.moughataa.toLowerCase().includes(search.toLowerCase());
    const matchesWilaya = !wilayaFilter || r.wilaya === wilayaFilter;
    const matchesMoughataa = !moughataaFilter || r.moughataa === moughataaFilter;
    const matchesEdu = !eduFilter || r.educationLevel === eduFilter;
    return matchesSearch && matchesWilaya && matchesMoughataa && matchesEdu;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleDeleteClick = (id: string) => {
    setRecordToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (recordToDelete) {
      onDelete(recordToDelete);
      setIsDeleteModalOpen(false);
      setRecordToDelete(null);
    } else {
      // Delete all mode
      onDeleteAll();
      setIsDeleteModalOpen(false);
    }
  };

  const handleWhatsApp = (record: TrainingRecord, toGroup = false) => {
    const text = `
. ${record.fullName}
* ${t.wilaya}: ${record.wilaya}
* ${t.moughataa}: ${record.moughataa}
* ${t.phone}: ${record.phone}
* ${t.educationLevel}: ${record.educationLevel}
* ${t.certificate}: ${record.certificate}
* ${t.field}: ${record.field}
* ${t.yearsOfService}: ${record.yearsOfService}

${t.questions}:
1: ${record.q1 || '-'}
2: ${formatQuestion(record.q2_1, record.q2_2)}
3: ${formatQuestion(record.q3_1, record.q3_2)}
4: ${formatQuestion(record.q4_1, record.q4_2, record.q4_3)}
5: ${formatQuestion(record.q5_1, record.q5_2)}
6: ${formatQuestion(record.q6_1, record.q6_2, record.q6_3)}
7: ${formatQuestion(record.q7_1, record.q7_2)}
    `.trim();

    const formatPhone = (p: string) => {
      let cleaned = p.replace(/\D/g, '');
      if (cleaned.length === 8) cleaned = '222' + cleaned;
      return cleaned;
    };

    const encodedText = encodeURIComponent(text);
    const url = toGroup 
      ? `https://wa.me/?text=${encodedText}`
      : `https://wa.me/${formatPhone(record.phone)}?text=${encodedText}`;
    
    window.open(url, '_blank');
  };

  const handleWhatsAppReminder = (phone?: string) => {
    const text = t.reminderMessage;
    const encodedText = encodeURIComponent(text);
    
    const formatPhone = (p: string) => {
      let cleaned = p.replace(/\D/g, '');
      if (cleaned.length === 8) cleaned = '222' + cleaned;
      return cleaned;
    };

    const url = phone 
      ? `https://wa.me/${formatPhone(phone)}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;
    
    window.open(url, '_blank');
  };

  const handleWhatsAppAll = () => {
    if (filtered.length === 0) return;

    let text = `*${t.allAgentsData} (${filtered.length})*\n\n`;
    
    filtered.forEach((record, index) => {
      text += `. ${record.fullName}\n`;
      text += `* ${t.wilaya}: ${record.wilaya}\n`;
      text += `* ${t.moughataa}: ${record.moughataa}\n`;
      text += `* ${t.phone}: ${record.phone}\n`;
      text += `* ${t.educationLevel}: ${record.educationLevel}\n`;
      text += `* ${t.certificate}: ${record.certificate}\n`;
      text += `* ${t.field}: ${record.field}\n`;
      text += `* ${t.yearsOfService}: ${record.yearsOfService}\n\n`;
      text += `${t.questions}:\n`;
      text += `1: ${record.q1 || '-'}\n`;
      text += `2: ${formatQuestion(record.q2_1, record.q2_2)}\n`;
      text += `3: ${formatQuestion(record.q3_1, record.q3_2)}\n`;
      text += `4: ${formatQuestion(record.q4_1, record.q4_2, record.q4_3)}\n`;
      text += `5: ${formatQuestion(record.q5_1, record.q5_2)}\n`;
      text += `6: ${formatQuestion(record.q6_1, record.q6_2, record.q6_3)}\n`;
      text += `7: ${formatQuestion(record.q7_1, record.q7_2)}\n`;
      text += `-------------------\n\n`;
    });

    const formatPhone = (p: string) => {
      let cleaned = p.replace(/\D/g, '');
      if (cleaned.length === 8) cleaned = '222' + cleaned;
      return cleaned;
    };

    const encodedText = encodeURIComponent(text);
    const target = whatsappTarget ? formatPhone(whatsappTarget) : '';
    const url = target 
      ? `https://wa.me/${target}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;
    
    window.open(url, '_blank');
    setIsWhatsAppBulkModalOpen(false);
  };

  const handleSendGrades = (record: TrainingRecord, toGroup = false) => {
    if (!record.grades) return;

    // Calculate rank
    const sorted = [...records]
      .filter(r => r.grades)
      .sort((a, b) => (b.grades?.total || 0) - (a.grades?.total || 0));
    
    const rank = sorted.findIndex(r => r.id === record.id) + 1;
    const isTop3 = rank > 0 && rank <= 3;

    let text = `*${t.finalResults}*\n\n`;
    text += `*${t.fullName}:* ${record.fullName}\n`;
    text += `*${t.wilaya}:* ${record.wilaya}\n`;
    text += `*${t.phone}:* ${record.phone}\n\n`;
    
    text += `*${t.score}:*\n`;
    text += `Q1: ${record.grades.q1}/20\n`;
    text += `Q2: ${record.grades.q2}/20\n`;
    text += `Q3: ${record.grades.q3}/20\n`;
    text += `Q4: ${record.grades.q4}/20\n`;
    text += `Q5: ${record.grades.q5}/20\n`;
    text += `Q6: ${record.grades.q6}/20\n`;
    text += `Q7: ${record.grades.q7}/20\n\n`;
    
    text += `*${t.average}:* ${record.grades.total}/20\n`;
    text += `*${t.rank}:* ${rank}/${sorted.length}\n\n`;

    if (isTop3) {
      text += `🏆 ${t.congratsTop3} 🏆\n\n`;
    }

    text += `_Evalué par: ${record.grades.gradedBy}_`;

    const formatPhone = (p: string) => {
      let cleaned = p.replace(/\D/g, '');
      if (cleaned.length === 8) cleaned = '222' + cleaned;
      return cleaned;
    };

    const encodedText = encodeURIComponent(text);
    const url = toGroup 
      ? `https://wa.me/?text=${encodedText}`
      : `https://wa.me/${formatPhone(record.phone)}?text=${encodedText}`;
    
    window.open(url, '_blank');
  };

  const handleSendAllResults = () => {
    const graded = filtered.filter(r => r.grades);
    if (graded.length === 0) return;

    const sorted = [...records]
      .filter(r => r.grades)
      .sort((a, b) => (b.grades?.total || 0) - (a.grades?.total || 0));

    let text = `*📊 ${t.ranking} (${graded.length})*\n\n`;
    
    // Add Top 3 Congrats
    text += `${t.top3Congrats}\n\n`;
    
    sorted.slice(0, 3).forEach((r, i) => {
      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉';
      text += `${medal} *${r.fullName}* - ${r.grades?.total}/20\n`;
    });
    
    text += `\n-------------------\n\n`;
    
    sorted.forEach((record, index) => {
      text += `${index + 1}. *${record.fullName}*\n`;
      text += `   ${t.wilaya}: ${record.wilaya}\n`;
      text += `   ${t.average}: *${record.grades?.total}/20*\n\n`;
    });

    const formatPhone = (p: string) => {
      let cleaned = p.replace(/\D/g, '');
      if (cleaned.length === 8) cleaned = '222' + cleaned;
      return cleaned;
    };

    const encodedText = encodeURIComponent(text);
    const target = whatsappTarget ? formatPhone(whatsappTarget) : '';
    const url = target 
      ? `https://wa.me/${target}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;
    
    window.open(url, '_blank');
    setIsResultsModalOpen(false);
  };

  const handleExportExcel = () => {
    const exportData = filtered.map((r, i) => ({
      '#': i + 1,
      [t.fullName]: r.fullName,
      [t.wilaya]: r.wilaya,
      [t.moughataa]: r.moughataa,
      [t.phone]: r.phone,
      [t.educationLevel]: r.educationLevel,
      [t.certificate]: r.certificate,
      [t.field]: r.field,
      [t.yearsOfService]: r.yearsOfService,
      'Latitude': r.lat,
      'Longitude': r.lng,
      'Q1': r.q1,
      'Q2': `${r.q2_1 || ''} | ${r.q2_2 || ''}`,
      'Q3': `${r.q3_1 || ''} | ${r.q3_2 || ''}`,
      'Q4': `${r.q4_1 || ''} | ${r.q4_2 || ''} | ${r.q4_3 || ''}`,
      'Q5': `${r.q5_1 || ''} | ${r.q5_2 || ''}`,
      'Q6': `${r.q6_1 || ''} | ${r.q6_2 || ''} | ${r.q6_3 || ''}`,
      'Q7': `${r.q7_1 || ''} | ${r.q7_2 || ''}`,
      'Date': format(new Date(r.createdAt), 'dd/MM/yyyy')
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Records');
    XLSX.writeFile(wb, `records_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  const handleExportPDF = async () => {
    try {
      const element = document.getElementById('record-list-content');
      if (!element) throw new Error('Content not found');

      // Use html-to-image to capture the table exactly as it appears
      const dataUrl = await toPng(element, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
      });

      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [element.offsetWidth, element.offsetHeight]
      });

      doc.addImage(dataUrl, 'PNG', 0, 0, element.offsetWidth, element.offsetHeight);
      doc.save(`records_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    } catch (e) {
      console.error('PDF export failed:', e);
      // Fallback or alert
    }
  };

  const handlePrint = async () => {
    try {
      const element = document.getElementById('record-list-content');
      if (!element) throw new Error('Content not found');

      // Use html-to-image for better compatibility in iframes
      const dataUrl = await toPng(element, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
      });

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Print</title>
              <style>
                body { margin: 0; display: flex; justify-content: center; align-items: flex-start; }
                img { max-width: 100%; height: auto; }
                @page { size: landscape; margin: 0; }
              </style>
            </head>
            <body>
              <img src="${dataUrl}" onload="window.print(); window.close();" />
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    } catch (e) {
      console.error('Print failed:', e);
      window.print(); // Final fallback
    }
  };

  const availableWilayas = Array.from(new Set(records.map(r => r.wilaya))).sort();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
          <Database className="w-6 h-6 text-emerald-600" />
          {t.database}
        </h2>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex-1 relative">
          <input 
            type="text" 
            placeholder={t.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        </div>
        
        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">{t.wilaya}</label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setWilayaFilter('');
                setMoughataaFilter('');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                wilayaFilter === '' 
                  ? 'bg-emerald-800 border-emerald-800 text-white shadow-md' 
                  : 'bg-white border-gray-100 text-gray-500 hover:border-emerald-200'
              }`}
            >
              {t.allWilayas} ({records.length})
            </button>
            {availableWilayas.map((w: string) => {
              const count = records.filter(r => r.wilaya === w).length;
              return (
                <button
                  key={w}
                  onClick={() => {
                    setWilayaFilter(w);
                    setMoughataaFilter('');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                    wilayaFilter === w 
                      ? 'bg-emerald-800 border-emerald-800 text-white shadow-md' 
                      : 'bg-white border-gray-100 text-gray-500 hover:border-emerald-200'
                  }`}
                >
                  {w} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {wilayaFilter && (
          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">{t.moughataa}</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setMoughataaFilter('')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                  moughataaFilter === '' 
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' 
                    : 'bg-white border-gray-100 text-gray-500 hover:border-emerald-200'
                }`}
              >
                {t.language === 'ar' ? 'الكل' : 'Tout'}
              </button>
              {Array.from(new Set(records.filter(r => r.wilaya === wilayaFilter).map(r => r.moughataa))).sort().map((m: string) => {
                const count = records.filter(r => r.wilaya === wilayaFilter && r.moughataa === m).length;
                return (
                  <button
                    key={m}
                    onClick={() => setMoughataaFilter(m)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                      moughataaFilter === m 
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' 
                        : 'bg-white border-gray-100 text-gray-500 hover:border-emerald-200'
                    }`}
                  >
                    {m} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4">
          <select 
            value={eduFilter}
            onChange={(e) => setEduFilter(e.target.value)}
            className="bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none flex-1"
          >
            <option value="">{t.allLevels}</option>
            {t.educationLevels.map((l: string) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={handleExportExcel} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all">
          <FileSpreadsheet className="w-4 h-4" /> Excel
        </button>
        <button onClick={handleExportPDF} className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all">
          <FileText className="w-4 h-4" /> PDF
        </button>
        <button onClick={handlePrint} className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all">
          <Printer className="w-4 h-4" /> {t.language === 'ar' ? 'طباعة' : 'Imprimer'}
        </button>
        <button onClick={() => handleWhatsAppReminder()} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all">
          <Bell className="w-4 h-4" /> {t.reminder}
        </button>
        <button onClick={() => setIsWhatsAppBulkModalOpen(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all">
          <MessageCircle className="w-4 h-4" /> {t.sendAllWhatsApp}
        </button>
        {isAdmin && (
          <button onClick={() => setIsResultsModalOpen(true)} className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all">
            <Trophy className="w-4 h-4" /> {t.sendResults}
          </button>
        )}
        {isAdmin && records.length > 0 && (
          <button 
            onClick={() => setIsDeleteModalOpen(true)} 
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all ml-auto"
          >
            <Trash2 className="w-4 h-4" /> {t.deleteAll}
          </button>
        )}
      </div>

      <div id="record-list-content" className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header for PDF/Print capture - visible only during capture/print */}
        <div className="hidden print:flex flex-col items-center text-center p-6 border-b bg-emerald-900 text-white">
          <h1 className="text-2xl font-bold">{t.appName}</h1>
          <p className="text-sm opacity-80">{t.ministry}</p>
          <p className="text-lg font-bold mt-2">{t.database}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right min-w-[1500px]">
          <thead className="bg-emerald-800 text-white">
            <tr>
              <th className="px-4 py-4 font-bold">#</th>
              <th className="px-4 py-4 font-bold">{t.fullName}</th>
              <th className="px-4 py-4 font-bold">{t.wilaya}</th>
              <th className="px-4 py-4 font-bold">{t.moughataa}</th>
              <th className="px-4 py-4 font-bold">{t.phone}</th>
              <th className="px-4 py-4 font-bold">{t.educationLevel}</th>
              <th className="px-4 py-4 font-bold">{t.certificate}</th>
              <th className="px-4 py-4 font-bold">{t.field}</th>
              <th className="px-4 py-4 font-bold">{t.yearsOfService}</th>
              <th className="px-4 py-4 font-bold" title={t.qLabels[0]}>Q1</th>
              <th className="px-4 py-4 font-bold" title={t.qLabels[1]}>Q2</th>
              <th className="px-4 py-4 font-bold" title={t.qLabels[2]}>Q3</th>
              <th className="px-4 py-4 font-bold" title={t.qLabels[3]}>Q4</th>
              <th className="px-4 py-4 font-bold" title={t.qLabels[4]}>Q5</th>
              <th className="px-4 py-4 font-bold" title={t.qLabels[5]}>Q6</th>
              <th className="px-4 py-4 font-bold" title={t.qLabels[6]}>Q7</th>
              <th className="px-4 py-4 font-bold">{t.language === 'ar' ? 'التاريخ' : 'Date'}</th>
              <th className="px-4 py-4 font-bold text-center">{t.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pageData.length > 0 ? pageData.map((record, index) => (
              <tr key={record.id} className="hover:bg-emerald-50 transition-colors">
                <td className="px-4 py-4 text-gray-500">{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
                <td className="px-4 py-4 font-bold text-gray-800">{record.fullName}</td>
                <td className="px-4 py-4 text-gray-600">{record.wilaya}</td>
                <td className="px-4 py-4 text-gray-600">{record.moughataa}</td>
                <td className="px-4 py-4 text-gray-600 font-mono">{record.phone}</td>
                <td className="px-4 py-4 text-gray-600">{record.educationLevel}</td>
                <td className="px-4 py-4 text-gray-600">{record.certificate || '-'}</td>
                <td className="px-4 py-4 text-gray-600">{record.field || '-'}</td>
                <td className="px-4 py-4 text-gray-600">{isNaN(record.yearsOfService) ? 0 : record.yearsOfService}</td>
                <td className="px-4 py-4 text-gray-500 max-w-[300px] truncate" title={record.q1}>{record.q1 || '-'}</td>
                <td className="px-4 py-4 text-gray-500 max-w-[300px] truncate" title={`${record.q2_1 || ''} | ${record.q2_2 || ''}`}>{formatQuestion(record.q2_1, record.q2_2)}</td>
                <td className="px-4 py-4 text-gray-500 max-w-[300px] truncate" title={`${record.q3_1 || ''} | ${record.q3_2 || ''}`}>{formatQuestion(record.q3_1, record.q3_2)}</td>
                <td className="px-4 py-4 text-gray-500 max-w-[300px] truncate" title={`${record.q4_1 || ''} | ${record.q4_2 || ''} | ${record.q4_3 || ''}`}>{formatQuestion(record.q4_1, record.q4_2, record.q4_3)}</td>
                <td className="px-4 py-4 text-gray-500 max-w-[300px] truncate" title={`${record.q5_1 || ''} | ${record.q5_2 || ''}`}>{formatQuestion(record.q5_1, record.q5_2)}</td>
                <td className="px-4 py-4 text-gray-500 max-w-[300px] truncate" title={`${record.q6_1 || ''} | ${record.q6_2 || ''} | ${record.q6_3 || ''}`}>{formatQuestion(record.q6_1, record.q6_2, record.q6_3)}</td>
                <td className="px-4 py-4 text-gray-500 max-w-[300px] truncate" title={`${record.q7_1 || ''} | ${record.q7_2 || ''}`}>{formatQuestion(record.q7_1, record.q7_2)}</td>
                <td className="px-4 py-4 text-gray-500">{format(new Date(record.createdAt), 'dd/MM/yyyy')}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => setSelectedRecord(record)} className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-sm" title={t.details}><Eye className="w-4 h-4" /></button>
                    <button onClick={() => handleWhatsApp(record)} className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all shadow-sm" title={t.sendToWhatsApp}><MessageCircle className="w-4 h-4" /></button>
                    <button onClick={() => handleWhatsApp(record, true)} className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-sm" title={t.sendToGroup}><Users className="w-4 h-4" /></button>
                    {record.grades && (
                      <>
                        <button onClick={() => handleSendGrades(record)} className="p-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-all shadow-sm" title={t.sendResults}><Send className="w-4 h-4" /></button>
                        <button onClick={() => handleSendGrades(record, true)} className="p-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-all shadow-sm" title={t.sendToGroup}><Trophy className="w-4 h-4" /></button>
                      </>
                    )}
                    {(isAdmin || record.createdBy === user.username) && (
                      <button onClick={() => onEdit(record)} className="p-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-all shadow-sm" title={t.edit}><Edit className="w-4 h-4" /></button>
                    )}
                    {isAdmin && (
                      <button onClick={() => handleDeleteClick(record.id)} className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all shadow-sm" title={t.delete}><Trash2 className="w-4 h-4" /></button>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={20} className="px-4 py-20 text-center text-gray-300"><FolderOpen className="w-16 h-16 mx-auto mb-4" /><p className="text-lg font-bold">{t.noRecords}</p></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="p-2 bg-white border border-gray-200 rounded-xl disabled:opacity-30 hover:bg-gray-50 transition-all"><ChevronRight className="w-5 h-5" /></button>
          <span className="text-sm font-bold text-gray-600">{t.page} {currentPage} / {totalPages}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="p-2 bg-white border border-gray-200 rounded-xl disabled:opacity-30 hover:bg-gray-50 transition-all"><ChevronLeft className="w-5 h-5" /></button>
        </div>
      )}

      <Modal isOpen={!!selectedRecord} onClose={() => setSelectedRecord(null)} title={t.details}>
        {selectedRecord && (
          <RecordDetails 
            t={t} 
            record={selectedRecord} 
            user={user}
            onEdit={(record) => {
              setSelectedRecord(null);
              onEdit(record);
            }}
            onSaveGrades={(recordId, grades) => {
              const recordToUpdate = records.find(r => r.id === recordId);
              if (recordToUpdate && onUpdateRecord) {
                onUpdateRecord({ ...recordToUpdate, grades });
                setSelectedRecord({ ...recordToUpdate, grades });
              }
            }}
          />
        )}
      </Modal>

      <Modal isOpen={isWhatsAppBulkModalOpen} onClose={() => setIsWhatsAppBulkModalOpen(false)} title={t.sendAllWhatsApp}>
        <div className="space-y-6 p-2">
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
            <p className="text-sm text-emerald-800 font-medium">
              {t.language === 'ar' 
                ? `سيتم إرسال بيانات ${filtered.length} وكيل مع جميع التفاصيل.` 
                : `Les données de ${filtered.length} agents seront envoyées avec tous les détails.`}
            </p>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">{t.whatsappTarget}</label>
            <input 
              type="tel" 
              value={whatsappTarget}
              onChange={(e) => setWhatsappTarget(e.target.value)}
              placeholder={t.whatsappTargetPlaceholder}
              className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
            />
            <p className="text-xs text-gray-500">
              {t.language === 'ar' 
                ? 'اتركه فارغاً للإرسال إلى مجموعة أو اختيار جهة اتصال يدوياً.' 
                : 'Laissez vide pour envoyer à un groupe ou choisir un contact manuellement.'}
            </p>
          </div>

          <button 
            onClick={handleWhatsAppAll}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            {t.sendBulkWhatsApp}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isResultsModalOpen} onClose={() => setIsResultsModalOpen(false)} title={t.sendResults}>
        <div className="space-y-6 p-2">
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
            <p className="text-sm text-amber-800 font-medium">
              {t.language === 'ar' 
                ? `سيتم إرسال النتائج النهائية لـ ${filtered.filter(r => r.grades).length} وكيل مقيم.` 
                : `Les résultats définitifs de ${filtered.filter(r => r.grades).length} agents évalués seront envoyés.`}
            </p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">{t.whatsappTarget}</label>
            <input 
              type="tel" 
              value={whatsappTarget}
              onChange={(e) => setWhatsappTarget(e.target.value)}
              placeholder={t.whatsappTargetPlaceholder}
              className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
            />
          </div>
          <button 
            onClick={handleSendAllResults}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-amber-100 flex items-center justify-center gap-2 transition-all"
          >
            <Trophy className="w-5 h-5" />
            {t.sendResults}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title={t.confirmDelete}>
        <div className="text-center py-6">
          <Trash2 className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 mb-8">{t.language === 'ar' ? 'لا يمكن التراجع عن هذا الإجراء.' : 'Cette action est irréversible.'}</p>
          <div className="flex gap-4">
            <button onClick={confirmDelete} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-600 transition-all">{t.yesDelete}</button>
            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-200 transition-all">{t.cancel}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
