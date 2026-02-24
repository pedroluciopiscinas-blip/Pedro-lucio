
import React, { useState, useMemo, useRef } from 'react';
import { Measurement, Customer } from '../types';
import { 
  Image as ImageIcon, 
  Search, 
  Calendar, 
  User, 
  X, 
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Sparkles,
  Folder,
  FolderOpen,
  Camera,
  ArrowLeft,
  Video,
  Play,
  Clock,
  Plus,
  MoreVertical,
  ExternalLink,
  Layers
} from 'lucide-react';

interface Props {
  measurements: Measurement[];
  customers: Customer[];
  setMeasurements: React.Dispatch<React.SetStateAction<Measurement[]>>;
}

interface GalleryItem {
  url: string;
  type: 'image' | 'video';
  customerName: string;
  customerId: string;
  date: string;
  id: string;
}

export const GalleryView: React.FC<Props> = ({ measurements, customers, setMeasurements }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const poolToCustomer = useMemo(() => {
    const map: Record<string, string> = {};
    customers.forEach(c => {
      c.pools.forEach(p => {
        map[p.id] = c.id;
      });
    });
    return map;
  }, [customers]);

  const allMediaItems = useMemo(() => {
    const items: GalleryItem[] = [];
    measurements.forEach(m => {
      const custId = poolToCustomer[m.poolId];
      const custName = customers.find(c => c.id === custId)?.name || 'Desconhecido';
      
      if (m.photos) {
        m.photos.forEach((url, idx) => {
          items.push({
            url,
            type: 'image',
            customerName: custName,
            customerId: custId || 'unknown',
            date: new Date(m.date).toLocaleDateString('pt-PT'),
            id: `${m.id}-photo-${idx}`
          });
        });
      }
      
      if (m.videos) {
        m.videos.forEach((url, idx) => {
          items.push({
            url,
            type: 'video',
            customerName: custName,
            customerId: custId || 'unknown',
            date: new Date(m.date).toLocaleDateString('pt-PT'),
            id: `${m.id}-video-${idx}`
          });
        });
      }
    });
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [measurements, customers, poolToCustomer]);

  const customerFolders = useMemo(() => {
    const folders: Record<string, { name: string, count: number, previews: string[] }> = {};
    
    customers.forEach(c => {
      const items = allMediaItems.filter(item => item.customerId === c.id);
      folders[c.id] = {
        name: c.name,
        count: items.length,
        previews: items.slice(0, 4).map(i => i.url)
      };
    });

    return Object.entries(folders)
      .filter(([id, data]) => 
        data.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => b[1].count - a[1].count);
  }, [allMediaItems, customers, searchTerm]);

  const currentFolderItems = useMemo(() => {
    if (!selectedCustomerId) return [];
    return allMediaItems.filter(item => item.customerId === selectedCustomerId);
  }, [allMediaItems, selectedCustomerId]);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCustomerId) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const isVideo = file.type.startsWith('video/');
      const customer = customers.find(c => c.id === selectedCustomerId);
      if (!customer || !customer.pools[0]) return;

      const newMediaMeasurement: Measurement = {
        id: `media-${Date.now()}`,
        poolId: customer.pools[0].id,
        date: new Date().toISOString(),
        treatmentIntensity: 'rotina',
        ph: 7.2, cloro: 1.0, cloroLivre: 1.0, alcalinidade: 100, acidoCianurico: 40, durezaCalcica: 250, fosfatos: 0, temperatura: 24,
        notes: 'Registo Visual Direto da Galeria',
        isCompleted: true,
        photos: isVideo ? [] : [base64],
        videos: isVideo ? [base64] : []
      };

      setMeasurements(prev => [newMediaMeasurement, ...prev]);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-[48px] shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          {selectedCustomerId && (
            <button 
              onClick={() => setSelectedCustomerId(null)}
              className="p-4 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-2xl transition-all shadow-sm"
            >
              <ArrowLeft size={24} />
            </button>
          )}
          <div>
             <div className="flex items-center gap-3 mb-1">
                <div className="bg-orange-500 p-2 rounded-xl text-white shadow-lg shadow-orange-500/20">
                  <Layers size={20} />
                </div>
                <h2 className="text-3xl font-black text-blue-900 tracking-tighter uppercase italic">
                  {selectedCustomerId 
                    ? customerFolders.find(f => f[0] === selectedCustomerId)?.[1].name 
                    : <>Arquivos <span className="text-orange-500">Visuais</span></>
                  }
                </h2>
             </div>
             <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest ml-12 italic">
               {selectedCustomerId ? 'Gestão de pastas do cliente' : 'Pastas inteligentes por cliente'}
             </p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
           {!selectedCustomerId && (
             <div className="relative flex-1 md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input 
                  type="text" 
                  placeholder="Filtrar pastas..."
                  className="w-full pl-12 pr-6 py-4 bg-gray-50 rounded-2xl border-none outline-none font-bold text-sm shadow-inner transition-all focus:bg-white focus:ring-2 focus:ring-blue-100"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
             </div>
           )}
           {selectedCustomerId && (
             <button 
               onClick={() => fileInputRef.current?.click()}
               className="flex items-center gap-3 bg-blue-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-blue-900/30 hover:bg-orange-500 transition-all"
             >
                <Camera size={18} /> Captura Direta
             </button>
           )}
           <input type="file" accept="image/*,video/*" capture="environment" hidden ref={fileInputRef} onChange={handleCapture} />
        </div>
      </header>

      {!selectedCustomerId ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
           {customerFolders.map(([id, data]) => (
             <button 
              key={id}
              onClick={() => setSelectedCustomerId(id)}
              className="group bg-white p-4 rounded-[48px] shadow-sm border border-gray-100 hover:shadow-2xl hover:border-blue-100 transition-all flex flex-col gap-4 relative"
             >
                <div className="aspect-[4/3] rounded-[40px] overflow-hidden bg-gray-50 flex flex-wrap gap-1 p-1">
                   {data.previews.length > 0 ? (
                      data.previews.map((p, idx) => (
                        <div key={idx} className={`${data.previews.length === 1 ? 'w-full h-full' : 'flex-1 min-w-[45%] h-[48%]'} overflow-hidden rounded-2xl`}>
                           <img src={p} className="w-full h-full object-cover" alt="Folder preview" />
                        </div>
                      ))
                   ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-200">
                         <Folder size={48} />
                         <span className="text-[8px] font-black uppercase mt-2">Pasta Vazia</span>
                      </div>
                   )}
                </div>

                <div className="px-4 pb-4 flex justify-between items-center">
                   <div className="flex-1 min-w-0">
                      <h4 className="text-lg font-black text-blue-900 uppercase italic truncate leading-none mb-1">{data.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter">
                           {data.count} Ficheiros
                        </span>
                      </div>
                   </div>
                   <div className="bg-gray-50 p-3 rounded-2xl text-gray-300 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                      <ChevronRight size={18} />
                   </div>
                </div>
             </button>
           ))}
        </div>
      ) : (
        <div className="space-y-8">
           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {currentFolderItems.map((item) => (
                <div 
                  key={item.id} 
                  className="group relative aspect-square bg-white rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl transition-all cursor-pointer border border-gray-100"
                  onClick={() => setSelectedItem(item)}
                >
                  {item.type === 'image' ? (
                    <img src={item.url} alt={item.customerName} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full bg-blue-900 flex items-center justify-center relative">
                       <Video size={48} className="text-white/20" />
                       <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-white/20 backdrop-blur-md p-4 rounded-full text-white group-hover:scale-125 transition-all shadow-xl">
                             <Play size={24} fill="currentColor" />
                          </div>
                       </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                     <div className="flex items-center gap-2 mb-1">
                        <Calendar size={10} className="text-orange-400" />
                        <p className="text-white font-black text-[9px] uppercase tracking-widest">{item.date}</p>
                     </div>
                     <h4 className="text-white font-black italic truncate uppercase leading-none text-xs">{item.type === 'video' ? 'Vídeo Técnico' : 'Evidência'}</h4>
                  </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {selectedItem && (
        <div className="fixed inset-0 z-[120] bg-blue-950/95 backdrop-blur-3xl flex items-center justify-center p-4 md:p-12 animate-in fade-in duration-500">
           <button 
             onClick={() => setSelectedItem(null)} 
             className="absolute top-8 right-8 p-4 bg-white/10 text-white hover:text-red-400 hover:bg-white/20 rounded-full transition-all shadow-xl z-[130]"
           >
              <X size={32} />
           </button>

           <div className="max-w-6xl w-full h-full flex flex-col lg:flex-row gap-10 items-center animate-in zoom-in-95 duration-500">
              <div className="flex-1 h-full max-h-[70vh] lg:max-h-full rounded-[48px] overflow-hidden shadow-2xl border border-white/10 bg-black/20 flex items-center justify-center">
                 {selectedItem.type === 'image' ? (
                   <img src={selectedItem.url} alt="Detail" className="w-full h-full object-contain" />
                 ) : (
                   <video src={selectedItem.url} controls className="w-full max-h-full" autoPlay />
                 )}
              </div>
              
              <div className="w-full lg:w-96 bg-white/10 backdrop-blur-xl p-10 rounded-[56px] border border-white/10 space-y-8">
                 <div>
                    <div className="flex items-center gap-4 text-orange-400 mb-6">
                       <Sparkles size={24} />
                       <h3 className="text-[10px] font-black uppercase tracking-[0.3em]">Detalhes do Ativo</h3>
                    </div>
                    
                    <div className="space-y-6">
                       <div className="space-y-1">
                          <p className="text-white/40 text-[9px] font-black uppercase tracking-widest">Entidade Proprietária</p>
                          <p className="text-3xl font-black text-white uppercase italic tracking-tighter leading-tight">{selectedItem.customerName}</p>
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                             <p className="text-white/40 text-[9px] font-black uppercase tracking-widest">Data</p>
                             <p className="text-sm font-black text-orange-400 flex items-center gap-2">
                                <Clock size={14} /> {selectedItem.date}
                             </p>
                          </div>
                          <div className="space-y-1">
                             <p className="text-white/40 text-[9px] font-black uppercase tracking-widest">Formato</p>
                             <p className="text-sm font-black text-white uppercase flex items-center gap-2">
                                {selectedItem.type === 'video' ? <Video size={14} /> : <ImageIcon size={14} />}
                                {selectedItem.type}
                             </p>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-3">
                    <button 
                      onClick={() => setSelectedItem(null)}
                      className="w-full bg-white text-blue-900 py-5 rounded-[24px] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-orange-500 hover:text-white transition-all active:scale-95"
                    >
                       Fechar Inspeção
                    </button>
                    <button className="w-full bg-white/10 text-white py-4 rounded-[24px] font-black uppercase text-[10px] tracking-widest hover:bg-white/20 transition-all flex items-center justify-center gap-2">
                       <ExternalLink size={16} /> Ver Relatório Associado
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
