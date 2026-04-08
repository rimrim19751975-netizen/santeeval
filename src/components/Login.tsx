import React, { useState } from 'react';
import { Language, User } from '../types';
import { LogIn, User as UserIcon, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginProps {
  onLogin: (user: User) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: any;
  logo: string | null;
}

const USERS = [
  { username: 'admin', password: 'admin123', role: 'admin' as const, name: 'Admin' },
  { username: 'user', password: 'user123', role: 'user' as const, name: 'User' },
];

export default function Login({ onLogin, language, setLanguage, t, logo }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = USERS.find(u => u.username === username && u.password === password);
    if (found) {
      onLogin({ username: found.username, role: found.role, name: found.name });
    } else {
      setError(t.invalidLogin);
      setTimeout(() => setError(null), 3000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-emerald-900 to-emerald-700">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl"
      >
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-emerald-800 rounded-2xl flex items-center justify-center text-white text-4xl mx-auto mb-4 shadow-lg overflow-hidden">
            {logo ? (
              <img src={logo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              "🏥"
            )}
          </div>
          <h1 className="text-2xl font-bold text-emerald-900 mb-1">{t.appName}</h1>
          <p className="text-sm text-gray-500">{t.ministry}</p>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-100 text-red-700 p-3 rounded-xl mb-6 text-center text-sm font-semibold border border-red-200"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.username}</label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
                placeholder="user"
                required
              />
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.password}</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-100 rounded-xl focus:border-emerald-500 focus:outline-none transition-all"
                placeholder="••••••••"
                required
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            {t.login}
          </button>
        </form>

        <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-center">
          <h4 className="text-xs font-bold text-amber-800 mb-2 uppercase tracking-wider flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" /> Identifiants par défaut
          </h4>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="bg-white px-3 py-1 rounded-lg text-xs font-semibold border border-gray-200">user / user123</span>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => setLanguage('ar')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${language === 'ar' ? 'bg-emerald-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            العربية
          </button>
          <button
            onClick={() => setLanguage('fr')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${language === 'fr' ? 'bg-emerald-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            Français
          </button>
        </div>
      </motion.div>
    </div>
  );
}
