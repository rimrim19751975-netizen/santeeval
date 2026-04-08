import React, { useState, useEffect } from 'react';
import { TrainingRecord, FileData, User as UserType } from '../types';
import { 
  Save, 
  RotateCcw, 
  MapPin, 
  User, 
  Phone, 
  GraduationCap, 
  Award, 
  BookOpen, 
  Briefcase,
  Upload,
  X,
  Crosshair,
  HelpCircle,
  PlusCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface RecordFormProps {
  t: any;
  user: UserType;
  onSave: (record: TrainingRecord) => void;
  editingRecord: TrainingRecord | null;
  onCancel: () => void;
}

export default function RecordForm({ t, user, onSave, editingRecord, onCancel }: RecordFormProps) {
  const initialFormState: Partial<TrainingRecord> = {
    wilaya: '',
    moughataa: '',
    fullName: '',
    phone: '',
    educationLevel: '',
    certificate: '',
    field: '',
    yearsOfService: 0,
    lat: 18.0669,
    lng: -15.9884,
    files: [],
    q1: '',
    q2_1: '', q2_2: '',
    q3_1: '', q3_2: '',
    q4_1: '', q4_2: '', q4_3: '',
    q5_1: '', q5_2: '',
    q6_1: '', q6_2: '', q6_3: '',
    q7_1: '', q7_2: '',
  };

  const [formData, setFormData] = useState<Partial<TrainingRecord>>(initialFormState);
  const [uploadedFiles, setUploadedFiles] = useState<FileData[]>([]);

  useEffect(() => {
    if (editingRecord) {
      setFormData(editingRecord);
      setUploadedFiles(editingRecord.files || []);
    } else {
      setFormData(initialFormState);
      setUploadedFiles([]);
    }
  }, [editingRecord]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    if (id === 'wilaya') {
      setFormData(prev => ({ ...prev, [id]: value, moughataa: '' }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file: File) => {
      if (file.size > 5 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        setUploadedFiles(prev => [...prev, {
          name: file.name,
          type: file.type,
          data: ev.target?.result as string
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData(prev => ({
            ...prev,
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6))
          }));
        }
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: TrainingRecord = {
      ...formData as TrainingRecord,
      id: editingRecord?.id || Date.now().toString(),
      files: uploadedFiles,
      createdAt: editingRecord?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: editingRecord?.createdBy || user.username,
    };
    onSave(record);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
          <PlusCircle className="w-6 h-6 text-emerald-600" />
          {t.formTitle}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Info */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <MapPin className="w-4 h-4 text-emerald-600" /> {t.wilaya}
          </label>
          <select 
            id="wilaya" 
            value={formData.wilaya} 
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
            required
          >
            <option value="">-- {t.wilaya} --</option>
            {t.wilayas.map((w: string) => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <MapPin className="w-4 h-4 text-emerald-600" /> {t.moughataa}
          </label>
          {t.moughataas && t.moughataas[formData.wilaya || ''] ? (
            <select 
              id="moughataa" 
              value={formData.moughataa} 
              onChange={handleChange}
              className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
              required
            >
              <option value="">-- {t.moughataa} --</option>
              {t.moughataas[formData.wilaya || ''].map((m: string) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          ) : (
            <input 
              type="text" id="moughataa" value={formData.moughataa} onChange={handleChange}
              className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
              placeholder={t.moughataa}
              required
            />
          )}
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <User className="w-4 h-4 text-emerald-600" /> {t.fullName}
          </label>
          <input 
            type="text" id="fullName" value={formData.fullName} onChange={handleChange}
            className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
            required
          />
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <Phone className="w-4 h-4 text-emerald-600" /> {t.phone}
          </label>
          <input 
            type="tel" id="phone" value={formData.phone} onChange={handleChange}
            className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
          />
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <GraduationCap className="w-4 h-4 text-emerald-600" /> {t.educationLevel}
          </label>
          <select 
            id="educationLevel" value={formData.educationLevel} onChange={handleChange}
            className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
            required
          >
            <option value="">-- {t.educationLevel} --</option>
            {t.educationLevels.map((l: string) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <Award className="w-4 h-4 text-emerald-600" /> {t.certificate}
          </label>
          <input 
            type="text" id="certificate" value={formData.certificate} onChange={handleChange}
            className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
          />
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <BookOpen className="w-4 h-4 text-emerald-600" /> {t.field}
          </label>
          <input 
            type="text" id="field" value={formData.field} onChange={handleChange}
            className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
          />
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <Briefcase className="w-4 h-4 text-emerald-600" /> {t.yearsOfService}
          </label>
          <input 
            type="number" id="yearsOfService" value={formData.yearsOfService} onChange={handleChange}
            className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
            required min="0" max="50"
          />
        </div>
      </div>

      {/* Map */}
      <div className="space-y-4">
        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
          <MapPin className="w-4 h-4 text-emerald-600" /> {t.location}
        </label>
        <div className="w-full h-80 rounded-2xl overflow-hidden border-2 border-gray-100 relative group">
          <iframe 
            src={`https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d4000!2d${formData.lng}!3d${formData.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1sar!2sma!5e0!3m2!`}
            className="w-full h-full border-none"
            loading="lazy"
          />
          <div className="absolute bottom-4 right-4 flex gap-2">
            <button 
              type="button" 
              onClick={getCurrentLocation}
              className="bg-white text-emerald-800 px-4 py-2 rounded-xl shadow-lg font-bold text-xs flex items-center gap-2 hover:bg-emerald-50 transition-all border border-emerald-100"
            >
              <Crosshair className="w-4 h-4" />
              {t.myLocation}
            </button>
          </div>
        </div>
        <div className="flex justify-between text-[10px] text-gray-400 font-mono px-2">
          <span>LAT: {formData.lat}</span>
          <span>LNG: {formData.lng}</span>
        </div>
      </div>

      {/* Files */}
      <div className="space-y-4">
        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
          <Upload className="w-4 h-4 text-emerald-600" /> {t.uploadFiles}
        </label>
        <div className="border-2 border-dashed border-gray-200 rounded-3xl p-8 text-center bg-gray-50 hover:bg-emerald-50 hover:border-emerald-300 transition-all cursor-pointer relative group">
          <input 
            type="file" multiple onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
            accept="image/*,.pdf"
          />
          <Upload className="w-10 h-10 text-emerald-600 mx-auto mb-4 group-hover:scale-110 transition-transform" />
          <p className="text-sm font-bold text-gray-600 mb-1">Glissez vos fichiers ici ou cliquez pour sélectionner</p>
          <p className="text-xs text-gray-400">PNG, JPG, PDF (Max 5Mo par fichier)</p>
        </div>
        
        {uploadedFiles.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {uploadedFiles.map((file, i) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                key={i} 
                className="relative aspect-square rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
              >
                {file.type.startsWith('image/') ? (
                  <img src={file.data} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                    <Award className="w-8 h-8" />
                  </div>
                )}
                <button 
                  type="button" 
                  onClick={() => removeFile(i)}
                  className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Questions */}
      <div className="space-y-6">
        <div className="bg-emerald-50 p-4 rounded-2xl border-r-4 border-emerald-600">
          <h3 className="text-emerald-900 font-bold flex items-center gap-2">
            <HelpCircle className="w-5 h-5" /> {t.questions}
          </h3>
        </div>

        <div className="space-y-8">
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <p className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-3">
              <span className="w-6 h-6 bg-emerald-800 text-white rounded-full flex items-center justify-center text-xs">1</span>
              {t.qLabels[0]}
            </p>
            <textarea 
              id="q1" value={formData.q1} onChange={handleChange}
              className="w-full p-4 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm"
              rows={3} required
            />
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <p className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-3">
              <span className="w-6 h-6 bg-emerald-800 text-white rounded-full flex items-center justify-center text-xs">2</span>
              {t.qLabels[1]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" id="q2_1" value={formData.q2_1} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="1." required />
              <input type="text" id="q2_2" value={formData.q2_2} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="2." required />
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <p className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-3">
              <span className="w-6 h-6 bg-emerald-800 text-white rounded-full flex items-center justify-center text-xs">3</span>
              {t.qLabels[2]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" id="q3_1" value={formData.q3_1} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="1." required />
              <input type="text" id="q3_2" value={formData.q3_2} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="2." required />
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <p className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-3">
              <span className="w-6 h-6 bg-emerald-800 text-white rounded-full flex items-center justify-center text-xs">4</span>
              {t.qLabels[3]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input type="text" id="q4_1" value={formData.q4_1} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="1." required />
              <input type="text" id="q4_2" value={formData.q4_2} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="2." required />
              <input type="text" id="q4_3" value={formData.q4_3} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="3." required />
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <p className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-3">
              <span className="w-6 h-6 bg-emerald-800 text-white rounded-full flex items-center justify-center text-xs">5</span>
              {t.qLabels[4]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" id="q5_1" value={formData.q5_1} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="1." required />
              <input type="text" id="q5_2" value={formData.q5_2} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="2." required />
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <p className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-3">
              <span className="w-6 h-6 bg-emerald-800 text-white rounded-full flex items-center justify-center text-xs">6</span>
              {t.qLabels[5]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input type="text" id="q6_1" value={formData.q6_1} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="1." required />
              <input type="text" id="q6_2" value={formData.q6_2} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="2." required />
              <input type="text" id="q6_3" value={formData.q6_3} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="3." required />
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <p className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-3">
              <span className="w-6 h-6 bg-emerald-800 text-white rounded-full flex items-center justify-center text-xs">7</span>
              {t.qLabels[6]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" id="q7_1" value={formData.q7_1} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="1." required />
              <input type="text" id="q7_2" value={formData.q7_2} onChange={handleChange} className="w-full p-3 bg-white border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all text-sm" placeholder="2." required />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-gray-100">
        <button 
          type="submit" 
          className="flex-1 bg-emerald-800 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          {t.save}
        </button>
        <button 
          type="button" 
          onClick={editingRecord ? onCancel : () => {
            setFormData(initialFormState);
            setUploadedFiles([]);
          }}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          {editingRecord ? t.cancel : t.reset}
        </button>
      </div>
    </form>
  );
}
