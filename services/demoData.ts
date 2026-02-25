
import { Customer, Measurement, Pool } from '../types';

export const generateDemoData = () => {
  const customers: Customer[] = [
    {
      id: 'demo-1',
      name: 'João Silva',
      phone: '912 345 678',
      address: 'Rua da Boavista, 123, Porto',
      nif: '123456789',
      email: 'joao.silva@email.com',
      customerType: 'manutenção',
      maintenanceFrequency: 'semanal',
      maintenanceDay: new Date().getDay() || 7,
      maintenanceStartDate: '2024-01-01',
      monthlyFee: 85,
      billingDay: 1,
      paymentStatus: 'pago',
      pools: [
        {
          id: 'pool-1',
          name: 'Piscina Principal',
          volume: 45000,
          type: 'alvenaria',
          installation: 'encastrada',
          equipment: {
            treatmentType: 'Sal',
            electrolysisBrand: 'Zodiac',
            electrolysisModel: 'Ei2 Expert',
            phDoserBrand: 'AstralPool',
            phDoserModel: 'Micro pH',
            chlorineDoserBrand: '',
            chlorineDoserModel: '',
            pumpBrand: 'AstralPool',
            pumpModel: 'Sena 1CV',
            filterBrand: 'AstralPool',
            filterModel: 'Aster 600',
            otherTreatment: '',
            heatPumpBrand: 'Fairland',
            heatPumpModel: 'Comfortline Inverter',
            electricResistanceBrand: '',
            electricResistanceModel: '',
            otherHeating: ''
          }
        }
      ]
    },
    {
      id: 'demo-2',
      name: 'Maria Santos',
      phone: '934 567 890',
      address: 'Avenida da Liberdade, 45, Lisboa',
      nif: '987654321',
      email: 'maria.santos@email.com',
      customerType: 'manutenção',
      maintenanceFrequency: 'quinzenal',
      maintenanceDay: (new Date().getDay() + 1) % 7 || 7,
      maintenanceStartDate: '2024-02-15',
      monthlyFee: 60,
      billingDay: 5,
      paymentStatus: 'pendente',
      pools: [
        {
          id: 'pool-2',
          name: 'Piscina Jardim',
          volume: 28000,
          type: 'fibra',
          installation: 'encastrada',
          equipment: {
            treatmentType: 'Cloro',
            electrolysisBrand: '',
            electrolysisModel: '',
            phDoserBrand: '',
            phDoserModel: '',
            chlorineDoserBrand: '',
            chlorineDoserModel: '',
            pumpBrand: 'Espa',
            pumpModel: 'Silen S 0.75CV',
            filterBrand: 'Espa',
            filterModel: 'Libra 500',
            otherTreatment: 'Doseador de Pastilhas',
            heatPumpBrand: '',
            heatPumpModel: '',
            electricResistanceBrand: '',
            electricResistanceModel: '',
            otherHeating: ''
          }
        }
      ]
    },
    {
      id: 'demo-3',
      name: 'Condomínio Sol e Mar',
      phone: '210 987 654',
      address: 'Rua das Flores, 88, Cascais',
      nif: '500123456',
      email: 'gerencia@solemar.pt',
      customerType: 'manutenção',
      maintenanceFrequency: 'semanal',
      maintenanceDay: new Date().getDay() || 7,
      maintenanceStartDate: '2023-11-20',
      monthlyFee: 250,
      billingDay: 1,
      paymentStatus: 'pago',
      pools: [
        {
          id: 'pool-3',
          name: 'Piscina Olímpica',
          volume: 120000,
          type: 'alvenaria',
          installation: 'encastrada',
          equipment: {
            treatmentType: 'Cloro',
            electrolysisBrand: '',
            electrolysisModel: '',
            phDoserBrand: 'Seko',
            phDoserModel: 'Kompact',
            chlorineDoserBrand: 'Seko',
            chlorineDoserModel: 'Kompact Cl',
            pumpBrand: 'Kripsol',
            pumpModel: 'KSE 2CV',
            filterBrand: 'Kripsol',
            filterModel: 'Artik 900',
            otherTreatment: 'Hipoclorito Líquido',
            heatPumpBrand: 'Zodiac',
            heatPumpModel: 'Z700',
            electricResistanceBrand: '',
            electricResistanceModel: '',
            otherHeating: ''
          }
        }
      ]
    }
  ];

  const measurements: Measurement[] = [
    {
      id: 'm-demo-1',
      poolId: 'pool-1',
      date: new Date().toISOString(),
      treatmentIntensity: 'rotina',
      ph: 7.4,
      cloro: 2.5,
      cloroLivre: 1.8,
      alcalinidade: 110,
      acidoCianurico: 45,
      durezaCalcica: 280,
      fosfatos: 0,
      sal: 5.2,
      temperatura: 26,
      orp: 710,
      notes: 'Piscina em excelentes condições.',
      malfunctions: '',
      observations: 'Tudo operacional.',
      internalAlerts: 'Verificar areia do filtro na próxima visita.',
      productsAdded: [
        { name: 'Sal', quantity: 25, unit: 'kg' },
        { name: 'Antialgas', quantity: 250, unit: 'ml' }
      ],
      tasks: {
        skimmer: true, waterLine: true, vacuum: true, surfaceSkimming: true, brushing: true, robotCleaning: false, pumpPreFilter: true,
        filterWash: true, filterRinse: true, chemicalAnalysis: true, waterLevelCheck: true, leakInspection: true, equipmentNoiseCheck: true,
        lightCheck: true, timerAdjustment: true, saltCellCleaning: false, coverOperation: false, phProbeCalibration: false, orpProbeCalibration: false,
        aiOperationalAnalysis: true
      },
      aiRecommendation: 'Os níveis estão ideais. Continue com a manutenção de rotina.',
      isCompleted: true,
      photos: [],
      videos: []
    },
    {
      id: 'm-demo-2',
      poolId: 'pool-2',
      date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      treatmentIntensity: 'choque',
      ph: 7.8,
      cloro: 5.0,
      cloroLivre: 4.2,
      alcalinidade: 90,
      acidoCianurico: 30,
      durezaCalcica: 200,
      fosfatos: 200,
      sal: 0,
      temperatura: 22,
      orp: 620,
      notes: 'Água ligeiramente turva.',
      malfunctions: 'Lâmpada do projetor fundida.',
      observations: 'Necessário substituir lâmpada.',
      internalAlerts: 'Levar lâmpada LED 12V na próxima visita.',
      productsAdded: [
        { name: 'Redutor de pH (Líquido)', quantity: 2, unit: 'L' },
        { name: 'Cloro Choque', quantity: 500, unit: 'g' },
        { name: 'Floculante', quantity: 200, unit: 'ml' }
      ],
      tasks: {
        skimmer: true, waterLine: true, vacuum: false, surfaceSkimming: true, brushing: true, robotCleaning: false, pumpPreFilter: true,
        filterWash: true, filterRinse: true, chemicalAnalysis: true, waterLevelCheck: true, leakInspection: true, equipmentNoiseCheck: true,
        lightCheck: true, timerAdjustment: false, saltCellCleaning: false, coverOperation: false, phProbeCalibration: false, orpProbeCalibration: false,
        aiOperationalAnalysis: true
      },
      aiRecommendation: 'Tratamento de choque realizado para combater a turvação. Aguardar 24h para nova análise.',
      isCompleted: true,
      photos: [],
      videos: []
    }
  ];

  return { customers, measurements };
};
