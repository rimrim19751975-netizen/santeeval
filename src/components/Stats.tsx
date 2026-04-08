import React from 'react';
import { TrainingRecord } from '../types';
import { 
  Users, 
  Map as MapIcon, 
  GraduationCap, 
  Clock,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  Download,
  Filter,
  Printer,
  Trophy
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getArabicFont } from '../lib/arabicFont';
// @ts-ignore
import reshaper from 'arabic-reshaper';

import { toPng } from 'html-to-image';

interface StatsProps {
  t: any;
  records: TrainingRecord[];
  isReportMode?: boolean;
}

const COLORS = ['#065f46', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'];

export default function Stats({ t, records, isReportMode }: StatsProps) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [reportOptions, setReportOptions] = React.useState({
    personal: true,
    location: true,
    answers: true
  });

  const totalRecords = records.length;

  const formatQuestion = (q1?: string, q2?: string, q3?: string) => {
    const parts = [q1, q2, q3].filter(p => p && String(p).trim() !== '');
    return parts.length > 0 ? parts.join(' | ') : '-';
  };
  const uniqueWilayas = new Set(records.map(r => r.wilaya)).size;
  
  const eduCounts = records.reduce((acc: any, r) => {
    acc[r.educationLevel] = (acc[r.educationLevel] || 0) + 1;
    return acc;
  }, {});
  
  const topEdu = Object.keys(eduCounts).reduce((a, b) => eduCounts[a] > eduCounts[b] ? a : b, '-');
  
  const totalYears = records.reduce((sum, r) => {
    const years = Number(r.yearsOfService);
    return sum + (isNaN(years) ? 0 : years);
  }, 0);
  const avgService = totalRecords > 0 ? Math.round(totalYears / totalRecords) : 0;

  const wilayaData = Object.entries(
    records.reduce((acc: any, r) => {
      acc[r.wilaya] = (acc[r.wilaya] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const eduData = Object.entries(eduCounts).map(([name, value]) => ({ name, value }));

  const timeData = Object.entries(
    records.reduce((acc: any, r) => {
      const date = format(new Date(r.createdAt), 'dd/MM');
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const handlePrint = async () => {
    try {
      const element = document.getElementById('stats-content');
      if (!element) throw new Error('Content not found');

      const dataUrl = await toPng(element, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
      });

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Print Report</title>
              <style>
                body { margin: 0; display: flex; justify-content: center; align-items: flex-start; }
                img { max-width: 100%; height: auto; }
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
      window.print();
    }
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const isAr = t.language === 'ar';
      
      const fixAr = (text: string) => {
        if (!text) return text;
        try {
          // Detect if text contains Arabic characters
          const hasArabic = /[\u0600-\u06FF]/.test(text);
          if (hasArabic) {
            // Reshape handles character joining
            const reshaped = reshaper.reshape(text);
            // Reversing is necessary for jsPDF RTL rendering
            return reshaped.split('').reverse().join('');
          }
          return text;
        } catch (e) {
          return text;
        }
      };

      // Always try to load Arabic font to support mixed content
      let fontLoaded = false;
      try {
        const fontData = await getArabicFont();
        if (fontData) {
          const base64 = fontData.split(',')[1];
          doc.addFileToVFS('Cairo-Regular.ttf', base64);
          doc.addFont('Cairo-Regular.ttf', 'Cairo', 'normal');
          doc.setFont('Cairo');
          fontLoaded = true;
        } else {
          console.warn('No Arabic font could be loaded, using fallback.');
          doc.setFont('helvetica');
        }
      } catch (e) {
        console.error('Font loading failed', e);
        doc.setFont('helvetica');
      }

      // 1. Header Capture (Perfect Arabic rendering)
      const headerElement = document.getElementById('pdf-header');
      if (headerElement) {
        const headerImg = await toPng(headerElement, { 
          backgroundColor: '#065f46',
          width: 800,
          height: 200
        });
        doc.addImage(headerImg, 'PNG', 0, 0, 210, 45);
      }

      // 2. Summary Stats Grid Capture
      const statsGrid = document.getElementById('stats-grid');
      if (statsGrid) {
        const statsImg = await toPng(statsGrid, { backgroundColor: '#ffffff' });
        doc.addImage(statsImg, 'PNG', 10, 50, 190, 40);
      }

      // 3. Charts Capture
      const chartsElement = document.getElementById('charts-container');
      if (chartsElement) {
        try {
          const chartsImg = await toPng(chartsElement, { 
            backgroundColor: '#ffffff',
            style: { borderRadius: '0' }
          });
          doc.addImage(chartsImg, 'PNG', 10, 95, 190, 80);
        } catch (e) {
          console.error('Chart capture failed', e);
        }
      }

      // 4. Detailed Table
      const tableHeaders = ['#'];
      if (reportOptions.personal) {
        tableHeaders.push(t.fullName, t.phone);
      }
      if (reportOptions.location) {
        tableHeaders.push(t.wilaya, t.moughataa);
      }
      tableHeaders.push(t.educationLevel);
      if (reportOptions.answers) {
        tableHeaders.push('Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7');
      }

      const tableData = records.map((r, i) => {
        const row: (string | number)[] = [i + 1];
        if (reportOptions.personal) {
          row.push(r.fullName, r.phone);
        }
        if (reportOptions.location) {
          row.push(r.wilaya, r.moughataa);
        }
        row.push(r.educationLevel);
        if (reportOptions.answers) {
          row.push(
            r.q1 || '-',
            formatQuestion(r.q2_1, r.q2_2),
            formatQuestion(r.q3_1, r.q3_2),
            formatQuestion(r.q4_1, r.q4_2, r.q4_3),
            formatQuestion(r.q5_1, r.q5_2),
            formatQuestion(r.q6_1, r.q6_2, r.q6_3),
            formatQuestion(r.q7_1, r.q7_2)
          );
        }
        return row;
      });

      autoTable(doc, {
        startY: 180,
        head: [tableHeaders.map(h => fixAr(h))],
        body: tableData.map(row => row.map(cell => fixAr(String(cell)))),
        styles: {
          font: fontLoaded ? 'Cairo' : 'helvetica', // Use Cairo for everything as it supports both Arabic and Latin
          fontSize: 7,
          cellPadding: 2,
          halign: isAr ? 'right' : 'left',
          overflow: 'linebreak'
        },
        headStyles: {
          fillColor: [6, 95, 70],
          textColor: [255, 255, 255],
          halign: 'center',
          font: fontLoaded ? 'Cairo' : 'helvetica',
          fontSize: 8
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        },
        columnStyles: {
          0: { cellWidth: 8 },
          1: { cellWidth: 25 },
        },
        didDrawPage: (data) => {
          const pageSize = doc.internal.pageSize;
          const pageHeight = pageSize.height || pageSize.getHeight();
          doc.setFont(fontLoaded ? 'Cairo' : 'helvetica');
          doc.setFontSize(8);
          doc.setTextColor(100);
          const str = `Page ${data.pageNumber}`;
          doc.text(str, data.settings.margin.left, pageHeight - 10);
          const dateStr = format(new Date(), 'dd/MM/yyyy HH:mm');
          doc.text(dateStr, pageSize.width - data.settings.margin.right - 30, pageHeight - 10);
        }
      });

      // Signature Section at the end
      let finalY = (doc as any).lastAutoTable.finalY + 15;
      
      // Question Legend
      if (reportOptions.answers) {
        if (finalY > 240) {
          doc.addPage();
          finalY = 20;
        }
        doc.setFontSize(9);
        doc.setTextColor(100);
        doc.text(isAr ? fixAr('دليل الأسئلة:') : 'Légende des Questions :', isAr ? 190 : 20, finalY, { align: isAr ? 'right' : 'left' });
        finalY += 5;
        t.qLabels.forEach((label: string, idx: number) => {
          const qText = `Q${idx + 1}: ${label}`;
          doc.text(isAr ? fixAr(qText) : qText, isAr ? 185 : 25, finalY, { align: isAr ? 'right' : 'left' });
          finalY += 5;
        });
        finalY += 10;
      }

      if (finalY > 260) {
        doc.addPage();
        finalY = 20;
      }
      
      doc.setFont(fontLoaded ? 'Cairo' : 'helvetica');
      doc.setFontSize(10);
      doc.setTextColor(0);
      const sigTitle = isAr ? fixAr('توقيع المسؤول:') : 'Signature du Responsable :';
      doc.text(sigTitle, isAr ? 190 : 20, finalY, { align: isAr ? 'right' : 'left' });
      doc.line(isAr ? 140 : 20, finalY + 15, isAr ? 190 : 70, finalY + 15);

      doc.save(`rapport_complet_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    } catch (err) {
      console.error('Report generation failed:', err);
      alert(t.language === 'ar' ? 'فشل إنشاء التقرير' : 'Échec de la génération du rapport');
    } finally {
      setIsGenerating(false);
    }
  };

  const availableWilayas = Array.from(new Set(records.map(r => r.wilaya))).sort();

  const rankingData = [...records]
    .filter(r => r.grades)
    .sort((a, b) => (b.grades?.total || 0) - (a.grades?.total || 0));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
          {isReportMode ? <BarChart3 className="w-6 h-6 text-emerald-600" /> : <PieChartIcon className="w-6 h-6 text-emerald-600" />}
          {isReportMode ? t.reports : t.stats}
        </h2>
      </div>

      {isReportMode && (
        <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 space-y-6">
          <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
            <Filter className="w-4 h-4" /> {t.language === 'ar' ? 'خيارات التقرير' : 'Options du Rapport'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
              <input 
                type="checkbox" 
                checked={reportOptions.personal} 
                onChange={(e) => setReportOptions(prev => ({ ...prev, personal: e.target.checked }))}
                className="w-4 h-4 accent-emerald-600" 
              />
              <span className="text-xs font-bold text-gray-700">{t.language === 'ar' ? 'المعلومات الشخصية' : 'Infos Personnelles'}</span>
            </label>
            <label className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors">
              <input 
                type="checkbox" 
                checked={reportOptions.location} 
                onChange={(e) => setReportOptions(prev => ({ ...prev, location: e.target.checked }))}
                className="w-4 h-4 accent-emerald-600" 
              />
              <span className="text-xs font-bold text-gray-700">{t.language === 'ar' ? 'الموقع' : 'Localisation'}</span>
            </label>
            <label className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
              <input 
                type="checkbox" 
                checked={reportOptions.answers} 
                onChange={(e) => setReportOptions(prev => ({ ...prev, answers: e.target.checked }))}
                className="w-4 h-4 accent-emerald-600" 
              />
              <span className="text-xs font-bold text-gray-700">{t.language === 'ar' ? 'الإجابات' : 'Réponses'}</span>
            </label>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="bg-emerald-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:bg-emerald-700 transition-all flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> {isGenerating ? '...' : (t.language === 'ar' ? 'إنشاء التقرير' : 'Générer le Rapport')}
            </button>
            <button 
              onClick={handlePrint}
              className="bg-gray-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:bg-gray-700 transition-all flex items-center gap-2 text-sm"
            >
              <Printer className="w-4 h-4" /> {t.language === 'ar' ? 'طباعة' : 'Imprimer'}
            </button>
          </div>
        </div>
      )}

      <div id="stats-content" className="space-y-8 bg-white p-4 rounded-3xl relative">
        {/* Header for PDF capture - Off-screen for perfect rendering */}
        <div id="pdf-header" className="absolute -top-[9999px] left-0 flex flex-col items-center text-center bg-emerald-900 text-white p-10 w-[800px]">
          <h1 className="text-3xl font-bold">{t.appName}</h1>
          <p className="text-lg opacity-90 mt-2">{t.ministry}</p>
          <div className="w-20 h-1 bg-white/20 my-4" />
          <p className="text-xl font-bold">{t.reports}</p>
        </div>

        <div id="stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-emerald-800 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform" />
            <Users className="w-8 h-8 mb-4 opacity-80" />
            <h3 className="text-3xl font-bold mb-1">{totalRecords}</h3>
            <p className="text-xs opacity-80 font-medium">{t.totalForms}</p>
          </div>
          <div className="bg-emerald-700 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform" />
            <MapIcon className="w-8 h-8 mb-4 opacity-80" />
            <h3 className="text-3xl font-bold mb-1">{uniqueWilayas}</h3>
            <p className="text-xs opacity-80 font-medium">{t.coveredWilayas}</p>
          </div>
          <div className="bg-emerald-600 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform" />
            <GraduationCap className="w-8 h-8 mb-4 opacity-80" />
            <h3 className="text-lg font-bold mb-1 truncate">{topEdu}</h3>
            <p className="text-xs opacity-80 font-medium">{t.commonLevel}</p>
          </div>
          <div className="bg-emerald-500 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform" />
            <Clock className="w-8 h-8 mb-4 opacity-80" />
            <h3 className="text-3xl font-bold mb-1">{avgService}</h3>
            <p className="text-xs opacity-80 font-medium">{t.avgService}</p>
          </div>
        </div>

        <div id="charts-container" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h4 className="text-sm font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600" /> {t.distributionWilaya}
            </h4>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wilayaData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f9fafb' }}
                  />
                  <Bar dataKey="value" fill="#065f46" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h4 className="text-sm font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-emerald-600" /> {t.distributionEdu}
            </h4>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eduData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {eduData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2">
            <h4 className="text-sm font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <LineChartIcon className="w-4 h-4 text-emerald-600" /> {t.registrationsTime}
            </h4>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#065f46" strokeWidth={3} dot={{ r: 4, fill: '#065f46' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ranking Section */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2 overflow-hidden">
            <h4 className="text-sm font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" /> {t.ranking}
            </h4>
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-sm text-right">
                <thead className="bg-amber-50 text-amber-900 border-b border-amber-100">
                  <tr>
                    <th className="px-4 py-3 font-bold">{t.rank}</th>
                    <th className="px-4 py-3 font-bold">{t.fullName}</th>
                    <th className="px-4 py-3 font-bold">{t.wilaya}</th>
                    <th className="px-4 py-3 font-bold">{t.average} / 20</th>
                    <th className="px-4 py-3 font-bold">{t.language === 'ar' ? 'التقييم' : 'Appréciation'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {rankingData.length > 0 ? rankingData.map((r, i) => {
                    const isTop3 = i < 3;
                    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null;
                    const score = r.grades?.total || 0;
                    let appreciation = '';
                    if (score >= 16) appreciation = t.language === 'ar' ? 'ممتاز' : 'Excellent';
                    else if (score >= 14) appreciation = t.language === 'ar' ? 'جيد جداً' : 'Très Bien';
                    else if (score >= 12) appreciation = t.language === 'ar' ? 'جيد' : 'Bien';
                    else if (score >= 10) appreciation = t.language === 'ar' ? 'مقبول' : 'Passable';
                    else appreciation = t.language === 'ar' ? 'ضعيف' : 'Insuffisant';

                    return (
                      <tr key={r.id} className={`${isTop3 ? 'bg-amber-50/30' : ''} hover:bg-gray-50 transition-colors`}>
                        <td className="px-4 py-3 font-bold text-gray-500">
                          {medal ? <span className="text-xl">{medal}</span> : i + 1}
                        </td>
                        <td className="px-4 py-3 font-bold text-gray-800">
                          {r.fullName}
                          {isTop3 && (
                            <span className="mr-2 text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                              Top 3
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-600">{r.wilaya}</td>
                        <td className="px-4 py-3 font-black text-emerald-700 text-lg">{score}</td>
                        <td className="px-4 py-3">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                            score >= 14 ? 'bg-emerald-100 text-emerald-800' : 
                            score >= 10 ? 'bg-blue-100 text-blue-800' : 
                            'bg-red-100 text-red-800'
                          }`}>
                            {appreciation}
                          </span>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-gray-400 italic">
                        {t.notGraded}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed List by Wilaya */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2 overflow-hidden">
            <h4 className="text-sm font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" /> {t.language === 'ar' ? 'تفاصيل الوكلاء حسب الولاية' : 'Détails des agents par Wilaya'}
            </h4>
            <div className="space-y-8">
              {availableWilayas.map((w: string) => {
                const wilayaRecords = records.filter(r => r.wilaya === w);
                if (wilayaRecords.length === 0) return null;
                return (
                  <div key={w} className="space-y-4">
                    <div className="flex items-center justify-between bg-emerald-900 text-white p-3 rounded-xl shadow-sm">
                      <span className="font-bold text-lg">{w}</span>
                      <span className="bg-emerald-700 text-white text-xs px-3 py-1 rounded-full font-bold">
                        {wilayaRecords.length} {t.language === 'ar' ? 'وكيل' : 'Agents'}
                      </span>
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full text-[10px] text-right min-w-[1200px]">
                        <thead className="bg-gray-50 text-emerald-900 border-b border-gray-100">
                          <tr>
                            <th className="px-3 py-2 font-bold">#</th>
                            <th className="px-3 py-2 font-bold">{t.fullName}</th>
                            <th className="px-3 py-2 font-bold">{t.moughataa}</th>
                            <th className="px-3 py-2 font-bold">{t.phone}</th>
                            <th className="px-3 py-2 font-bold">{t.educationLevel}</th>
                            <th className="px-3 py-2 font-bold">{t.certificate}</th>
                            <th className="px-3 py-2 font-bold">{t.field}</th>
                            <th className="px-3 py-2 font-bold">{t.yearsOfService}</th>
                            <th className="px-3 py-2 font-bold" title={t.qLabels[0]}>Q1</th>
                            <th className="px-3 py-2 font-bold" title={t.qLabels[1]}>Q2</th>
                            <th className="px-3 py-2 font-bold" title={t.qLabels[2]}>Q3</th>
                            <th className="px-3 py-2 font-bold" title={t.qLabels[3]}>Q4</th>
                            <th className="px-3 py-2 font-bold" title={t.qLabels[4]}>Q5</th>
                            <th className="px-3 py-2 font-bold" title={t.qLabels[5]}>Q6</th>
                            <th className="px-3 py-2 font-bold" title={t.qLabels[6]}>Q7</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {wilayaRecords.map((r, i) => (
                            <tr key={i} className="hover:bg-gray-50 transition-colors">
                              <td className="px-3 py-2 text-gray-400">{i + 1}</td>
                              <td className="px-3 py-2 font-bold text-gray-800">{r.fullName}</td>
                              <td className="px-3 py-2 text-gray-600">{r.moughataa}</td>
                              <td className="px-3 py-2 text-gray-600 font-mono">{r.phone}</td>
                              <td className="px-3 py-2 text-gray-600">{r.educationLevel}</td>
                              <td className="px-3 py-2 text-gray-600">{r.certificate}</td>
                              <td className="px-3 py-2 text-gray-600">{r.field}</td>
                              <td className="px-3 py-2 text-gray-600">{r.yearsOfService}</td>
                              <td className="px-3 py-2 text-gray-500 truncate max-w-[200px]" title={r.q1}>{r.q1 || '-'}</td>
                              <td className="px-3 py-2 text-gray-500 truncate max-w-[200px]" title={`${r.q2_1 || ''} | ${r.q2_2 || ''}`}>{formatQuestion(r.q2_1, r.q2_2)}</td>
                              <td className="px-3 py-2 text-gray-500 truncate max-w-[200px]" title={`${r.q3_1 || ''} | ${r.q3_2 || ''}`}>{formatQuestion(r.q3_1, r.q3_2)}</td>
                              <td className="px-3 py-2 text-gray-500 truncate max-w-[200px]" title={`${r.q4_1 || ''} | ${r.q4_2 || ''} | ${r.q4_3 || ''}`}>{formatQuestion(r.q4_1, r.q4_2, r.q4_3)}</td>
                              <td className="px-3 py-2 text-gray-500 truncate max-w-[200px]" title={`${r.q5_1 || ''} | ${r.q5_2 || ''}`}>{formatQuestion(r.q5_1, r.q5_2)}</td>
                              <td className="px-3 py-2 text-gray-500 truncate max-w-[200px]" title={`${r.q6_1 || ''} | ${r.q6_2 || ''} | ${r.q6_3 || ''}`}>{formatQuestion(r.q6_1, r.q6_2, r.q6_3)}</td>
                              <td className="px-3 py-2 text-gray-500 truncate max-w-[200px]" title={`${r.q7_1 || ''} | ${r.q7_2 || ''}`}>{formatQuestion(r.q7_1, r.q7_2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
