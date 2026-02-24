
import React, { useState, useMemo } from 'react';
import { Customer, Pool } from '../types';
import { 
  Calculator, 
  Beaker, 
  Info, 
  Check, 
  Box, 
  Waves, 
  Zap, 
  Thermometer, 
  Droplets, 
  Scale, 
  AlertTriangle,
  ArrowRight,
  Clipboard,
  Share2,
  ChevronRight,
  Sparkles,
  FlaskConical
} from 'lucide-react';

interface Props {
  customers: Customer[];
}

interface CalcParams {
  ph: number;
  cloro: number;
  alcalinidade: number;
  cianurico: number;
  dureza: number;
  temperatura: number;
  sal: number;
}

export const ChemicalCalculator: React.FC<Props> = ({ customers }) => {
  const [selectedPool, setSelectedPool] = useState<Pool | null>(null);
  const [manualVolume, setManualVolume] = useState<number>(25);
  
  const [params, setParams] = useState<CalcParams>({
    ph: 7.2,
    cloro: 1.0,
    alcalinidade: 80,
    cianurico: 30,
    dureza: 200,
    temperatura: 24,
    sal: 4.5
  });

  const volume = useMemo(() => {
    if (selectedPool) return selectedPool.volume / 1000;
    return manualVolume;
  }, [selectedPool, manualVolume]);

  const results = useMemo(() => {
    if (volume <= 0) return [];
    const res = [];

    // Lógica Profissional de Dosagem
    // pH: Meta 7.4
    if (params.ph < 7.2) {
      const diff = 7.4 - params.ph;
      const amount = Math.round(volume * 10 * (diff / 0.2)); // ~10g/m3 para subir 0.2
      res.push({ category: 'pH', product: 'Elevador de pH (Barrilha)', amount: `${amount}g`, instruction: 'Diluir em balde antes de espalhar.' });
    } else if (params.ph > 7.6) {
      const diff = params.ph - 7.4;
      const amount = Math.round(volume * 15 * (diff / 0.2)); // ~15ml/m3 para baixar 0.2
      res.push({ category: 'pH', product: 'Redutor de pH Líquido', amount: `${amount}ml`, instruction: 'Adicionar com a filtração ligada.' });
    }

    // Alcalinidade: Meta 100ppm
    if (params.alcalinidade < 80) {
      const diff = 100 - params.alcalinidade;
      const amount = Math.round(volume * 17 * (diff / 10)); // ~17g/m3 para subir 10ppm
      res.push({ category: 'Alcalinidade', product: 'Bicarbonato de Sódio', amount: `${amount}g`, instruction: 'Fracionar a dosagem se for superior a 2kg.' });
    }

    // Cloro: Meta 3ppm
    if (params.cloro < 1.5) {
      const diff = 3.0 - params.cloro;
      const amount = Math.round(volume * 15 * (diff / 10)); // Cloro Choque 65% ~15g/m3 para 10ppm
      res.push({ category: 'Desinfeção', product: 'Cloro Choque (Granulado)', amount: `${amount}g`, instruction: 'Aplicar ao entardecer.' });
    }

    // Sal: Meta 5.0 g/L (Valor padrão para eletrolisadores)
    if (params.sal < 5.0) {
      const diff = 5.0 - params.sal;
      const amountKg = (diff * volume).toFixed(1);
      res.push({ 
        category: 'Tratamento Sal', 
        product: 'Sal Especial Piscinas', 
        amount: `${amountKg}kg`, 
        instruction: 'Espalhar diretamente na piscina com a bomba em recirculação.' 
      });
    }

    return res;
  }, [volume, params]);

  // Cálculo Simplificado de LSI (Langelier Saturation Index)
  const lsi = useMemo(() => {
    const fT = Math.log10(params.temperatura + 1) * 0.8; // Simplificado
    const fD = Math.log10(params.dureza) * 1.0;
    const fA = Math.log10(params.alcalinidade) * 1.0;
    const score = params.ph + fT + fD + fA - 12.1;
    return parseFloat(score.toFixed(2));
  }, [params]);

  const getLSIStatus = (val: number) => {
    if (val < -0.3) return { label: 'Corrosiva', color: 'text-red-500', bg: 'bg-red-50', desc: 'Risco de dano em metais e juntas.' };
    if (val > 0.3) return { label: 'Incrustante', color: 'text-orange-500', bg: 'bg-orange-50', desc: 'Risco de calcificação e filtros entupidos.' };
    return { label: 'Equilibrada', color: 'text-green-600', bg: 'bg-green-50', desc: 'Água ideal para banho e conservação.' };
  };

  const lsiStatus = getLSIStatus(lsi);

  const copyResults = () => {
    const text = `*Relatório de Dosagem Química*\n` +
      `Piscina: ${volume}m³\n\n` +
      `*Estado Atual:* pH ${params.ph} | Cloro ${params.cloro}ppm | Sal ${params.sal}g/L | LSI: ${lsi}\n\n` +
      `*Ações Necessárias:*\n` +
      results.map(r => `- ${r.product}: *${r.amount}*`).join('\n') +
      `\n\n_Gerado por PoolMaster Pro_`;
    
    navigator.clipboard.writeText(text);
    alert("Instruções copiadas para a área de transferência!");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-24 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-10 rounded-[48px] shadow-sm border border-gray-100">
        <div className="flex items-center gap-5">
          <div className="bg-blue-600 p-4 rounded-3xl text-white shadow-xl shadow-blue-600/20">
            <Calculator size={32} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-blue-900 tracking-tighter uppercase italic">Centro de <span className="text-orange-500">Dosagem</span></h2>
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1 italic">Cálculos de precisão laboratorial</p>
          </div>
        </div>
        
        <div className="flex bg-gray-100 p-1.5 rounded-2xl w-full md:w-auto">
          <button 
            onClick={() => { setSelectedPool(null); setManualVolume(25); }}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${!selectedPool ? 'bg-white text-blue-900 shadow-sm' : 'text-gray-400'}`}
          >
            Manual
          </button>
          <div className="w-px h-6 bg-gray-200 my-auto mx-1" />
          <select 
            className={`flex-1 md:flex-none px-4 py-3 bg-transparent outline-none text-[10px] font-black uppercase ${selectedPool ? 'text-blue-900' : 'text-gray-400'}`}
            onChange={(e) => {
              const [custId, poolId] = e.target.value.split(':');
              const pool = customers.find(c => c.id === custId)?.pools.find(p => p.id === poolId);
              setSelectedPool(pool || null);
            }}
          >
            <option value="">Escolher Ativo...</option>
            {customers.map(c => (
              <optgroup key={c.id} label={c.name}>
                {c.pools.map(p => <option key={p.id} value={`${c.id}:${p.id}`}>{p.name}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Painel de Inputs */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
            <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
              <Scale size={18} className="text-blue-600" />
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Volume de Trabalho</h3>
            </div>
            
            {!selectedPool ? (
              <div className="space-y-2">
                <input 
                  type="number" 
                  className="w-full p-6 bg-gray-50 rounded-[24px] text-3xl font-black text-blue-900 outline-none focus:ring-2 focus:ring-blue-100 transition-all text-center italic"
                  value={manualVolume}
                  onChange={e => setManualVolume(parseFloat(e.target.value) || 0)}
                />
                <p className="text-[9px] font-black text-center text-gray-300 uppercase tracking-widest">Metros Cúbicos (m³)</p>
              </div>
            ) : (
              <div className="bg-blue-50 p-6 rounded-[24px] border border-blue-100 text-center relative overflow-hidden group">
                <Waves size={60} className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-125 transition-transform" />
                <p className="text-5xl font-black text-blue-900 italic leading-none">{(selectedPool.volume/1000).toFixed(0)}</p>
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mt-2">m³ Detetados</p>
              </div>
            )}
          </section>

          <section className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
             <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                <Box size={18} className="text-orange-500" />
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Parâmetros Atuais</h3>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                <ParamInput label="pH" value={params.ph} step={0.1} icon={<Droplets size={12}/>} onChange={v => setParams({...params, ph: v})} />
                <ParamInput label="CL (ppm)" value={params.cloro} step={0.5} icon={<Zap size={12}/>} onChange={v => setParams({...params, cloro: v})} />
                <ParamInput label="ALC (ppm)" value={params.alcalinidade} step={10} icon={<Scale size={12}/>} onChange={v => setParams({...params, alcalinidade: v})} />
                <ParamInput label="Sal (g/L)" value={params.sal} step={0.1} icon={<FlaskConical size={12}/>} onChange={v => setParams({...params, sal: v})} />
                <ParamInput label="TEMP ºC" value={params.temperatura} step={1} icon={<Thermometer size={12}/>} onChange={v => setParams({...params, temperatura: v})} />
             </div>
          </section>
        </div>

        {/* Painel de Resultados */}
        <div className="lg:col-span-8 space-y-6">
          {/* LSI Dashboard */}
          <div className={`${lsiStatus.bg} p-10 rounded-[56px] border-2 border-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-10 transition-colors duration-500`}>
             <div className="space-y-2">
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-xl bg-white shadow-sm ${lsiStatus.color}`}><Waves size={24} /></div>
                   <h3 className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">Índice Langelier (LSI)</h3>
                </div>
                <p className={`text-6xl font-black italic tracking-tighter ${lsiStatus.color}`}>{lsi}</p>
                <div className="flex items-center gap-2">
                   <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full border border-current`}>{lsiStatus.label}</span>
                   {lsi !== 0 && <span className="text-[10px] font-bold text-gray-400 italic">Meta: 0.00</span>}
                </div>
             </div>
             
             <div className="max-w-xs text-center md:text-right">
                <p className="text-sm font-bold text-gray-600 leading-relaxed italic">"{lsiStatus.desc}"</p>
                <div className="mt-4 h-1.5 w-full bg-white rounded-full overflow-hidden flex shadow-inner">
                   <div className="h-full bg-red-400" style={{ width: '33%' }} />
                   <div className="h-full bg-green-500" style={{ width: '34%' }} />
                   <div className="h-full bg-orange-400" style={{ width: '33%' }} />
                </div>
                <div className="mt-2 flex justify-between px-1">
                   <span className="text-[8px] font-black text-gray-300 uppercase">CORROSIVA</span>
                   <span className="text-[8px] font-black text-gray-300 uppercase">EQUILIBRADA</span>
                   <span className="text-[8px] font-black text-gray-300 uppercase">INCRUSTANTE</span>
                </div>
             </div>
          </div>

          {/* Dosing Cards */}
          <div className="bg-white rounded-[56px] p-10 shadow-sm border border-gray-100 min-h-[400px]">
             <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-4">
                  <div className="bg-orange-500 p-3 rounded-2xl text-white shadow-lg"><Sparkles size={24} /></div>
                  <h3 className="text-2xl font-black text-blue-900 uppercase italic tracking-tighter">Plano de Ajuste</h3>
                </div>
                {results.length > 0 && (
                   <div className="flex gap-2">
                      <button onClick={copyResults} className="p-4 bg-gray-50 text-gray-400 hover:text-blue-600 rounded-2xl transition-all shadow-sm" title="Copiar Resultados"><Clipboard size={20}/></button>
                      <button onClick={copyResults} className="flex items-center gap-3 bg-blue-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-orange-500 transition-all"><Share2 size={18} /> Enviar p/ Cliente</button>
                   </div>
                )}
             </div>

             {results.length === 0 ? (
               <div className="py-24 text-center opacity-30 flex flex-col items-center">
                  <Waves size={80} className="text-green-500 mb-6" />
                  <p className="text-xl font-black uppercase italic text-gray-400">Água em Equilíbrio Químico Perfeito</p>
                  <p className="text-xs font-bold text-gray-300 mt-2 uppercase">Nenhum ajuste necessário para pH, Alcalinidade, Cloro ou Sal.</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {results.map((r, i) => (
                   <div key={i} className="bg-gray-50/50 p-8 rounded-[40px] border border-gray-100 group hover:border-blue-200 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-6">
                           <span className="bg-blue-100 text-blue-600 px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">{r.category}</span>
                           <div className="bg-white p-2 rounded-xl text-gray-200 group-hover:text-blue-500 transition-colors"><ChevronRight size={16}/></div>
                        </div>
                        <h4 className="text-xl font-black text-blue-900 uppercase italic leading-tight mb-2">{r.product}</h4>
                        <p className="text-[10px] font-bold text-gray-400 leading-relaxed italic">"{r.instruction}"</p>
                      </div>
                      
                      <div className="mt-8 flex items-end justify-between">
                         <div className="text-4xl font-black text-blue-800 tracking-tighter italic">{r.amount}</div>
                         <div className="bg-white px-4 py-2 rounded-xl text-[9px] font-black text-gray-300 uppercase tracking-widest">Dose Recomendada</div>
                      </div>
                   </div>
                 ))}
               </div>
             )}

             <div className="mt-12 p-6 bg-orange-50/50 rounded-[32px] border border-orange-100 flex items-start gap-5">
                <div className="bg-white p-3 rounded-2xl text-orange-500 shadow-sm"><Info size={24} /></div>
                <div>
                   <h5 className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-1">Notas de Segurança Técnica</h5>
                   <p className="text-[11px] font-bold text-gray-500 leading-relaxed italic">Sempre adicione produtos químicos à água, nunca água aos produtos químicos. Aguarde um ciclo completo de filtração (mínimo 4-6h) antes de reanalisar os parâmetros após grandes ajustes.</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ParamInput: React.FC<{ label: string, value: number, step: number, icon: React.ReactNode, onChange: (v: number) => void }> = ({ label, value, step, icon, onChange }) => (
  <div className="space-y-2">
     <div className="flex items-center gap-2 px-1 text-[8px] font-black text-gray-300 uppercase tracking-widest">
        {icon} {label}
     </div>
     <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
        <button 
          onClick={() => onChange(parseFloat((value - step).toFixed(2)))}
          className="w-8 h-8 flex items-center justify-center bg-white rounded-xl text-gray-400 hover:text-red-500 transition-colors shadow-sm"
        >
          -
        </button>
        <div className="flex-1 text-center font-black text-blue-900 text-sm">{value}</div>
        <button 
          onClick={() => onChange(parseFloat((value + step).toFixed(2)))}
          className="w-8 h-8 flex items-center justify-center bg-white rounded-xl text-gray-400 hover:text-green-500 transition-colors shadow-sm"
        >
          +
        </button>
     </div>
  </div>
);
