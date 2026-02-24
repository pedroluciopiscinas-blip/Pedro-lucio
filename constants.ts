import { DocumentCustomization, AppSettings } from './types';

export const DEFAULT_CUSTOMIZATION: DocumentCustomization = {
  primaryColor: '#1e3a8a',
  secondaryColor: '#f97316',
  layout: 'standard',
  companyName: 'Pedro Lúcio Piscinas',
  companyNif: '245 000 000',
  companyPhone: '939 431 262',
  companyEmail: 'pedroluciopiscinas@gmail.com',
  companyAddress: 'Porto, Portugal',
  technicianName: 'Pedro Lúcio',
  technicianLicense: 'LP-2024-001',
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'pt',
  accessKey: '',
  saveToCloud: false,
  employeeTaskSharingKey: '',
  budgetCustomization: { ...DEFAULT_CUSTOMIZATION },
  reportCustomization: { ...DEFAULT_CUSTOMIZATION },
};
