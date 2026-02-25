
export type MaintenanceFrequency = 'semanal' | 'quinzenal' | 'mensal';
export type PaymentStatus = 'pago' | 'pendente' | 'atrasado';
export type CustomerType = 'manutenção' | 'reparação' | 'assistência';
export type TreatmentIntensity = 'rotina' | 'choque' | 'recuperação' | 'invernagem';
export type VisitStatus = 'pendente' | 'realizado' | 'cancelado' | 'adiado' | 'atrasado';

export interface VisitStatusRecord {
  poolId: string;
  date: string; // Formato YYYY-MM-DD
  status: VisitStatus;
  note?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  nif: string;
  email: string;
  address: string;
  customerType: CustomerType;
  maintenanceFrequency: MaintenanceFrequency;
  maintenanceDay: number; // 1-7 (Segunda a Domingo)
  maintenanceStartDate?: string; // ISO date string
  monthlyFee: number;
  billingDay: number;
  paymentStatus: PaymentStatus;
  coordinates?: {
    lat: number;
    lng: number;
  };
  pools: Pool[];
}

export interface Pool {
  id: string;
  name: string;
  volume: number; // in Liters
  type: 'fibra' | 'tela' | 'mosaico' | 'vinil' | 'alvenaria';
  installation: 'encastrada' | 'sobre-solo';
  equipment: {
    electrolysisBrand: string;
    electrolysisModel: string;
    phDoserBrand: string;
    phDoserModel: string;
    chlorineDoserBrand: string;
    chlorineDoserModel: string;
    pumpBrand: string;
    pumpModel: string;
    filterBrand: string;
    filterModel: string;
    otherTreatment: string;
    treatmentType: string;
    heatPumpBrand: string;
    heatPumpModel: string;
    electricResistanceBrand: string;
    electricResistanceModel: string;
    otherHeating: string;
  };
}

export interface MeasurementTasks {
  skimmer: boolean;
  waterLine: boolean;
  vacuum: boolean;
  surfaceSkimming: boolean;
  brushing: boolean;
  robotCleaning: boolean;
  pumpPreFilter: boolean;
  chemicalAnalysis: boolean;
  waterLevelCheck: boolean;
  leakInspection: boolean;
  equipmentNoiseCheck: boolean;
  lightCheck: boolean;
  timerAdjustment: boolean;
  saltCellCleaning: boolean;
  coverOperation: boolean;
  filterWash: boolean;
  filterRinse: boolean;
  phProbeCalibration: boolean;
  orpProbeCalibration: boolean;
  aiOperationalAnalysis: boolean;
}

export interface ProductAdded {
  name: string;
  quantity: number;
  unit: string;
}

export interface Measurement {
  id: string;
  poolId: string;
  date: string;
  treatmentIntensity: TreatmentIntensity;
  ph: number;
  cloro: number;
  cloroLivre: number;
  alcalinidade: number;
  acidoCianurico: number;
  durezaCalcica: number;
  fosfatos: number;
  sal?: number;
  temperatura: number;
  orp?: number;
  notes: string;
  malfunctions?: string;
  malfunctionStatus?: 'pendente' | 'resolvido';
  observations?: string; // Sugestões profissionais ao cliente
  internalAlerts?: string; // Alertas privados do técnico
  alertStatus?: 'pendente' | 'resolvido';
  paymentInfo?: {
    amount: number;
    referenceMonth: string;
  };
  productsAdded?: ProductAdded[];
  tasks?: MeasurementTasks;
  aiRecommendation?: string;
  isCompleted: boolean;
  photos?: string[]; 
  videos?: string[]; 
}

export type BudgetItemCategory = 'serviço' | 'equipamento';

export interface BudgetItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
  unit: string;
  category: BudgetItemCategory;
}

export interface Budget {
  id: string;
  customerId: string;
  date: string;
  items: BudgetItem[];
  total: number;
  vatRegime: '23' | '13' | '6' | 'isento';
  paymentMethod: string;
  validityDays: number;
  status: 'pendente' | 'aprovado' | 'rejeitado';
  notes: string;
}

export interface DocumentCustomization {
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  layout: 'standard' | 'modern' | 'minimal';
  companyName: string;
  companyNif: string;
  companyPhone: string;
  companyEmail: string;
  companyAddress: string;
  technicianName?: string;
  technicianLicense?: string;
}

export interface AppSettings {
  language: 'pt' | 'en' | 'es' | 'fr';
  accessKey: string;
  saveToCloud: boolean;
  employeeTaskSharingKey: string;
  budgetCustomization: DocumentCustomization;
  reportCustomization: DocumentCustomization;
}

export type View = 'dashboard' | 'customers' | 'calculator' | 'ai-expert' | 'history' | 'record-service' | 'budgets' | 'schedule' | 'finance' | 'alerts' | 'malfunctions' | 'gallery' | 'chemical-balance' | 'settings';
