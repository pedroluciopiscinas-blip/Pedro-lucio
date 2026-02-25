
import React, { useState } from 'react';
import { User, Lock, Mail, Loader2, ArrowRight, Waves } from 'lucide-react';

interface Props {
  onLogin: (token: string, user: any) => void;
}

export const LoginView: React.FC<Props> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro na autenticação');
      }

      if (isLogin) {
        onLogin(data.token, data.user);
      } else {
        setIsLogin(true);
        alert('Registo efetuado com sucesso! Por favor, faça login.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-md bg-white/10 backdrop-blur-2xl p-10 rounded-[48px] border border-white/10 shadow-2xl relative z-10 animate-in fade-in zoom-in duration-700">
        <div className="flex flex-col items-center mb-10">
          <div className="bg-blue-600 p-4 rounded-3xl shadow-xl mb-6 rotate-3">
            <Waves size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">
            TugaPool <span className="text-orange-500">Pro</span>
          </h1>
          <p className="text-blue-200 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Gestão de Piscinas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div className="relative">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-400" size={18} />
              <input
                type="text"
                placeholder="Nome Completo"
                required
                className="w-full bg-white/5 border border-white/10 p-5 pl-14 rounded-3xl text-white outline-none focus:border-blue-500 focus:bg-white/10 transition-all font-bold text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-400" size={18} />
            <input
              type="email"
              placeholder="Email"
              required
              className="w-full bg-white/5 border border-white/10 p-5 pl-14 rounded-3xl text-white outline-none focus:border-blue-500 focus:bg-white/10 transition-all font-bold text-sm"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-400" size={18} />
            <input
              type="password"
              placeholder="Senha"
              required
              className="w-full bg-white/5 border border-white/10 p-5 pl-14 rounded-3xl text-white outline-none focus:border-blue-500 focus:bg-white/10 transition-all font-bold text-sm"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          {error && (
            <p className="text-red-400 text-[10px] font-black uppercase text-center bg-red-400/10 py-3 rounded-2xl border border-red-400/20 animate-bounce">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white p-5 rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3 active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (
              <>
                {isLogin ? 'Entrar' : 'Registar'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-300 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors"
          >
            {isLogin ? 'Não tem conta? Registe-se aqui' : 'Já tem conta? Faça login'}
          </button>
        </div>
      </div>
    </div>
  );
};
