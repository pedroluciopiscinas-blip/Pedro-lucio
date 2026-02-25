
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { CustomerManager } from './components/CustomerManager';
import { ChemicalCalculator } from './components/ChemicalCalculator';
import { AIConsultant } from './components/AIConsultant';
import { HistoryView } from './components/HistoryView';
import { ServiceRecorder } from './components/ServiceRecorder';
import { BudgetManager } from './components/BudgetManager';
import { ScheduleView } from './components/ScheduleView';
import { FinanceManager } from './components/FinanceManager';
import { MaintenanceIssues } from './components/MaintenanceIssues';
import { GalleryView } from './components/GalleryView';
import { ChemicalBalanceView } from './components/ChemicalBalanceView';
import { SettingsView } from './components/SettingsView';
import { LoginView } from './components/LoginView';
import { socketService } from './services/socketService';
import { generateDemoData } from './services/demoData';
import { Customer, Measurement, View, Budget, VisitStatusRecord, AppSettings } from './types';
import { DEFAULT_SETTINGS } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [manualStatuses, setManualStatuses] = useState<VisitStatusRecord[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [userRole, setUserRole] = useState<'admin' | 'employee'>('admin');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [selectedCustomerForHistory, setSelectedCustomerForHistory] = useState<string | null>(null);
  const [initialPoolIdForService, setInitialPoolIdForService] = useState<string | undefined>(undefined);
  const isRemoteUpdate = React.useRef(false);

  // Initial Load and Socket Connection
  useEffect(() => {
    const token = localStorage.getItem('pool_auth_token');
    const savedUser = localStorage.getItem('pool_user');
    
    if (token && savedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(savedUser));
    }

    const socket = socketService.connect();

    const savedSettings = localStorage.getItem('pool_app_settings');
    const initialSettings = savedSettings ? JSON.parse(savedSettings) : DEFAULT_SETTINGS;
    setSettings(initialSettings);

    // Determine role
    if (initialSettings.accessKey && initialSettings.employeeTaskSharingKey && 
        initialSettings.accessKey === initialSettings.employeeTaskSharingKey) {
      setUserRole('employee');
    } else {
      setUserRole('admin');
    }

    const filterDemoData = (data: any[], key: 'customers' | 'measurements') => {
      if (key === 'customers') {
        return data.filter((c: any) => !String(c.id).startsWith('demo-'));
      }
      if (key === 'measurements') {
        return data.filter((m: any) => !String(m.id).startsWith('m-demo-'));
      }
      return data;
    };

    socket.on('init_state', (state: any) => {
      isRemoteUpdate.current = true;
      const filteredCustomers = filterDemoData(state.customers || [], 'customers');
      const filteredMeasurements = filterDemoData(state.measurements || [], 'measurements');
      
      // Only overwrite if local state is empty or we are just starting
      setCustomers(prev => filteredCustomers.length > 0 ? filteredCustomers : prev);
      setMeasurements(prev => filteredMeasurements.length > 0 ? filteredMeasurements : prev);
      setBudgets(prev => state.budgets?.length > 0 ? state.budgets : prev);
      setManualStatuses(prev => state.manualStatuses?.length > 0 ? state.manualStatuses : prev);
      
      setTimeout(() => { isRemoteUpdate.current = false; }, 100);
    });

    socket.on('customers_updated', (data: Customer[]) => {
      isRemoteUpdate.current = true;
      setCustomers(filterDemoData(data, 'customers'));
      setTimeout(() => { isRemoteUpdate.current = false; }, 100);
    });

    socket.on('measurements_updated', (data: Measurement[]) => {
      isRemoteUpdate.current = true;
      setMeasurements(filterDemoData(data, 'measurements'));
      setTimeout(() => { isRemoteUpdate.current = false; }, 100);
    });

    socket.on('budgets_updated', (data: Budget[]) => {
      isRemoteUpdate.current = true;
      setBudgets(data);
      setTimeout(() => { isRemoteUpdate.current = false; }, 100);
    });

    socket.on('manual_statuses_updated', (data: VisitStatusRecord[]) => {
      isRemoteUpdate.current = true;
      setManualStatuses(data);
      setTimeout(() => { isRemoteUpdate.current = false; }, 100);
    });

// Initial load from localStorage
    const safeParse = (key: string, fallback: any) => {
      try {
        const item = localStorage.getItem(key);
        if (!item) return fallback;
        const parsed = JSON.parse(item);
        if (!Array.isArray(parsed)) return fallback;
        
        // Filter out demo data
        if (key === 'pool_customers') {
          return parsed.filter((c: any) => !String(c.id).startsWith('demo-'));
        }
        if (key === 'pool_measurements') {
          return parsed.filter((m: any) => !String(m.id).startsWith('m-demo-'));
        }
        
        return parsed.length > 0 ? parsed : fallback;
      } catch (e) {
        console.error(`Error parsing localStorage key ${key}:`, e);
        return fallback;
      }
    };

    const loadedCustomers = safeParse('pool_customers', []);
    const loadedMeasurements = safeParse('pool_measurements', []);
    const loadedBudgets = safeParse('pool_budgets', []);
    const loadedManualStatuses = safeParse('pool_manual_statuses', []);

    setCustomers(loadedCustomers);
    setMeasurements(loadedMeasurements);
    setBudgets(loadedBudgets);
    setManualStatuses(loadedManualStatuses);

    if (!savedSettings) {
      localStorage.setItem('pool_app_settings', JSON.stringify(DEFAULT_SETTINGS));
    }
  }, []);

  const handleSettingsUpdate = (newSettings: AppSettings) => {
    setSettings(newSettings);
    if (newSettings.accessKey && newSettings.employeeTaskSharingKey && 
        newSettings.accessKey === newSettings.employeeTaskSharingKey) {
      setUserRole('employee');
    } else {
      setUserRole('admin');
    }
  };

  const handleLogin = (token: string, userData: any) => {
    localStorage.setItem('pool_auth_token', token);
    localStorage.setItem('pool_user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('pool_auth_token');
    localStorage.removeItem('pool_user');
    setIsAuthenticated(false);
    setUser(null);
  };

  useEffect(() => {
    localStorage.setItem('pool_customers', JSON.stringify(customers));
    localStorage.setItem('pool_measurements', JSON.stringify(measurements));
    localStorage.setItem('pool_budgets', JSON.stringify(budgets));
    localStorage.setItem('pool_manual_statuses', JSON.stringify(manualStatuses));

    // Emit updates if not from remote
    if (!isRemoteUpdate.current) {
      const socket = socketService.getSocket();
      if (socket) {
        socket.emit('update_customers', customers);
        socket.emit('update_measurements', measurements);
        socket.emit('update_budgets', budgets);
        socket.emit('update_manual_statuses', manualStatuses);
      }
    }
  }, [customers, measurements, budgets, manualStatuses]);

  const handleAddMeasurement = (m: Measurement) => {
    setMeasurements(prev => [...prev, m]);
    setCurrentView('history');
    setInitialPoolIdForService(undefined);
  };

  const handleUpdateVisitStatus = (record: VisitStatusRecord) => {
    setManualStatuses(prev => {
      const existingIdx = prev.findIndex(r => r.poolId === record.poolId && r.date === record.date);
      if (existingIdx >= 0) {
        const newStatuses = [...prev];
        newStatuses[existingIdx] = record;
        return newStatuses;
      }
      return [...prev, record];
    });
  };

  const handleUpdateMalfunctionStatus = (mId: string, status: 'pendente' | 'resolvido') => {
    setMeasurements(prev => prev.map(m => m.id === mId ? { ...m, malfunctionStatus: status } : m));
  };

  const handleUpdateAlertStatus = (mId: string, status: 'pendente' | 'resolvido') => {
    setMeasurements(prev => prev.map(m => m.id === mId ? { ...m, alertStatus: status } : m));
  };

  const handleViewCustomerHistory = (customerId: string) => {
    setSelectedCustomerForHistory(customerId);
    setCurrentView('history');
  };

  const handleRecordServiceFromAgenda = (poolId: string) => {
    setInitialPoolIdForService(poolId);
    setCurrentView('record-service');
  };

  const handleLoadDemoData = () => {
    if (confirm('Deseja carregar dados de demonstração? Isto irá adicionar clientes e registos de exemplo.')) {
      const { customers: demoCustomers, measurements: demoMeasurements } = generateDemoData();
      
      setCustomers(prev => {
        const newCustomers = [...prev];
        demoCustomers.forEach(dc => {
          if (!newCustomers.find(c => c.id === dc.id)) {
            newCustomers.push(dc);
          }
        });
        return newCustomers;
      });

      setMeasurements(prev => {
        const newMeasurements = [...prev];
        demoMeasurements.forEach(dm => {
          if (!newMeasurements.find(m => m.id === dm.id)) {
            newMeasurements.push(dm);
          }
        });
        return newMeasurements;
      });
      
      alert('Dados de demonstração carregados com sucesso!');
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
          customers={customers} 
          measurements={measurements} 
          setView={setCurrentView} 
          onRecordService={handleRecordServiceFromAgenda}
          onLoadDemoData={handleLoadDemoData}
        />;
      case 'customers':
        return <CustomerManager customers={customers} setCustomers={setCustomers} measurements={measurements} onViewHistory={handleViewCustomerHistory} />;
      case 'chemical-balance':
        return <ChemicalBalanceView customers={customers} measurements={measurements} />;
      case 'schedule':
        return <ScheduleView 
          customers={customers} 
          measurements={measurements}
          manualStatuses={manualStatuses}
          onUpdateVisitStatus={handleUpdateVisitStatus}
          onRecordService={handleRecordServiceFromAgenda}
          onViewHistory={handleViewCustomerHistory}
        />;
      case 'malfunctions':
        return <MaintenanceIssues 
          measurements={measurements} 
          customers={customers} 
          type="malfunctions" 
          onUpdateMalfunctionStatus={handleUpdateMalfunctionStatus}
        />;
      case 'alerts':
        return <MaintenanceIssues 
          measurements={measurements} 
          customers={customers} 
          type="alerts" 
          onUpdateAlertStatus={handleUpdateAlertStatus}
        />;
      case 'finance':
        return <FinanceManager customers={customers} setCustomers={setCustomers} measurements={measurements} />;
      case 'gallery':
        return <GalleryView measurements={measurements} customers={customers} setMeasurements={setMeasurements} />;
      case 'budgets':
        return <BudgetManager customers={customers} setCustomers={setCustomers} budgets={budgets} setBudgets={setBudgets} />;
      case 'calculator':
        return <ChemicalCalculator customers={customers} />;
      case 'ai-expert':
        return <AIConsultant />;
      case 'history':
        return <HistoryView 
          measurements={measurements} 
          customers={customers} 
          initialCustomerId={selectedCustomerForHistory} 
          onClearFilter={() => setSelectedCustomerForHistory(null)}
        />;
      case 'record-service':
        return <ServiceRecorder 
          customers={customers} 
          onAddCustomer={(c) => setCustomers(prev => [...prev, c])}
          onSave={handleAddMeasurement} 
          onCancel={() => { setCurrentView('dashboard'); setInitialPoolIdForService(undefined); }} 
          initialPoolId={initialPoolIdForService}
        />;
      case 'settings':
        return <SettingsView onSettingsUpdate={handleSettingsUpdate} />;
      default:
        return <Dashboard customers={customers} measurements={measurements} setView={setCurrentView} />;
    }
  };

  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <Layout 
      currentView={currentView} 
      setView={(v) => { setCurrentView(v); if(v !== 'history') setSelectedCustomerForHistory(null); if(v !== 'record-service') setInitialPoolIdForService(undefined); }}
      userRole={userRole}
      onLogout={handleLogout}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
