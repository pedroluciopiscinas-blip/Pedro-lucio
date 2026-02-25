
import React, { useState } from 'react';
import { View } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  Calculator, 
  Bot, 
  History, 
  Menu, 
  X, 
  Waves,
  Map as MapIcon,
  FileText,
  CalendarDays,
  Wallet,
  ClipboardList,
  Truck,
  AlertTriangle,
  Image as ImageIcon,
  FlaskConical,
  Settings,
  LogOut
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: View;
  setView: (view: View) => void;
  userRole: 'admin' | 'employee';
  onLogout?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView, userRole, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const allNavItems = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'record-service', label: 'Registar Visita', icon: ClipboardList, isAction: true },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'schedule', label: 'Agenda', icon: CalendarDays },
    { id: 'chemical-balance', label: 'Consumíveis', icon: FlaskConical },
    { id: 'malfunctions', label: 'Avarias', icon: AlertTriangle },
    { id: 'alerts', label: 'Alertas', icon: Truck },
    { id: 'finance', label: 'Finanças', icon: Wallet },
    { id: 'gallery', label: 'Galeria', icon: ImageIcon },
    { id: 'budgets', label: 'Orçamentos', icon: FileText },
    { id: 'calculator', label: 'Calculadora', icon: Calculator },
    { id: 'history', label: 'Histórico', icon: History },
    { id: 'ai-expert', label: 'Especialista IA', icon: Bot },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const navItems = userRole === 'employee' 
    ? allNavItems.filter(item => ['dashboard', 'record-service', 'schedule', 'gallery', 'settings'].includes(item.id))
    : allNavItems;

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden bg-gradient-to-r from-blue-700 to-blue-600 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-2">
          <Waves size={24} className="text-orange-400" />
          <span className="font-bold text-xl tracking-tight italic">PoolMaster</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-white/10 rounded-lg">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-gradient-to-b from-blue-900 to-blue-800 transform transition-transform duration-500 ease-out border-r border-blue-700/50 flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="p-8 hidden md:flex items-center gap-3">
          <div className="bg-orange-500 p-2 rounded-xl shadow-lg shadow-orange-500/20">
            <Waves className="text-white" size={28} />
          </div>
          <span className="font-black text-2xl text-white tracking-tighter uppercase italic">Pool<span className="text-orange-500">Master</span></span>
        </div>
        
        <nav className="mt-4 px-4 space-y-2 flex-1 overflow-y-auto custom-scrollbar pb-32">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            const isAction = (item as any).isAction;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setView(item.id as View);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all
                  ${isAction 
                    ? 'bg-orange-500 text-white shadow-xl shadow-orange-500/30 hover:bg-orange-600 my-4' 
                    : isActive 
                      ? 'bg-white/10 text-white shadow-inner -translate-y-0.5' 
                      : 'text-blue-100/60 hover:bg-white/5 hover:text-white'}
                `}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            );
          })}

          {onLogout && (
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-red-400 hover:bg-red-500/10 transition-all mt-8"
            >
              <LogOut size={18} /> Sair da Conta
            </button>
          )}
        </nav>

        <div className="p-6 space-y-3">
          <div className="p-6 bg-gradient-to-br from-orange-400 to-orange-600 rounded-[32px] text-white shadow-2xl shadow-orange-500/20 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-125 transition-transform">
               <Waves size={80} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">Assinatura</p>
            <p className="text-lg font-black italic">PRO ILIMITADO</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
