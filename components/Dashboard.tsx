
import React, { useEffect, useState, useMemo } from 'react';
import { Customer, Measurement, View, ProductAdded } from '../types';
import { 
  CheckCircle2, 
  AlertCircle, 
  Droplets, 
  UserCheck, 
  TrendingUp, 
  CloudRain, 
  Sun,
  Navigation,
  Cloud,
  CloudLightning,
  ArrowRight,
  Sparkles,
  Waves,
  LocateFixed,
  Wind,
  Truck,
  Thermometer,
  Umbrella,
  SunMedium,
  Gauge,
  History,
  ChevronRight,
  MapPin,
  CalendarDays,
  CloudSun,
  Clock,
  ClipboardList,
  Calendar,
  FlaskConical,
  Package,
  Euro,
  ExternalLink
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface DashboardProps {
  customers: Customer[];
  measurements: Measurement[];
  setView: (view: View) => void;
  onRecordService: (poolId: string) => void;
  onLoadDemoData?: () => void;
}

interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  conditionCode: number;
  rainProbability: number;
  uvIndex: number;
  isDay: boolean;
  locationName: string;
  region: string;
  hourly: { time: string; temp: number; code: number; rain: number }[];
  daily: { 
    date: string; 
    tempMax: number; 
    tempMin: number; 
    code: number; 
    rainProb: number;
    uvMax: number;
  }[];
}

const formatCurrency = (val: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  }).format(val) + '€';
};

const DEFAULT_PRICES: Record<string, number> = {
  'Redutor de pH (Líquido)': 1.54,
  'Redutor de pH (Sólido)': 0.00168,
  'Elevador de pH (Sólido)': 0.00192,
  'Incrementador de pH': 0.00192,
  'Pastilhas de Cloro': 1.86,
  'Pastilhas 5 Ações': 2.08,
  'Cloro Choque': 0.0116,
  'Cloro Shock': 0.0116,
  'Bromo': 0.0170,
  'Oxigénio Ativo': 0.00225,
  'Sal': 0.58,
  'Antialgas': 0.0044,
  'Algicida Choque': 0.0057,
  'Floculante': 0.0036,
  'Clarificante': 0.0039,
  'Limpa Bordas': 0.012,
  'Sequestrante Metais': 0.024,
  'Estabilizador Cloro': 0.007,
  'Bicarbonato de Sódio': 0.00128,
  'Areia Filtro': 0.48,
  'Vidro Filtrante': 1.42,
  'Bidão 25L pH-': 38.50,
  'Bidão 25L pH+': 42.00,
  'Bidão 25L Hipoclorito': 35.00,
};

export const Dashboard: React.FC<DashboardProps> = ({ customers, measurements, setView, onRecordService, onLoadDemoData }) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [aiAdvice, setAiAdvice] = useState('Analisando tendências climáticas para a sua rota...');
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 10000); // Update every 10 seconds
    return () => clearInterval(timer);
  }, []);

  const productPrices = useMemo(() => {
    const saved = localStorage.getItem('pool_product_prices');
    return saved ? JSON.parse(saved) : DEFAULT_PRICES;
  }, []);

  const chemicalStats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const totals: Record<string, { quantity: number, unit: string, cost: number }> = {};
    let totalCost = 0;

    measurements.forEach(m => {
      const mDate = new Date(m.date);
      if (mDate.getMonth() === currentMonth && mDate.getFullYear() === currentYear && m.productsAdded) {
        m.productsAdded.forEach(p => {
          if (!totals[p.name]) {
            totals[p.name] = { quantity: 0, unit: p.unit, cost: 0 };
          }
          totals[p.name].quantity += p.quantity;
          const price = productPrices[p.name] || 0;
          const itemCost = p.quantity * price;
          totals[p.name].cost += itemCost;
          totalCost += itemCost;
        });
      }
    });

    return { totals: Object.entries(totals), totalCost };
  }, [measurements, productPrices]);

  const fetchWeather = async (lat: number, lon: number) => {
    try {
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m,precipitation&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto`
      );
      
      if (!weatherResponse.ok) throw new Error("Erro ao buscar dados meteorológicos");
      const data = await weatherResponse.json();
      
      let locationName = "Localização Atual";
      let region = "";
      
      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 3000);
        const geoResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
          { headers: { 'Accept-Language': 'pt-PT' }, signal: controller.signal }
        );
        clearTimeout(id);
        if (geoResponse.ok) {
          const geoData = await geoResponse.json();
          locationName = geoData.address?.city || geoData.address?.town || geoData.address?.village || "Zona de Serviço";
          region = geoData.address?.state || geoData.address?.county || "";
        }
      } catch (e) { console.warn(e); }

      const weatherInfo: WeatherData = {
        temp: Math.round(data.current.temperature_2m),
        humidity: data.current.relative_humidity_2m,
        windSpeed: data.current.wind_speed_10m,
        conditionCode: data.current.weather_code,
        rainProbability: data.hourly.precipitation_probability[0],
        uvIndex: data.daily.uv_index_max[0],
        isDay: data.current.is_day === 1,
        locationName,
        region,
        hourly: data.hourly?.time?.slice(0, 24).map((t: string, i: number) => ({
          time: new Date(t).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
          temp: Math.round(data.hourly.temperature_2m[i]),
          code: data.hourly.weather_code[i],
          rain: data.hourly.precipitation_probability[i]
        })) || [],
        daily: data.daily?.time?.map((t: string, i: number) => ({
          date: new Date(t).toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric' }),
          tempMax: Math.round(data.daily.temperature_2m_max[i]),
          tempMin: Math.round(data.daily.temperature_2m_min[i]),
          code: data.daily.weather_code[i],
          rainProb: data.daily.precipitation_probability_max[i],
          uvMax: data.daily.uv_index_max[i]
        })) || []
      };

      setWeather(weatherInfo);
      generateAIAdvice(weatherInfo);
    } catch (error) { console.error(error); } finally { setLoadingWeather(false); }
  };

  const generateAIAdvice = async (w: WeatherData) => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const nextRain = w.daily.find(d => d.rainProb > 40);
    const rainContext = nextRain ? `Chuva prevista para ${nextRain.date} (${nextRain.rainProb}%).` : "Sem chuva prevista nos próximos 7 dias.";
    
    const prompt = `Como especialista em piscinas em ${w.locationName}, dê um conselho técnico baseado: 
    Hoje: ${w.temp}°C, Vento: ${w.windSpeed}km/h, UV: ${w.uvIndex}. 
    Tendência: ${rainContext} 
    Seja prático e curto (máx 140 chars).`;

    try {
      const response = await ai.models.generateContent({ 
        model: 'gemini-3-flash-preview', 
        contents: prompt,
        config: { temperature: 0.4 }
      });
      setAiAdvice(response.text || 'Condições estáveis para manutenção de rotina.');
    } catch (e) { setAiAdvice('Mantenha o equilíbrio do pH e cloro conforme o protocolo padrão.'); }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => { setLoadingWeather(false); fetchWeather(38.5833, -8.9000); } // Fallback Palmela
      );
    } else { setLoadingWeather(false); fetchWeather(38.5833, -8.9000); }
  }, []);

  const getWeatherIcon = (code: number, size = 24, isDark = false) => {
    if (code === 0) return <Sun size={size} className="text-yellow-400" />;
    if (code <= 3) return <CloudSun size={size} className={isDark ? "text-blue-100" : "text-gray-400"} />;
    if (code <= 65) return <CloudRain size={size} className="text-blue-400" />;
    if (code <= 99) return <CloudLightning size={size} className="text-purple-400" />;
    return <Cloud size={size} className="text-gray-400" />;
  };

  const todayTasks = useMemo(() => {
    const dayOfWeek = new Date().getDay() || 7;
    const todayStr = new Date().toISOString().split('T')[0];
    
    return customers
      .filter(c => c.maintenanceDay === dayOfWeek)
      .map(c => {
        const isDone = measurements.some(m => {
          const mDate = new Date(m.date).toISOString().split('T')[0];
          return m.poolId === c.pools[0]?.id && mDate === todayStr;
        });
        return { ...c, isDone };
      });
  }, [customers, measurements]);

  const logisticAlerts = customers
    .filter(c => c.maintenanceDay === (new Date().getDay() || 7))
    .map(c => {
      const lastAlert = measurements
        .filter(m => m.poolId === c.pools[0]?.id && m.internalAlerts)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      return { customerName: c.name, alert: lastAlert?.internalAlerts };
    })
    .filter(item => item.alert);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-24">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-blue-900 tracking-tighter uppercase italic">Operação <span className="text-orange-500">Total</span></h1>
          <p className="text-blue-700/60 font-black text-[8px] md:text-[10px] uppercase tracking-[0.3em] mt-2">Inteligência Meteorológica & Logística</p>
        </div>
        {onLoadDemoData && (
          <button 
            onClick={onLoadDemoData}
            className="bg-orange-50 text-orange-600 px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-orange-100 flex items-center gap-2 hover:bg-orange-600 hover:text-white transition-all shadow-sm"
          >
            <Sparkles size={14} /> Modo de Demonstração
          </button>
        )}
      </header>

      <div className={`relative overflow-hidden rounded-[32px] md:rounded-[60px] shadow-2xl transition-all duration-1000 ${weather?.isDay ? 'bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500' : 'bg-gradient-to-br from-indigo-950 via-blue-950 to-slate-900'}`}>
        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none" />
        
        <div className="relative z-10 p-6 md:p-14">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 md:gap-12">
            <div className="xl:col-span-4 space-y-6 md:space-y-8">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl px-4 py-1.5 md:px-5 md:py-2 rounded-full border border-white/20">
                  <MapPin size={14} className="text-orange-400 animate-bounce" />
                  <span className="text-white font-black text-[10px] md:text-xs uppercase tracking-widest">
                    {weather?.locationName || 'Palmela'}, <span className="opacity-60">{weather?.region || 'Setúbal'}</span>
                  </span>
                </div>
                <div className="flex items-center gap-4 md:gap-6 mt-4 md:mt-6">
                  <span className="text-6xl md:text-9xl font-black text-white italic tracking-tighter leading-none">
                    {loadingWeather ? '--' : weather?.temp}<span className="text-3xl md:text-5xl align-top inline-block text-orange-400 ml-1">°</span>
                  </span>
                  <div className="p-4 md:p-6 bg-white/10 backdrop-blur-2xl rounded-2xl md:rounded-3xl border border-white/20">
                    {weather && getWeatherIcon(weather.conditionCode, 48, true)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {[
                  { icon: <Droplets size={16} />, label: 'Humidade', val: `${weather?.humidity}%`, bg: 'bg-blue-400/20' },
                  { icon: <Wind size={16} />, label: 'Vento', val: `${weather?.windSpeed}km/h`, bg: 'bg-orange-400/20' },
                  { icon: <SunMedium size={16} />, label: 'UV Máx', val: weather?.uvIndex, bg: 'bg-yellow-400/20' },
                  { icon: <Umbrella size={16} />, label: 'Prob. Chuva', val: `${weather?.rainProbability}%`, bg: 'bg-cyan-400/20' }
                ].map((item, i) => (
                  <div key={i} className="bg-white/10 backdrop-blur-md border border-white/10 p-4 md:p-5 rounded-[24px] md:rounded-[32px] flex items-center gap-3 md:gap-4 group hover:bg-white/20 transition-all">
                    <div className={`${item.bg} p-2 md:p-3 rounded-xl md:rounded-2xl text-white group-hover:rotate-12 transition-transform`}>{item.icon}</div>
                    <div>
                      <p className="text-[7px] md:text-[8px] font-black text-white/50 uppercase tracking-widest">{item.label}</p>
                      <p className="text-sm md:text-lg font-black text-white">{item.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-8 space-y-6 md:space-y-8">
              <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                <div className="flex-1 bg-blue-950/40 backdrop-blur-3xl border border-white/10 p-6 md:p-8 rounded-[32px] md:rounded-[40px] shadow-2xl relative group">
                  <div className="absolute top-0 right-0 p-6 md:p-8 opacity-5 -rotate-12 group-hover:rotate-0 transition-transform"><Sparkles size={80} /></div>
                  <div className="flex items-center gap-3 mb-2 md:mb-3">
                    <div className="bg-orange-50 p-1.5 md:p-2 rounded-lg md:rounded-xl text-white shadow-lg"><Sparkles size={14} /></div>
                    <h3 className="text-[8px] md:text-[10px] font-black uppercase text-orange-300 tracking-[0.3em]">Consultor IA PoolMaster</h3>
                  </div>
                  <p className="text-lg md:text-2xl font-bold text-white italic leading-tight">
                    "{aiAdvice}"
                  </p>
                </div>

                <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-6 md:p-8 rounded-[32px] md:rounded-[40px] flex flex-col justify-center items-center md:items-end text-center md:text-right min-w-[200px] md:min-w-[240px] shadow-2xl group hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-2 md:gap-3 mb-1 md:mb-2">
                    <Clock size={14} className="text-orange-400 animate-pulse" />
                    <span className="text-[8px] md:text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Tempo Real</span>
                  </div>
                  <p className="text-4xl md:text-5xl font-black text-white italic tracking-tighter leading-none mb-1 md:mb-2">
                    {currentTime.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-[8px] md:text-[10px] font-black text-blue-300 uppercase tracking-[0.2em] mb-0.5 md:mb-1">
                    {currentTime.toLocaleDateString('pt-PT', { weekday: 'long' })}
                  </p>
                  <p className="text-xs md:text-sm font-bold text-white/60 tracking-tight">
                    {currentTime.toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>

              <div className="space-y-3 md:space-y-4">
                <h4 className="text-[8px] md:text-[10px] font-black uppercase text-white/40 tracking-[0.3em] flex items-center gap-2 md:gap-3">
                  <Clock size={12} /> Próximas 24 Horas
                  <div className="flex-1 h-[1px] bg-white/10" />
                </h4>
                <div className="flex gap-3 md:gap-4 overflow-x-auto pb-4 custom-scrollbar">
                  {weather?.hourly.map((h, i) => (
                    <div key={i} className="flex flex-col items-center bg-white/5 backdrop-blur-sm p-4 md:p-6 rounded-[24px] md:rounded-[32px] border border-white/5 min-w-[90px] md:min-w-[110px] group hover:bg-white/15 transition-all">
                      <span className="text-[8px] md:text-[10px] font-black text-white/40 uppercase mb-2 md:mb-3">{h.time}</span>
                      <div className="mb-3 md:mb-4 transform group-hover:scale-125 transition-transform">
                        {getWeatherIcon(h.code, 24, true)}
                      </div>
                      <span className="text-xl md:text-2xl font-black text-white italic">{h.temp}°</span>
                      <div className="flex items-center gap-1 text-[7px] md:text-[8px] font-black text-cyan-300 uppercase mt-1 md:mt-2">
                         <Droplets size={8} /> {h.rain}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[60px] shadow-xl border border-blue-50 overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-6 md:p-10 opacity-5 pointer-events-none rotate-12 group-hover:rotate-0 transition-transform"><FlaskConical size={120} className="md:w-[180px] md:h-[180px]" /></div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6 mb-8 md:mb-10 relative z-10">
           <div className="flex items-center gap-3 md:gap-4">
              <div className="bg-orange-500 p-2.5 md:p-3 rounded-xl md:rounded-2xl text-white shadow-lg shadow-orange-500/20"><Package size={20} className="md:w-6 md:h-6" /></div>
              <div>
                <div className="flex items-center gap-2 md:gap-3">
                   <h2 className="text-xl md:text-3xl font-black text-blue-900 uppercase italic tracking-tighter">Balanço de Consumíveis</h2>
                   <button onClick={() => setView('chemical-balance')} className="p-1.5 md:p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"><ExternalLink size={14} className="md:w-4 md:h-4"/></button>
                </div>
                <p className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5 md:mt-1">Normalizado por 100g/100ml para legibilidade</p>
              </div>
           </div>
           <div className="bg-blue-900 p-6 md:p-8 rounded-[24px] md:rounded-[40px] text-white shadow-2xl min-w-[200px] md:min-w-[240px] border-b-4 md:border-b-8 border-blue-950">
              <p className="text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-60 mb-0.5 md:mb-1">Gasto Estimado (Mês)</p>
              <div className="flex items-center gap-2 md:gap-3">
                 <span className="text-3xl md:text-4xl font-black italic tracking-tighter">{formatCurrency(chemicalStats.totalCost)}</span>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 relative z-10">
           {chemicalStats.totals.map(([name, data]) => {
             const unit = data.unit;
             const isSmall = unit === 'g' || unit === 'ml';
             const refPrice = productPrices[name] || 0;
             const displayPrice = isSmall ? refPrice * 100 : refPrice;

             return (
               <div key={name} className="bg-gray-50 p-6 rounded-[32px] border border-gray-100 group hover:border-blue-200 transition-all">
                  <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 truncate">{name}</p>
                  <div className="flex items-end justify-between mb-2">
                     <p className="text-2xl font-black text-blue-900 italic leading-none">{data.quantity.toFixed(1)}<span className="text-xs ml-1 text-blue-400">{unit}</span></p>
                     <p className="text-[10px] font-bold text-orange-500">{formatCurrency(data.cost)}</p>
                  </div>
                  <p className="text-[7px] font-black text-gray-300 uppercase tracking-tighter">Ref: {formatCurrency(displayPrice)}/{isSmall ? `100${unit}` : unit}</p>
               </div>
             );
           })}
           {chemicalStats.totals.length === 0 && (
             <div className="col-span-full py-10 text-center opacity-20 border-2 border-dashed border-gray-100 rounded-[32px]">
                <p className="text-sm font-black uppercase tracking-widest">Sem consumos registados este mês</p>
             </div>
           )}
        </div>
      </section>

      <section className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[60px] shadow-xl border border-blue-50">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-10 mb-8 md:mb-10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="bg-blue-900 p-2.5 md:p-3 rounded-xl md:rounded-2xl text-white shadow-lg shadow-blue-900/20"><Calendar size={20} className="md:w-6 md:h-6" /></div>
            <h2 className="text-xl md:text-3xl font-black text-blue-900 uppercase italic tracking-tighter">Tarefas do Dia</h2>
          </div>
          <button onClick={() => setView('schedule')} className="text-orange-500 font-black text-[8px] md:text-[10px] uppercase tracking-[0.2em] hover:bg-orange-50 px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl transition-all flex items-center gap-2">Ver Agenda Completa <ChevronRight size={14} /></button>
        </div>
        
        {todayTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {todayTasks.map((t) => (
              <div key={t.id} className={`p-5 md:p-6 rounded-[24px] md:rounded-[32px] border-2 transition-all flex flex-col justify-between h-40 md:h-48 group ${t.isDone ? 'bg-green-50 border-green-100 opacity-60' : 'bg-white border-gray-50 hover:border-blue-100 shadow-sm hover:shadow-xl'}`}>
                <div>
                  <div className="flex justify-between items-start mb-2 md:mb-3">
                    <div className={`p-2 md:p-3 rounded-lg md:rounded-xl ${t.isDone ? 'bg-green-500 text-white' : 'bg-blue-50 text-blue-600'}`}>
                       {t.isDone ? <CheckCircle2 size={16} className="md:w-5 md:h-5" /> : <Clock size={16} className="md:w-5 md:h-5" />}
                    </div>
                    <span className={`text-[7px] md:text-[8px] font-black uppercase px-2 md:px-3 py-0.5 md:py-1 rounded-full ${t.isDone ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {t.isDone ? 'Concluído' : 'Pendente'}
                    </span>
                  </div>
                  <h4 className="text-base md:text-lg font-black text-blue-900 uppercase italic leading-tight truncate">{t.name}</h4>
                  <p className="text-[8px] md:text-[9px] font-bold text-gray-400 mt-0.5 md:mt-1 uppercase flex items-center gap-1"><MapPin size={8} className="md:w-[10px] md:h-[10px]" /> {t.address.split(',')[0]}</p>
                </div>

                {!t.isDone && (
                  <button 
                    onClick={() => t.pools[0] && onRecordService(t.pools[0].id)}
                    className="w-full mt-3 md:mt-4 bg-blue-900 text-white py-2.5 md:py-3 rounded-xl md:rounded-2xl font-black text-[8px] md:text-[9px] uppercase tracking-widest shadow-lg shadow-blue-900/10 group-hover:bg-orange-500 transition-all flex items-center justify-center gap-2"
                  >
                    <ClipboardList size={12} className="md:w-[14px] md:h-[14px]" /> Registar Agora
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 md:py-20 text-center opacity-30 flex flex-col items-center">
            <Sparkles size={32} className="md:w-12 md:h-12 mx-auto mb-3 md:mb-4 text-gray-200" />
            <p className="text-[10px] md:text-sm font-black uppercase tracking-widest">Sem compromissos agendados para hoje</p>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        <div className="lg:col-span-8">
          <section className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[60px] shadow-xl border border-blue-50 relative overflow-hidden h-full group">
            <div className="absolute top-0 right-0 p-6 md:p-10 opacity-5 pointer-events-none group-hover:rotate-6 transition-transform"><Truck size={100} className="md:w-[140px] md:h-[140px]" /></div>
            <h2 className="text-xl md:text-2xl font-black text-blue-900 uppercase italic mb-8 md:mb-10 flex items-center gap-3 md:gap-4 relative z-10">
              <div className="bg-orange-500 p-2.5 md:p-3 rounded-xl md:rounded-2xl text-white shadow-xl shadow-orange-500/20"><Truck size={20} className="md:w-6 md:h-6" /></div>
              Carga Logística de Hoje
            </h2>
            {logisticAlerts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 relative z-10">
                {logisticAlerts.map((item, i) => (
                  <div key={i} className="bg-gray-50 p-5 md:p-6 rounded-[24px] md:rounded-[32px] border border-gray-100 flex items-start gap-3 md:gap-4 hover:bg-blue-50/50 transition-all border-l-4 md:border-l-8 border-l-orange-500">
                    <div>
                      <p className="text-[8px] md:text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-0.5 md:mb-1">{item.customerName}</p>
                      <p className="text-xs md:text-sm font-bold text-gray-700 leading-tight italic">"{item.alert}"</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 md:py-10 opacity-30 text-center">
                 <CheckCircle2 size={32} className="md:w-12 md:h-12 mb-3 md:mb-4 text-green-500" />
                 <p className="text-[10px] md:text-sm font-black uppercase tracking-widest">Tudo pronto. Sem alertas pendentes.</p>
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 md:gap-4">
           <div className="bg-blue-600 p-6 md:p-8 rounded-[32px] md:rounded-[45px] shadow-xl text-white relative overflow-hidden group hover:scale-[1.02] transition-all">
              <UserCheck size={60} className="md:w-[90px] md:h-[90px] absolute -right-2 md:-right-4 -bottom-2 md:-bottom-4 opacity-10 group-hover:scale-125 transition-transform" />
              <p className="text-[8px] md:text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-0.5 md:mb-1">Carteira Ativa</p>
              <p className="text-4xl md:text-6xl font-black italic tracking-tighter">{customers.length}</p>
           </div>
           <div className="bg-orange-500 p-6 md:p-8 rounded-[32px] md:rounded-[45px] shadow-xl text-white relative overflow-hidden group hover:scale-[1.02] transition-all">
              <TrendingUp size={60} className="md:w-[90px] md:h-[90px] absolute -right-2 md:-right-4 -bottom-2 md:-bottom-4 opacity-10 group-hover:scale-125 transition-transform" />
              <p className="text-[8px] md:text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-0.5 md:mb-1">Histórico Total</p>
              <p className="text-4xl md:text-6xl font-black italic tracking-tighter">{measurements.length}</p>
           </div>
        </div>
      </div>
    </div>
  );
};
