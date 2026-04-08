import React from 'react';
import { TrainingRecord, CertificateConfig } from '../types';
import { Trophy, Printer, User as UserIcon, Medal } from 'lucide-react';
import { format } from 'date-fns';
import { toPng } from 'html-to-image';

interface CertificatesProps {
  t: any;
  records: TrainingRecord[];
  config: CertificateConfig;
  logo: string | null;
}

export default function Certificates({ t, records, config, logo }: CertificatesProps) {
  const [selectedRecord, setSelectedRecord] = React.useState<TrainingRecord | null>(null);
  const [isPrinting, setIsPrinting] = React.useState(false);

  const topPerformers = [...records]
    .filter(r => r.grades)
    .sort((a, b) => (b.grades?.total || 0) - (a.grades?.total || 0))
    .slice(0, 10); // Show top 10 for certificate selection

  const handlePrint = async (record: TrainingRecord) => {
    setSelectedRecord(record);
    setIsPrinting(true);
    
    // Wait for state update and rendering
    setTimeout(async () => {
      try {
        const element = document.getElementById('certificate-to-print');
        if (!element) return;

        const dataUrl = await toPng(element, {
          backgroundColor: '#ffffff',
          pixelRatio: 3,
        });

        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(`
            <html>
              <head>
                <title>Certificat - ${record.fullName}</title>
                <style>
                  body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f3f4f6; }
                  img { max-width: 100%; height: auto; box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1); }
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
      } finally {
        setIsPrinting(false);
      }
    }, 500);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-500" />
          {t.certificates}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {topPerformers.map((record, index) => (
          <div key={record.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-50 rounded-bl-full flex items-center justify-center pt-2 pr-2">
              {index < 3 ? (
                <Medal className={`w-6 h-6 ${index === 0 ? 'text-amber-500' : index === 1 ? 'text-gray-400' : 'text-amber-700'}`} />
              ) : (
                <span className="text-xs font-bold text-amber-600">#{index + 1}</span>
              )}
            </div>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-700">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">{record.fullName}</h4>
                <p className="text-xs text-gray-500">{record.wilaya}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-6">
              <div className="text-center">
                <p className="text-[10px] text-gray-400 uppercase font-bold">{t.average}</p>
                <p className="text-xl font-black text-emerald-700">{record.grades?.total}/20</p>
              </div>
              <div className="h-8 w-px bg-gray-100" />
              <div className="text-center">
                <p className="text-[10px] text-gray-400 uppercase font-bold">{t.rank}</p>
                <p className="text-xl font-black text-amber-600">#{index + 1}</p>
              </div>
            </div>

            <button
              onClick={() => handlePrint(record)}
              disabled={isPrinting}
              className="w-full bg-emerald-800 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              {t.printCertificate}
            </button>
          </div>
        ))}
      </div>

      {/* Hidden Certificate Template for Capture */}
      <div className="fixed -left-[9999px] top-0">
        <div 
          id="certificate-to-print" 
          className="w-[1123px] h-[794px] bg-white p-12 relative overflow-hidden flex flex-col items-center justify-between border-[20px] border-emerald-900"
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          {/* Decorative Corners */}
          <div className="absolute top-0 left-0 w-32 h-32 border-t-8 border-l-8 border-amber-500 m-4" />
          <div className="absolute top-0 right-0 w-32 h-32 border-t-8 border-r-8 border-amber-500 m-4" />
          <div className="absolute bottom-0 left-0 w-32 h-32 border-b-8 border-l-8 border-amber-500 m-4" />
          <div className="absolute bottom-0 right-0 w-32 h-32 border-b-8 border-r-8 border-amber-500 m-4" />

          {/* Header */}
          <div className="text-center space-y-2 w-full">
            <div className="flex justify-between items-start px-12 mb-4">
              <div className="text-right text-xs font-bold text-gray-700 space-y-1">
                <p>وزارة الصحة</p>
                <p>الجمهورية الإسلامية الموريتانية</p>
                <p>البرنامج الوطني للتثقيف الصحي</p>
              </div>
              <div className="w-20 h-20 bg-emerald-900 rounded-2xl flex items-center justify-center text-white text-3xl overflow-hidden">
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  "🏥"
                )}
              </div>
              <div className="text-left text-xs font-bold text-gray-700 space-y-1">
                <p>Ministère de la Santé</p>
                <p>République Islamique de Mauritanie</p>
                <p>Programme National d'Éducation Sanitaire</p>
              </div>
            </div>
            
            <div className="bg-emerald-50 py-4 px-8 rounded-2xl border border-emerald-100 mx-12">
              <p className="text-emerald-900 font-bold text-sm mb-1">{t.certificateHeaderAr}</p>
              <p className="text-emerald-700 font-medium text-[10px] italic">{t.certificateHeaderFr}</p>
            </div>
          </div>

          {/* Body */}
          <div className="text-center space-y-8 flex-1 flex flex-col justify-center">
            <h1 className="text-5xl font-black text-emerald-900 uppercase tracking-widest mb-4">
              {t.certificateTitle}
            </h1>
            
            <div className="space-y-4">
              <p className="text-gray-500 text-lg italic">This is to certify that / يشهد قطاع الصحة بأن</p>
              <h2 className="text-4xl font-bold text-gray-900 border-b-2 border-emerald-800 inline-block px-8 pb-2">
                {selectedRecord?.fullName}
              </h2>
            </div>

            <p className="max-w-3xl mx-auto text-gray-600 leading-relaxed font-medium">
              {t.certificateBody}
            </p>

            <div className="flex justify-center gap-12">
              <div className="bg-emerald-900 text-white px-6 py-2 rounded-full font-bold">
                {t.average}: {selectedRecord?.grades?.total}/20
              </div>
              <div className="bg-amber-500 text-white px-6 py-2 rounded-full font-bold">
                {t.rank}: #{records.filter(r => r.grades).sort((a, b) => (b.grades?.total || 0) - (a.grades?.total || 0)).findIndex(r => r.id === selectedRecord?.id) + 1}
              </div>
            </div>
          </div>

          {/* Footer / Signatures */}
          <div className="w-full flex justify-between items-end px-20 pb-8">
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-12">{format(new Date(), 'dd/MM/yyyy')}</p>
              <div className="w-40 h-px bg-gray-300 mx-auto" />
              <p className="text-xs font-bold text-gray-500 mt-2">Date</p>
            </div>
            
            <div className="text-center">
              <p className="text-sm font-bold text-emerald-900 mb-1">{config.signatoryTitle}</p>
              <p className="text-lg font-black text-gray-800 mb-12">{config.signatoryName}</p>
              <div className="w-64 h-px bg-emerald-800 mx-auto" />
              <p className="text-xs font-bold text-gray-500 mt-2">Signature & Stamp</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
