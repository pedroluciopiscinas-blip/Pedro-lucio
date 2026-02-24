
import React, { useMemo, useState, useEffect } from 'react';
import { Customer, Measurement, ProductAdded } from '../types';
import { 
  FlaskConical, 
  Package, 
  Euro, 
  Search, 
  Calendar, 
  ArrowRight, 
  TrendingUp,
  BarChart3,
  Users,
  BoxSelect,
  AlertTriangle,
  Archive,
  TrendingDown,
  Info,
  X,
  Clock,
  Waves,
  ChevronRight,
  Activity,
  History,
  ArrowUpRight,
  Target,
  LayoutGrid,
  List as ListIcon,
  PieChart,
  Settings as SettingsIcon,
  Save,
  RotateCcw,
  Scale,
  Droplets,
  ShoppingCart,
  Layers,
  Zap,
  Filter,
  ArrowLeftRight,
  Dna
} from 'lucide-react';

interface Props {
  customers: Customer[];
  measurements: Measurement[];
}

type ViewMode = 'cards' | 'list' | 'finance';
type CategoryFilter = 'all' | 'solid' | 'liquid' | 'unit';

const PRODUCT_CONFIG: Record<string, { unit: string, packLabel: string, category: CategoryFilter }> = {
  'Redutor de pH (Líquido)': { unit: 'L', packLabel: 'Bidão', category: 'liquid' },
  'Redutor de pH (Sólido)': { unit: 'g', packLabel: 'Saco', category: 'solid' },
  'Elevador de pH (Sólido)': { unit: 'g', packLabel: 'Saco', category: 'solid' },
  'Incrementador de pH': { unit: 'g', packLabel: 'Saco', category: 'solid' },
  'Pastilhas de Cloro': { unit: 'un', packLabel: 'Balde', category: 'unit' },
  'Pastilhas 5 Ações': { unit: 'un', packLabel: 'Balde', category: 'unit' },
  'Cloro Choque': { unit: 'g', packLabel: 'Balde', category: 'solid' },
  'Cloro Shock': { unit: 'g', packLabel: 'Balde', category: 'solid' },
  'Bromo': { unit: 'g', packLabel: 'Balde', category: 'solid' },
  'Oxigénio Ativo': { unit: 'ml', packLabel: 'Embalagem', category: 'liquid' },
  'Sal': { unit: 'kg', packLabel: 'Saco', category: 'solid' },
  'Antialgas': { unit: 'ml', packLabel: 'Garrafa', category: 'liquid' },
  'Algicida Choque': { unit: 'ml', packLabel: 'Garrafa', category: 'liquid' },
  'Floculante': { unit: 'ml', packLabel: 'Garrafa', category: 'liquid' },
  'Clarificante': { unit: 'ml', packLabel: 'Garrafa', category: 'liquid' },
  'Limpa Bordas': { unit: 'ml', packLabel: 'Embalagem', category: 'liquid' },
  'Sequestrante Metais': { unit: 'ml', packLabel: 'Embalagem', category: 'liquid' },
  'Estabilizador Cloro': { unit: 'g', packLabel: 'Saco', category: 'solid' },
  'Bicarbonato de Sódio': { unit: 'g', packLabel: 'Saco', category: 'solid' },
  'Areia Filtro': { unit: 'kg', packLabel: 'Saco', category: 'solid' },
  'Vidro Filtrante': { unit: 'kg', packLabel: 'Saco', category: 'solid' },
  'Bidão 25L pH-': { unit: 'un', packLabel: 'Bidão', category: 'unit' },
  'Bidão 25L pH+': { unit: 'un', packLabel: 'Bidão', category: 'unit' },
  'Bidão 25L Hipoclorito': { unit: 'un', packLabel: 'Bidão', category: 'unit' },
};

const DEFAULT_PACKS: Record<string, { price: number, size: number, unit: string, weightPerUnit?: number }> = {
  'Redutor de pH (Líquido)': { price: 38.50, size: 25, unit: 'L' },
  'Redutor de pH (Sólido)': { price: 42.00, size: 25, unit: 'kg' },
  'Elevador de pH (Sólido)': { price: 48.00, size: 25, unit: 'kg' },
  'Incrementador de pH': { price: 48.00, size: 25, unit: 'kg' },
  'Pastilhas de Cloro': { price: 46.50, size: 5, unit: 'kg', weightPerUnit: 200 },
  'Pastilhas 5 Ações': { price: 52.00, size: 5, unit: 'kg', weightPerUnit: 200 },
  'Cloro Choque': { price: 58.00, size: 5, unit: 'kg' },
  'Cloro Shock': { price: 58.00, size: 5, unit: 'kg' },
  'Bromo': { price: 85.00, size: 5, unit: 'kg' },
  'Oxigénio Ativo': { price: 45.00, size: 20, unit: 'L' },
  'Sal': { price: 14.50, size: 25, unit: 'kg' },
  'Antialgas': { price: 22.00, size: 5, unit: 'L' },
  'Algicida Choque': { price: 28.50, size: 5, unit: 'L' },
  'Floculante': { price: 18.00, size: 5, unit: 'L' },
  'Clarificante': { price: 19.50, size: 5, unit: 'L' },
  'Limpa Bordas': { price: 12.00, size: 1, unit: 'L' },
  'Sequestrante Metais': { price: 24.00, size: 1, unit: 'L' },
  'Estabilizador Cloro': { price: 35.00, size: 5, unit: 'kg' },
  'Bicarbonato de Sódio': { price: 32.00, size: 25, unit: 'kg' },
  'Areia Filtro': { price: 12.00, size: 25, unit: 'kg' },
  'Vidro Filtrante': { price: 28.50, size: 20, unit: 'kg' },
  'Bidão 25L pH-': { price: 38.50, size: 1, unit: 'un' },
  'Bidão 25L pH+': { price: 42.00, size: 1, unit: 'un' },
  'Bidão 25L Hipoclorito': { price: 35.00, size: 1, unit: 'un' },
};

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

export const ChemicalBalanceView: React.FC<Props> = ({ customers, measurements }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedChemical, setSelectedChemical] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [isPriceSettingsOpen, setIsPriceSettingsOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<CategoryFilter>('all');
  
  const [productPacks, setProductPacks] = useState<Record<string, { price: number, size: number, unit: string, weightPerUnit?: number }>>(() => {
    const saved = localStorage.getItem('pool_product_packs_v3');
    if (saved) return JSON.parse(saved);
    
    return Object.keys(PRODUCT_CONFIG).reduce<Record<string, { price: number, size: number, unit: string, weightPerUnit?: number }>>((acc, name) => {
      const defaultData = DEFAULT_PACKS[name] || { price: 0, size: 1, unit: PRODUCT_CONFIG[name].unit };
      return {
        ...acc,
        [name]: {
          price: defaultData.price,
          size: defaultData.size,
          unit: defaultData.unit,
          weightPerUnit: defaultData.weightPerUnit
        }
      };
    }, {});
  });

  const productPrices = useMemo(() => {
    const prices: Record<string, number> = {};
    Object.entries(productPacks).forEach(([name, p]) => {
      const pack = p as { price: number, size: number, unit: string, weightPerUnit?: number };
      const config = PRODUCT_CONFIG[name];
      let finalUnitPrice = 0;

      if (config.unit === 'un' && pack.unit !== 'un' && pack.weightPerUnit) {
        const packSizeInGrams = pack.unit === 'kg' ? pack.size * 1000 : pack.size;
        const pricePerGram = packSizeInGrams > 0 ? pack.price / packSizeInGrams : 0;
        finalUnitPrice = pricePerGram * pack.weightPerUnit;
      } else {
        let multiplier = 1;
        if (pack.unit === 'kg' && config.unit === 'g') multiplier = 1000;
        if (pack.unit === 'g' && config.unit === 'kg') multiplier = 0.001;
        if (pack.unit === 'L' && config.unit === 'ml') multiplier = 1000;
        if (pack.unit === 'ml' && config.unit === 'L') multiplier = 0.001;
        finalUnitPrice = pack.size > 0 ? pack.price / (pack.size * multiplier) : 0;
      }

      prices[name] = finalUnitPrice;
    });
    return prices;
  }, [productPacks]);

  useEffect(() => {
    localStorage.setItem('pool_product_packs_v3', JSON.stringify(productPacks));
    localStorage.setItem('pool_product_prices', JSON.stringify(productPrices));
  }, [productPacks, productPrices]);

  const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  const globalStats = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const totals: Record<string, { quantity: number, unit: string, cost: number, count: number }> = {};
    let totalCost = 0;

    measurements.forEach(m => {
      const mDate = new Date(m.date);
      if (mDate.getMonth() === selectedMonth && mDate.getFullYear() === currentYear && m.productsAdded) {
        m.productsAdded.forEach(p => {
          if (!totals[p.name]) {
            totals[p.name] = { quantity: 0, unit: p.unit, cost: 0, count: 0 };
          }
          totals[p.name].quantity += p.quantity;
          totals[p.name].count += 1;
          const price = productPrices[p.name] || 0;
          const itemCost = p.quantity * price;
          totals[p.name].cost += itemCost;
          totalCost += itemCost;
        });
      }
    });

    return { totals: Object.entries(totals), totalCost };
  }, [measurements, selectedMonth, productPrices]);

  const handleUpdatePack = (name: string, field: string, value: any) => {
    setProductPacks(prev => {
      const current = prev[name];
      let newSize = current.size;

      if (field === 'unit' && value !== current.unit) {
        if ((current.unit === 'g' && value === 'kg') || (current.unit === 'ml' && value === 'L')) {
          newSize = current.size / 1000;
        } else if ((current.unit === 'kg' && value === 'g') || (current.unit === 'L' && value === 'ml')) {
          newSize = current.size * 1000;
        }
      }

      return {
        ...prev,
        [name]: { 
          ...current, 
          [field]: value,
          size: field === 'unit' ? newSize : (field === 'size' ? value : current.size)
        }
      };
    });
  };

  const filteredModalProducts = Object.entries(productPacks).filter(([name]) => {
    const config = PRODUCT_CONFIG[name];
    if (modalCategory !== 'all' && config.category !== modalCategory) return false;
    return true;
  });

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-24">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-10 rounded-[48px] shadow-sm border border-gray-100">
        <div className="flex items-center gap-5">
           <div className="bg-blue-600 p-4 rounded-3xl text-white shadow-xl shadow-blue-600/20"><FlaskConical size={32} /></div>
           <div>
              <h2 className="text-4xl font-black text-blue-900 tracking-tighter uppercase italic">Logística de <span className="text-orange-500">Químicos</span></h2>
              <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1 italic">Gestão de Stocks e Conversão de Unidades</p>
           </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
           <div className="flex bg-gray-100 p-1 rounded-2xl">
              <button onClick={() => setViewMode('cards')} className={`p-3 rounded-xl transition-all ${viewMode === 'cards' ? 'bg-white text-blue-900 shadow-sm' : 'text-gray-400 hover:text-blue-600'}`} title="Vista Cards"><LayoutGrid size={18}/></button>
              <button onClick={() => setViewMode('list')} className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white text-blue-900 shadow-sm' : 'text-gray-400 hover:text-blue-600'}`} title="Vista Tabela"><ListIcon size={18}/></button>
              <button onClick={() => setViewMode('finance')} className={`p-3 rounded-xl transition-all ${viewMode === 'finance' ? 'bg-white text-blue-900 shadow-sm' : 'text-gray-400 hover:text-blue-600'}`} title="Análise Financeira"><PieChart size={18}/></button>
           </div>
           
           <button 
            onClick={() => setIsPriceSettingsOpen(true)} 
            className="p-4 bg-orange-50 text-orange-600 rounded-2xl hover:bg-orange-500 hover:text-white transition-all shadow-sm border border-orange-100 flex items-center gap-3 active:scale-95"
           >
              <ShoppingCart size={20} />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Preços Fornecedor</span>
           </button>

           <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-100">
              <Calendar size={18} className="text-blue-500 ml-3" />
              <select className="bg-transparent border-none outline-none font-black text-xs uppercase text-blue-900 pr-4" value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))}>
                 {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
              </select>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <section className="bg-white p-10 rounded-[60px] shadow-xl border border-blue-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none rotate-12"><BarChart3 size={180} /></div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 relative z-10">
               <div>
                  <h3 className="text-2xl font-black text-blue-900 uppercase italic leading-none">Balanço do Período</h3>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1 italic">Custos convertidos automaticamente por unidade/peso</p>
               </div>
               <div className="bg-blue-900 p-8 rounded-[40px] text-white shadow-2xl min-w-[240px] border-b-8 border-blue-950">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Investimento Químico</p>
                  <div className="flex items-center gap-3">
                     <span className="text-4xl font-black italic tracking-tighter">{formatCurrency(globalStats.totalCost)}</span>
                  </div>
               </div>
            </div>

            {viewMode === 'cards' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 relative z-10">
                 {globalStats.totals.map(([name, data]) => {
                   const config = PRODUCT_CONFIG[name];
                   const isSmallUnit = config.unit === 'g' || config.unit === 'ml';
                   const displayUnitPrice = isSmallUnit ? (productPrices[name] || 0) * 100 : (productPrices[name] || 0);
                   const displayLabel = isSmallUnit ? `100${config.unit}` : config.unit;

                   return (
                     <div key={name} className="bg-gray-50 p-6 rounded-[32px] border border-gray-100 group hover:border-blue-300 hover:bg-white hover:shadow-lg transition-all text-left relative overflow-hidden">
                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 truncate">{name}</p>
                        <div className="flex items-end justify-between">
                           <p className="text-2xl font-black text-blue-900 italic leading-none">{data.quantity.toFixed(1)}<span className="text-xs ml-1 text-blue-400">{data.unit}</span></p>
                           <div className="text-right">
                              <p className="text-[10px] font-bold text-orange-500">{formatCurrency(data.cost)}</p>
                              <p className="text-[7px] font-black text-gray-300 uppercase">Ref: {formatCurrency(displayUnitPrice)}/{displayLabel}</p>
                           </div>
                        </div>
                     </div>
                   );
                 })}
              </div>
            )}

            {viewMode === 'list' && (
              <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 relative z-10">
                 <table className="w-full text-left">
                    <thead>
                       <tr className="bg-gray-50 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                          <th className="px-6 py-4">Produto</th>
                          <th className="px-6 py-4 text-center">Quantidade</th>
                          <th className="px-6 py-4 text-center">Preço Ref.</th>
                          <th className="px-6 py-4 text-right">Custo Total</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                       {globalStats.totals.map(([name, data]) => {
                          const config = PRODUCT_CONFIG[name];
                          const isSmallUnit = config.unit === 'g' || config.unit === 'ml';
                          const displayUnitPrice = isSmallUnit ? (productPrices[name] || 0) * 100 : (productPrices[name] || 0);
                          const displayLabel = isSmallUnit ? `por 100${config.unit}` : `por ${config.unit}`;

                          return (
                            <tr key={name} className="hover:bg-blue-50 transition-colors">
                               <td className="px-6 py-4 text-xs font-black text-blue-900 uppercase italic">{name}</td>
                               <td className="px-6 py-4 text-center text-xs font-bold text-gray-600">{data.quantity.toFixed(1)} {data.unit}</td>
                               <td className="px-6 py-4 text-center">
                                  <p className="text-xs font-bold text-blue-500">{formatCurrency(displayUnitPrice)}</p>
                                  <p className="text-[7px] font-black text-gray-300 uppercase">{displayLabel}</p>
                               </td>
                               <td className="px-6 py-4 text-right text-xs font-black text-orange-500">{formatCurrency(data.cost)}</td>
                            </tr>
                          );
                       })}
                    </tbody>
                 </table>
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <div className="bg-orange-500 p-10 rounded-[48px] text-white shadow-xl relative overflow-hidden group">
              <Dna size={120} className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-125 transition-transform" />
              <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-4">Escala de Cálculo</h4>
              <p className="text-lg font-bold italic leading-relaxed">"O sistema exibe o custo por 100g ou 100ml para facilitar a sua leitura comercial, mas debita cada grama aplicada com precisão absoluta."</p>
           </div>
        </div>
      </div>

      {isPriceSettingsOpen && (
        <div className="fixed inset-0 z-[150] bg-blue-950/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-500">
           <div className="bg-white w-full max-w-6xl h-[95vh] rounded-[64px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-500">
              <header className="p-10 bg-gray-50/50 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                 <div className="flex items-center gap-5">
                    <div className="bg-orange-500 p-4 rounded-3xl text-white shadow-xl"><ShoppingCart size={28} /></div>
                    <div>
                       <h3 className="text-3xl font-black text-blue-900 uppercase italic tracking-tighter leading-none">Preços de Fornecedor</h3>
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Defina o valor de compra. Os custos unitários são normalizados para 100g/100ml.</p>
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-3 bg-white p-2 rounded-[28px] shadow-inner border border-gray-100">
                    <button onClick={() => setModalCategory('all')} className={`px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase transition-all ${modalCategory === 'all' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-blue-600'}`}>Tudo</button>
                    <button onClick={() => setModalCategory('solid')} className={`px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase transition-all ${modalCategory === 'solid' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-blue-600'}`}>Sólidos</button>
                    <button onClick={() => setModalCategory('liquid')} className={`px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase transition-all ${modalCategory === 'liquid' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-blue-600'}`}>Líquidos</button>
                    <button onClick={() => setModalCategory('unit')} className={`px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase transition-all ${modalCategory === 'unit' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-blue-600'}`}>Unidades</button>
                 </div>

                 <button onClick={() => setIsPriceSettingsOpen(false)} className="absolute md:relative top-8 right-8 md:top-0 md:right-0 p-4 bg-white text-gray-300 hover:text-red-500 rounded-2xl border transition-all shadow-sm"><X size={24}/></button>
              </header>

              <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar bg-white">
                 <div className="grid grid-cols-1 gap-6">
                    <div className="hidden lg:grid grid-cols-12 gap-6 px-10 mb-2 text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                       <div className="col-span-3">Produto</div>
                       <div className="col-span-2 text-center">Preço Compra</div>
                       <div className="col-span-3 text-center">Embalagem (Compra)</div>
                       <div className="col-span-2 text-center">Equivalência (Dose)</div>
                       <div className="col-span-2 text-right">Custo Normalizado</div>
                    </div>

                    {filteredModalProducts.map(([name, p]) => {
                      const pack = p as { price: number, size: number, unit: string, weightPerUnit?: number };
                      const config = PRODUCT_CONFIG[name];
                      const baseUnitPrice = productPrices[name] || 0;
                      const isSmallUnit = config.unit === 'g' || config.unit === 'ml';
                      const displayUnitPrice = isSmallUnit ? baseUnitPrice * 100 : baseUnitPrice;
                      const displayLabel = isSmallUnit ? `por 100${config.unit}` : `por ${config.unit}`;
                      const needsEquivalence = config.unit === 'un' && ['Pastilhas de Cloro', 'Pastilhas 5 Ações'].includes(name);
                      
                      return (
                        <div key={name} className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 bg-gray-50/50 p-6 rounded-[40px] border border-transparent hover:border-orange-200 hover:bg-white transition-all group">
                           <div className="col-span-3 flex items-center gap-4">
                              <div className={`p-3 rounded-2xl shadow-sm transition-all ${config.category === 'liquid' ? 'bg-blue-50 text-blue-600' : config.category === 'solid' ? 'bg-orange-50 text-orange-600' : 'bg-gray-100 text-gray-600'}`}>
                                 {config.category === 'liquid' ? <Droplets size={20} /> : config.category === 'solid' ? <Scale size={20} /> : <Package size={20} />}
                              </div>
                              <div>
                                 <p className="text-sm font-black text-blue-900 uppercase italic truncate">{name}</p>
                                 <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Aplica em: {config.unit}</p>
                              </div>
                           </div>

                           <div className="col-span-2">
                              <div className="relative">
                                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-black text-xs">€</span>
                                 <input 
                                   type="number" 
                                   step="0.01" 
                                   className="w-full pl-8 pr-4 py-4 bg-white border-2 border-transparent group-hover:border-gray-200 focus:border-orange-500 rounded-2xl font-black text-blue-900 text-base outline-none transition-all shadow-inner" 
                                   value={pack.price || ''} 
                                   placeholder="0.00"
                                   onChange={(e) => handleUpdatePack(name, 'price', parseFloat(e.target.value) || 0)}
                                 />
                              </div>
                           </div>

                           <div className="col-span-3">
                              <div className="flex items-center gap-2">
                                 <input 
                                   type="number" 
                                   step="0.001" 
                                   className="w-full pr-4 pl-4 py-4 bg-white border-2 border-transparent group-hover:border-gray-200 focus:border-orange-500 rounded-2xl font-black text-blue-900 text-base outline-none transition-all shadow-inner" 
                                   value={pack.size || ''} 
                                   placeholder="Qtd"
                                   onChange={(e) => handleUpdatePack(name, 'size', parseFloat(e.target.value) || 0)}
                                 />
                                 
                                 <div className="flex bg-gray-100 p-1 rounded-xl shadow-inner border border-gray-200">
                                    {config.category === 'solid' || needsEquivalence ? (
                                       <>
                                          <button onClick={() => handleUpdatePack(name, 'unit', 'g')} className={`px-2 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${pack.unit === 'g' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-blue-500'}`}>g</button>
                                          <button onClick={() => handleUpdatePack(name, 'unit', 'kg')} className={`px-2 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${pack.unit === 'kg' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-blue-500'}`}>kg</button>
                                       </>
                                    ) : config.category === 'liquid' ? (
                                       <>
                                          <button onClick={() => handleUpdatePack(name, 'unit', 'ml')} className={`px-2 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${pack.unit === 'ml' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-blue-500'}`}>ml</button>
                                          <button onClick={() => handleUpdatePack(name, 'unit', 'L')} className={`px-2 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${pack.unit === 'L' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-blue-500'}`}>L</button>
                                       </>
                                    ) : (
                                       <div className="px-3 py-1.5 text-[10px] font-black text-gray-400 uppercase">un</div>
                                    )}
                                 </div>
                              </div>
                           </div>

                           <div className="col-span-2">
                              {needsEquivalence ? (
                                <div className="space-y-1">
                                   <div className="relative group/eq">
                                      <input 
                                        type="number" 
                                        className="w-full pr-8 pl-4 py-4 bg-orange-50 border-2 border-orange-100 focus:border-orange-500 rounded-2xl font-black text-blue-900 text-xs outline-none transition-all shadow-inner" 
                                        value={pack.weightPerUnit || 0}
                                        placeholder="Peso (g)"
                                        onChange={(e) => handleUpdatePack(name, 'weightPerUnit', parseFloat(e.target.value) || 0)}
                                      />
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-orange-600">g/un</span>
                                   </div>
                                   <div className="flex gap-1 justify-center">
                                      <button onClick={() => handleUpdatePack(name, 'weightPerUnit', 200)} className="text-[7px] font-black uppercase bg-gray-100 px-2 py-0.5 rounded hover:bg-orange-500 hover:text-white">200g</button>
                                      <button onClick={() => handleUpdatePack(name, 'weightPerUnit', 250)} className="text-[7px] font-black uppercase bg-gray-100 px-2 py-0.5 rounded hover:bg-orange-500 hover:text-white">250g</button>
                                   </div>
                                </div>
                              ) : (
                                <div className="text-center">
                                   <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest italic">N/A</p>
                                </div>
                              )}
                           </div>

                           <div className="col-span-2 text-right">
                              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">{displayLabel}</p>
                              <p className="text-lg font-black text-blue-900 italic leading-none">{formatCurrency(displayUnitPrice)}</p>
                              {isSmallUnit && (
                                <p className="text-[7px] font-bold text-orange-500 uppercase mt-1">Escala x100</p>
                              )}
                           </div>
                        </div>
                      );
                    })}
                 </div>
              </div>

              <footer className="p-10 bg-blue-900 text-white flex flex-col md:flex-row justify-between items-center gap-6">
                 <div className="flex items-center gap-4">
                    <div className="bg-orange-500 p-3 rounded-2xl"><Dna size={20} /></div>
                    <p className="text-[11px] font-bold italic opacity-80 max-w-xl">
                       Normalizámos a escala de preços para 100g ou 100ml para que possa ver valores reais em vez de zeros. Os cálculos na piscina mantêm precisão grama a grama.
                    </p>
                 </div>
                 <button onClick={() => setIsPriceSettingsOpen(false)} className="w-full md:w-auto bg-orange-500 text-white px-12 py-5 rounded-[28px] font-black uppercase text-xs tracking-widest shadow-xl hover:scale-105 hover:bg-orange-600 transition-all active:scale-95 flex items-center justify-center gap-3">
                    <Save size={18} /> Validar Tabela de Custos
                 </button>
              </footer>
           </div>
        </div>
      )}
    </div>
  );
};
