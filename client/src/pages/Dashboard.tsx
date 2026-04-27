import { useState, useEffect, useRef, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender, ColumnDef } from '@tanstack/react-table';
import { useNavigate } from '@tanstack/react-router';
import { weatherApi } from '@/services/api';
import { ForecastItem } from '@/types/weather';
import { ThemeToggle } from '@/components/ThemeToggle';
import axios from 'axios';

// 1. IMPORT ICONS
import { 
  LogOut, Search, Map as MapIcon, Star, Trash2, 
  Calendar, User, Newspaper, Send, X, Bot, Mic, 
  Bell, Siren, Wind, MapPin, Navigation,
  Clock, Activity, Droplets, CloudSun, Cloud,
  RefreshCcw, Compass, Sparkles, Sun
} from 'lucide-react';

// 2. IMPORT WEATHER ICONS
import { 
  WiHumidity, WiBarometer, WiStrongWind, WiSunrise, WiSunset, 
  WiThermometer
} from 'react-icons/wi';

const API_URL = 'http://localhost:5002/api';

// --- STYLES: HỖ TRỢ DARK/LIGHT MODE ---
const STYLES = {
    // Nền Sáng: xám nhạt (slate-50) | Nền Tối: Vũ trụ (#050b14)
    wrapper: "min-h-screen w-full relative overflow-y-auto font-sans pb-32 bg-slate-50 text-slate-800 dark:bg-[#050b14] dark:text-white transition-colors duration-500 selection:bg-blue-500/30",
    
    // Thẻ Card: Sáng (Trắng/Kính mờ, viền xám) | Tối (Xanh đen/Kính mờ, viền mờ)
    card: "bg-white/80 dark:bg-[#0f172a]/70 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-6 rounded-[1.5rem] shadow-xl dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-300 hover:border-blue-400/50 dark:hover:border-blue-400/30 hover:bg-white dark:hover:bg-[#1e293b]/70 hover:-translate-y-1.5 hover:shadow-[0_15px_40px_rgba(59,130,246,0.1)] dark:hover:shadow-[0_15px_40px_rgba(59,130,246,0.2)] h-full flex flex-col group", 
    
    headerBar: "bg-white/80 dark:bg-[#0f172a]/70 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-3 px-6 rounded-3xl flex flex-col 2xl:flex-row justify-between items-center gap-4 shadow-xl dark:shadow-xl mb-6 transition-colors duration-500",
    
    searchBar: "relative flex items-center bg-white dark:bg-[#1e293b]/80 backdrop-blur-2xl rounded-2xl border border-slate-200 dark:border-white/10 shadow-lg focus-within:border-blue-500 dark:focus-within:border-blue-500 focus-within:shadow-[0_0_25px_rgba(59,130,246,0.15)] dark:focus-within:shadow-[0_0_25px_rgba(59,130,246,0.3)] transition-all duration-300", 
    
    textPrimary: "text-slate-900 dark:text-white",
    textSecondary: "text-slate-500 dark:text-slate-400",
    
    navBtn: "px-4 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-all duration-300 group border shadow-sm dark:shadow-md active:scale-95",
};

// --- HÀM LẤY ẢNH ---
const getLocalIcon = (weatherDesc: string) => {
    const desc = weatherDesc?.toLowerCase() || '';
    const path = '/weather-icons'; 
    if (desc.includes('tuyết')) return `${path}/tuyetnhe.png`;
    if (desc.includes('mưa vừa')) return `${path}/muavua.png`;
    if (desc.includes('mưa')) return `${path}/muanhe.png`;
    if (desc.includes('u ám') || desc.includes('mây đen') || desc.includes('âm u')) return `${path}/maydenuam.png`;
    if (desc.includes('mây cụm') || desc.includes('nhiều mây')) return `${path}/maycum.png`;
    if (desc.includes('rải rác') || desc.includes('ít mây')) return `${path}/mayairac.png`; 
    if (desc.includes('quang') || desc.includes('nắng')) return `${path}/bautroiquangdang.png`;
    return `${path}/bautroiquangdang.png`;
};

const formatTime = (timestamp: number) => new Date(timestamp * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

const getWindDirectionText = (degree: number) => {
    if (degree > 337.5 || degree <= 22.5) return 'Bắc';
    if (degree > 22.5 && degree <= 67.5) return 'Đông Bắc';
    if (degree > 67.5 && degree <= 112.5) return 'Đông';
    if (degree > 112.5 && degree <= 157.5) return 'Đông Nam';
    if (degree > 157.5 && degree <= 202.5) return 'Nam';
    if (degree > 202.5 && degree <= 247.5) return 'Tây Nam';
    if (degree > 247.5 && degree <= 292.5) return 'Tây';
    if (degree > 292.5 && degree <= 337.5) return 'Tây Bắc';
    return '';
};

export const Dashboard = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState('Hanoi');
  const [input, setInput] = useState('');
  const [mounted, setMounted] = useState(false);
  const [warnings, setWarnings] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('Vừa xong');

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([{ id: 1, text: "Xin chào! Tôi là AI Weather. Tôi có thể dự báo thời tiết giúp bạn.", sender: 'bot' }]);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('weather_favorites') || '[]'));

  const popularCities = [
      { name: "Hà Nội", color: "from-red-500 to-orange-500" },
      { name: "Hồ Chí Minh", color: "from-blue-500 to-cyan-500" },
      { name: "Đà Nẵng", color: "from-green-500 to-teal-500" },
      { name: "Sapa", color: "from-purple-500 to-indigo-500" },
      { name: "London", color: "from-slate-500 to-gray-500" }
  ];

  useEffect(() => { const timer = setInterval(() => setCurrentTime(new Date()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => { setMounted(true); setWarnings([]); }, []);
  useEffect(() => { if (isChatOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isChatOpen]);

  const weatherQuery = useQuery({ queryKey: ['weather', city], queryFn: () => weatherApi.getCurrent(city), retry: false });
  const forecastQuery = useQuery({ queryKey: ['forecast', city], queryFn: () => weatherApi.getForecast(city), enabled: !!weatherQuery.data });

  const convertTemp = (temp: number) => {
      if (unit === 'F') return Math.round(temp * 1.8 + 32);
      return Math.round(temp);
  };

  const handleRefresh = () => {
      setIsRefreshing(true);
      weatherQuery.refetch();
      forecastQuery.refetch();
      setTimeout(() => {
          setIsRefreshing(false);
          setLastUpdated(new Date().toLocaleTimeString('vi-VN'));
      }, 1000);
  };

  const getGreeting = () => {
      const hour = currentTime.getHours();
      if (hour < 12) return "Chào buổi sáng 🌅";
      if (hour < 18) return "Chào buổi chiều ☕";
      return "Chào buổi tối 🌙";
  };

  const getWeatherAdvice = (desc: string, temp: number) => {
      const d = desc.toLowerCase();
      if(d.includes('mưa')) return "Nhớ mang theo ô hoặc áo mưa nhé!";
      if(d.includes('nắng') || temp > 32) return "Trời nắng gắt, nhớ bôi kem chống nắng!";
      if(temp < 15) return "Trời lạnh, hãy mặc áo thật ấm vào nhé!";
      if(d.includes('u ám') || d.includes('mây')) return "Trời nhiều mây, có thể âm u cả ngày.";
      return "Thời tiết siêu đẹp để ra ngoài dạo phố!";
  };

  const columns = useMemo<ColumnDef<ForecastItem>[]>(() => [
    {
      header: 'Thời gian', accessorKey: 'dt_txt',
      cell: ({ getValue }) => {
        const date = new Date(getValue() as string);
        return ( <div> <div className={`font-bold ${STYLES.textPrimary}`}>{date.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'})}</div> <div className={`text-xs opacity-80 ${STYLES.textSecondary}`}>{date.toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'})}</div> </div> )
      },
    },
    {
      header: 'Dự báo', 
      accessorFn: (row) => row.weather?.[0]?.description || '',
      cell: ({ row }) => ( <div className="flex items-center gap-3"> <img src={getLocalIcon((row.original.weather?.[0] as any)?.description)} className="w-8 h-8 object-contain transition-transform group-hover/row:scale-125 duration-300 drop-shadow-md dark:drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]"/> <span className={`capitalize hidden md:inline text-xs font-bold ${STYLES.textPrimary}`}>{row.original.weather?.[0]?.description}</span> </div> )
    },
    {
      header: `Nhiệt độ (°${unit})`,
      accessorFn: (row) => row.main.temp,
      cell: ({ row }) => {
        const temp = convertTemp(row.original.main.temp);
        const progress = `${(temp / 45) * 100}%`; 
        return (
            <div className="flex flex-col items-end gap-1.5 w-full">
                <span className={`font-bold text-lg tracking-wide ${row.original.main.temp > 30 ? 'text-red-500 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>{temp}°</span>
                <div className="w-16 h-1.5 bg-slate-200 dark:bg-[#0f172a] rounded-full overflow-hidden border border-slate-300 dark:border-white/5 relative">
                    <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-400 via-yellow-400 to-red-500 rounded-full transition-all duration-1000 ease-out" style={{ width: progress }}></div>
                    <div className="absolute top-0 w-1.5 h-1.5 bg-white rounded-full shadow-md transition-all duration-1000 ease-out border border-slate-300 dark:border-none" style={{ left: `calc(${progress} - 4px)` }}></div>
                </div>
            </div>
        )
      }
    },
  ], [unit]); 

  const tableData: ForecastItem[] = useMemo(() => forecastQuery.data?.list || [], [forecastQuery.data]);
  const table = useReactTable<ForecastItem>({ data: tableData, columns, getCoreRowModel: getCoreRowModel(), getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageSize: 5 } } });

  const speak = (text: string) => { if (!voiceEnabled) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'vi-VN'; window.speechSynthesis.speak(u); };
  const handleSendMessage = (e: any, manualText?: string) => {
    if (e) e.preventDefault(); const textToSend = manualText || chatInput; if (!textToSend.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), text: textToSend, sender: 'user' }]); setChatInput('');
    setTimeout(() => { const botRes = "Hệ thống AI đang phân tích dữ liệu..."; setMessages(prev => [...prev, { id: Date.now()+1, text: botRes, sender: 'bot' }]); speak(botRes); }, 1000);
  };
  const startListening = () => {
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) return alert("Trình duyệt không hỗ trợ.");
    const r = new Recognition(); r.lang = 'vi-VN'; setIsListening(true); r.start();
    r.onresult = (e: any) => { setChatInput(e.results[0][0].transcript); handleSendMessage(null, e.results[0][0].transcript); setIsListening(false); }; r.onerror = () => setIsListening(false);
  };
  const toggleFavorite = (c: string) => { const newFavs = favorites.includes(c) ? favorites.filter(x => x !== c) : [...favorites, c]; setFavorites(newFavs); localStorage.setItem('weather_favorites', JSON.stringify(newFavs)); };

  const RenderWeatherEffects = () => {
      if (!weatherQuery.data || !(weatherQuery.data as any).weather) return null;
      const condition = (weatherQuery.data as any).weather[0].main.toLowerCase();
      if (condition.includes('rain')) return <div className="absolute inset-0 z-0 bg-[url('https://i.gifer.com/7scx.gif')] opacity-20 dark:opacity-20 pointer-events-none mix-blend-multiply dark:mix-blend-screen bg-cover"></div>;
      if (condition.includes('clear')) return <div className="absolute top-0 right-0 z-0 pointer-events-none"><div className="w-[600px] h-[600px] bg-yellow-500/20 dark:bg-yellow-500/10 rounded-full blur-[100px] animate-pulse"></div></div>;
      return null;
  };

  return (
    <div className={STYLES.wrapper}>
      <style>
          {`
            @keyframes staggerSlideUp {
              from { opacity: 0; transform: translateY(30px); }
              to { opacity: 1; transform: translateY(0); }
            }
            .stagger-1 { animation: staggerSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards; opacity: 0; }
            .stagger-2 { animation: staggerSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; opacity: 0; }
            .stagger-3 { animation: staggerSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; opacity: 0; }
            
            @keyframes meteor {
                0% { transform: rotate(215deg) translateX(0); opacity: 1; }
                70% { opacity: 1; }
                100% { transform: rotate(215deg) translateX(-1500px); opacity: 0; }
            }
            .meteor-1 { animation: meteor 4s linear infinite; }
            .meteor-2 { animation: meteor 5s linear infinite 2s; }
            .meteor-3 { animation: meteor 6s linear infinite 4s; }

            @keyframes typing {
                from { width: 0; opacity: 0; }
                to { width: 100%; opacity: 1; }
            }
            .animate-typing {
                display: inline-block;
                overflow: hidden;
                white-space: nowrap;
                animation: typing 2.5s steps(40, end) forwards;
            }

            .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(156, 163, 175, 0.5); border-radius: 10px; }
            .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(59, 130, 246, 0.6); }
          `}
      </style>

      {/* BACKGROUND VỚI MƯA SAO BĂNG VÀ LƯỚI GRID */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-opacity duration-500">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000005_1px,transparent_1px),linear-gradient(to_bottom,#00000005_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
          
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-400/20 dark:bg-blue-600/30 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '8s'}}></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-400/10 dark:bg-purple-600/20 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '12s'}}></div>
          
          <div className="absolute top-0 right-[10%] w-[100px] h-[2px] bg-gradient-to-r from-transparent via-slate-400 dark:via-white to-transparent meteor-1 hidden dark:block"></div>
          <div className="absolute top-[20%] right-[-10%] w-[150px] h-[2px] bg-gradient-to-r from-transparent via-blue-300 dark:via-blue-200 to-transparent meteor-2 hidden dark:block"></div>
          <div className="absolute top-[-10%] right-[30%] w-[120px] h-[2px] bg-gradient-to-r from-transparent via-slate-400 dark:via-white to-transparent meteor-3 hidden dark:block"></div>
      </div>
      <RenderWeatherEffects />

      {warnings.length > 0 && (
        <>
            <div className="fixed inset-0 z-[100] border-[8px] border-red-500 dark:border-red-600 pointer-events-none animate-[pulse_1s_infinite] shadow-[inset_0_0_100px_rgba(220,38,38,0.2)] dark:shadow-[inset_0_0_100px_rgba(220,38,38,0.5)]"></div>
            <div className="fixed top-0 left-0 w-full bg-red-500 dark:bg-red-600 z-[101] text-white font-bold px-4 py-1 flex items-center justify-center gap-2 animate-pulse shadow-md">
                <Siren className="animate-spin" size={16}/> CẢNH BÁO NGUY HIỂM ĐANG CÓ HIỆU LỰC
            </div>
        </>
      )}

      <div className={`relative z-10 p-4 md:p-8 max-w-[1600px] mx-auto space-y-6 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        {/* ==========================================
            HEADER 
        ========================================== */}
        <div className={STYLES.headerBar}>
            <div className="flex items-center gap-4 group cursor-pointer">
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20 dark:shadow-purple-500/30 transition-transform group-hover:rotate-12 duration-300">
                    <CloudSun className="text-white" size={32} strokeWidth={2.5} />
                </div>
                <div>
                    <h1 className="text-2xl font-black tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 dark:from-white dark:via-blue-100 dark:to-purple-200">
                        WEATHER PRO
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-widest uppercase">Professional Forecast</p>
                </div>
            </div>

            <div className="flex items-center gap-6 bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-6 py-2.5 rounded-2xl backdrop-blur-md hover:bg-slate-200/50 dark:hover:bg-white/10 transition-colors duration-300 shadow-inner">
                <div className="hidden xl:flex items-center gap-2 border-r border-slate-300 dark:border-white/10 pr-6">
                    <Compass size={18} className="text-blue-500 dark:text-blue-400 animate-[spin_4s_linear_infinite]"/>
                    <div className="text-xs font-mono text-slate-600 dark:text-slate-300 font-medium">
                        <p>21.02° N</p><p>105.83° E</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Cập nhật lúc</p>
                        <p className={`text-sm font-bold ${STYLES.textPrimary}`}>{lastUpdated}</p>
                    </div>
                    <button onClick={handleRefresh} className={`p-2 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-500 hover:text-white dark:hover:bg-blue-500 dark:hover:text-white transition-all hover:rotate-180 duration-500 shadow-sm dark:shadow-md ${isRefreshing ? 'animate-spin' : ''}`}><RefreshCcw size={18}/></button>
                </div>

                <div className="w-[1px] h-8 bg-slate-300 dark:bg-white/10"></div>

                <div className="flex bg-slate-200/50 dark:bg-black/30 p-1 rounded-lg border border-slate-300/50 dark:border-white/5">
                    <button onClick={() => setUnit('C')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${unit==='C' ? 'bg-white text-slate-900 shadow-md scale-105' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}>°C</button>
                    <button onClick={() => setUnit('F')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${unit==='F' ? 'bg-white text-slate-900 shadow-md scale-105' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}>°F</button>
                </div>
            </div>
            
            <div className="flex gap-3 items-center flex-wrap justify-end">
                <ThemeToggle />
                <button onClick={() => navigate({ to: '/news' } as any)} className={`${STYLES.navBtn} bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/30 text-purple-600 dark:text-purple-300 hover:bg-purple-500 hover:text-white dark:hover:bg-purple-500 dark:hover:text-white`}><Newspaper size={18} className="group-hover:animate-bounce"/> Tin tức</button>
                <button onClick={() => navigate({ to: '/map' } as any)} className={`${STYLES.navBtn} bg-cyan-50 dark:bg-cyan-500/10 border-cyan-200 dark:border-cyan-500/30 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-white`}><MapIcon size={18} className="group-hover:scale-110 transition-transform"/> Bản đồ</button>
                <button onClick={() => navigate({ to: '/alerts' } as any)} className={`${STYLES.navBtn} ${warnings.length > 0 ? 'bg-red-500 dark:bg-red-600 border-red-500 text-white animate-bounce shadow-red-500/50' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white dark:hover:bg-red-500 dark:hover:text-white'}`}><Bell size={18} className="group-hover:rotate-12 transition-transform"/> Cảnh báo</button>
                <button onClick={() => navigate({ to: '/profile' } as any)} className={`${STYLES.navBtn} bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/30 text-yellow-600 dark:text-yellow-300 hover:bg-yellow-500 hover:text-white dark:hover:bg-yellow-500 dark:hover:text-white`}><User size={18} className="group-hover:scale-110 transition-transform"/> Hồ sơ</button>
                <button onClick={() => { localStorage.removeItem('weather_pro_token'); window.location.href='/login';}} className="p-3 bg-white dark:bg-white/5 hover:bg-red-500 hover:border-red-500 dark:hover:bg-red-500/80 hover:text-white text-slate-500 dark:text-slate-300 border border-slate-200 dark:border-white/10 rounded-xl transition-colors duration-300 shadow-sm"><LogOut size={18}/></button>
            </div>
        </div>

        {/* ==========================================
            SEARCH BAR
        ========================================== */}
        <div className="max-w-2xl mx-auto space-y-4 mb-10">
            <form onSubmit={(e) => { e.preventDefault(); if(input) setCity(input); }} className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 to-indigo-500 dark:from-blue-500 dark:to-purple-600 rounded-2xl opacity-0 group-focus-within:opacity-30 dark:group-focus-within:opacity-40 blur transition duration-500"></div>
                <div className={STYLES.searchBar}>
                    <div className="pl-5"><Search className="text-slate-400 dark:text-slate-400 w-6 h-6 group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400 transition-colors" /></div>
                    <input className="w-full bg-transparent text-slate-900 dark:text-white p-4.5 pl-4 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium text-lg z-10 relative" placeholder="Nhập tên thành phố (VD: Hanoi, Tokyo)..." value={input} onChange={e => setInput(e.target.value)}/>
                    <button type="submit" className="mr-2 p-3 bg-blue-600 rounded-xl hover:bg-blue-700 dark:hover:bg-blue-500 text-white shadow-md dark:shadow-[0_0_15px_rgba(37,99,235,0.5)] z-10 relative active:scale-95 transition-transform"><Search size={22}/></button>
                </div>
            </form>
            
            <div className="flex gap-2 justify-center overflow-x-auto pb-2 custom-scrollbar">
                {popularCities.map((c) => (
                    <button key={c.name} onClick={() => setCity(c.name)} className={`px-5 py-2 rounded-full text-sm font-bold border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1e293b]/50 hover:bg-slate-50 dark:hover:bg-white/15 hover:border-blue-300 dark:hover:border-blue-400/50 flex items-center gap-2 transition-all hover:-translate-y-1 whitespace-nowrap shadow-sm dark:shadow-md text-slate-700 dark:text-white`}>
                        <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${c.color} animate-pulse`}></span>
                        {c.name}
                    </button>
                ))}
                {favorites.length > 0 && <div className="w-[1px] bg-slate-300 dark:bg-white/20 mx-2 h-6 self-center"></div>}
                {favorites.map(f => (
                    <button key={f} onClick={() => setCity(f)} className="px-5 py-2 rounded-full text-sm font-bold border border-yellow-300 dark:border-yellow-500/40 bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-500/20 flex items-center gap-2 transition-all hover:-translate-y-1 shadow-sm dark:shadow-md">
                        <Star size={14} className="fill-yellow-400 text-yellow-400"/> {f}
                        <Trash2 size={14} className="opacity-50 hover:text-red-500 dark:hover:text-red-400 hover:opacity-100 hover:scale-110 transition-all" onClick={(e)=>{e.stopPropagation(); toggleFavorite(f)}}/>
                    </button>
                ))}
            </div>
        </div>

        {weatherQuery.data && (weatherQuery.data as any).weather && (
            (() => {
                const currentName = (weatherQuery.data as any).name;
                const isFav = favorites.includes(currentName);
                const weatherDescription = (weatherQuery.data as any).weather[0].description;
                const tempC = (weatherQuery.data as any).main.temp;
                const windDeg = (weatherQuery.data as any).wind.deg;
                
                const aqiProgress = 125 - (42/100)*125;
                const uvProgress = 125 - (3.5/10)*125;

                return (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                        
                        {/* ================= CỘT 1 (TRÁI): THỜI GIAN, AQI SVG & QUỸ ĐẠO MẶT TRỜI ================= */}
                        <div className="xl:col-span-3 flex flex-col gap-5 h-full overflow-y-auto custom-scrollbar pr-1 stagger-1">
                            
                            <div className={`${STYLES.card} justify-between !h-auto bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-600/20 dark:to-indigo-600/20 border-blue-200 dark:border-blue-500/30`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-blue-500 rounded-xl text-white shadow-lg dark:shadow-[0_0_15px_rgba(59,130,246,0.6)] group-hover:scale-110 transition-transform"><Clock size={24}/></div>
                                    <span className="text-xs font-bold bg-blue-100 dark:bg-blue-500/30 px-3 py-1.5 rounded-lg text-blue-700 dark:text-blue-100 uppercase tracking-wider border border-blue-200 dark:border-blue-400/30 shadow-sm dark:shadow-inner">{getGreeting()}</span>
                                </div>
                                <div>
                                    <div className={`text-5xl font-black tracking-tight drop-shadow-sm dark:drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] mb-1 ${STYLES.textPrimary}`}>{currentTime.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</div>
                                    <div className="text-sm text-blue-600 dark:text-blue-200 font-semibold">{currentTime.toLocaleDateString('vi-VN', {weekday: 'long', day: '2-digit', month: 'long'})}</div>
                                </div>
                            </div>

                            <div className={`${STYLES.card} !h-auto bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-green-600/20 dark:to-emerald-600/20 border-green-200 dark:border-green-500/30`}>
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="p-3 bg-green-500 rounded-xl text-white shadow-lg dark:shadow-[0_0_15px_rgba(34,197,94,0.6)] group-hover:rotate-12 transition-transform"><Activity size={24}/></div>
                                    <h3 className="font-bold text-green-800 dark:text-green-100 text-lg">Chỉ số Môi trường</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-white dark:bg-black/30 rounded-2xl p-4 flex flex-col items-center justify-center border border-green-100 dark:border-white/5 hover:bg-green-50 dark:hover:bg-black/50 transition-colors shadow-sm dark:shadow-inner">
                                        <div className="relative w-16 h-16 mb-2">
                                            <svg className="w-full h-full transform -rotate-90">
                                                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-200 dark:text-white/10" />
                                                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray={176} strokeDashoffset={aqiProgress} className="text-green-500 dark:text-green-400 transition-all duration-1000" strokeLinecap="round"/>
                                            </svg>
                                            <div className={`absolute inset-0 flex items-center justify-center font-black text-lg ${STYLES.textPrimary}`}>42</div>
                                        </div>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${STYLES.textSecondary}`}>AQI Index</span>
                                        <div className="text-[10px] bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 px-2 py-0.5 rounded font-bold border border-green-200 dark:border-green-500/30">TỐT</div>
                                    </div>
                                    
                                    <div className="bg-white dark:bg-black/30 rounded-2xl p-4 flex flex-col items-center justify-center border border-yellow-100 dark:border-white/5 hover:bg-yellow-50 dark:hover:bg-black/50 transition-colors shadow-sm dark:shadow-inner">
                                        <div className="relative w-16 h-16 mb-2">
                                            <svg className="w-full h-full transform -rotate-90">
                                                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-200 dark:text-white/10" />
                                                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray={176} strokeDashoffset={uvProgress} className="text-yellow-500 dark:text-yellow-400 transition-all duration-1000" strokeLinecap="round"/>
                                            </svg>
                                            <div className={`absolute inset-0 flex items-center justify-center font-black text-lg ${STYLES.textPrimary}`}>3.5</div>
                                        </div>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${STYLES.textSecondary}`}>UV Index</span>
                                        <div className="text-[10px] bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 px-2 py-0.5 rounded font-bold border border-yellow-200 dark:border-yellow-500/30">VỪA</div>
                                    </div>
                                </div>
                            </div>

                            <div className={`${STYLES.card} !h-auto flex-1 bg-gradient-to-b from-orange-50 to-purple-50 dark:from-orange-600/20 dark:to-purple-600/20 border-orange-200 dark:border-orange-500/30`}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 bg-orange-500 rounded-xl text-white shadow-lg"><WiSunrise size={26}/></div>
                                        <div><p className="text-[10px] text-orange-600 dark:text-orange-200 uppercase font-bold tracking-widest">Bình minh</p><p className={`font-bold text-lg ${STYLES.textPrimary}`}>{formatTime((weatherQuery.data as any).sys.sunrise)}</p></div>
                                    </div>
                                </div>
                                
                                <div className="w-full h-16 bg-gradient-to-t from-slate-200/50 dark:from-white/5 to-transparent rounded-t-full border-t-2 border-dashed border-orange-300 dark:border-orange-400/50 relative overflow-hidden mt-6 mb-2">
                                   <div className="absolute bottom-0 left-[60%] text-yellow-500 dark:text-yellow-400 -translate-x-1/2 translate-y-1/2 bg-white dark:bg-[#0f172a] rounded-full p-1 shadow-[0_0_15px_rgba(250,204,21,0.5)] dark:shadow-[0_0_15px_rgba(250,204,21,0.8)] z-10 border border-yellow-100 dark:border-none">
                                      <Sun size={20} className="animate-[spin_10s_linear_infinite]" />
                                   </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 ml-auto text-right">
                                        <div><p className="text-[10px] text-purple-600 dark:text-purple-200 uppercase font-bold tracking-widest">Hoàng hôn</p><p className={`font-bold text-lg ${STYLES.textPrimary}`}>{formatTime((weatherQuery.data as any).sys.sunset)}</p></div>
                                        <div className="p-2.5 bg-purple-500 rounded-xl text-white shadow-lg"><WiSunset size={26}/></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ================= CỘT 2 (GIỮA): THỜI TIẾT CHÍNH ================= */}
                        <div className="xl:col-span-5 flex flex-col h-full stagger-2">
                            <div className={`${STYLES.card} flex-1 flex flex-col items-center justify-center text-center relative`}>
                                <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                                <button onClick={() => toggleFavorite(currentName)} className="absolute top-6 right-6 p-3 rounded-full bg-slate-100 dark:bg-black/20 hover:bg-slate-200 dark:hover:bg-white/10 transition-all hover:scale-110 z-20 border border-slate-200 dark:border-white/10" title={isFav ? "Xóa khỏi yêu thích" : "Thêm vào yêu thích"}>
                                    <Star size={24} strokeWidth={isFav ? 0 : 2} className={`${isFav ? "fill-yellow-400 text-yellow-400 drop-shadow-md dark:drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]" : "text-slate-400"} transition-colors`} />
                                </button>
                                
                                <div className="flex items-center gap-3 mb-2 mt-4 z-10">
                                    <MapPin className="text-red-500 dark:text-red-400 animate-bounce" size={32}/>
                                    <h2 className={`text-5xl font-black tracking-tight drop-shadow-sm dark:drop-shadow-lg ${STYLES.textPrimary}`}>{currentName}</h2>
                                </div>
                                <p className="text-blue-700 dark:text-blue-300 font-bold capitalize mb-4 bg-blue-50 dark:bg-blue-500/20 px-6 py-2 rounded-full border border-blue-200 dark:border-blue-400/30 text-lg shadow-sm dark:shadow-inner z-10">{weatherDescription}</p>
                                
                                <div className="relative w-64 h-64 mb-6 transition-transform duration-500 hover:scale-110 group/img z-10">
                                    <div className="absolute inset-0 bg-blue-200/50 dark:bg-blue-500/30 blur-[60px] dark:blur-[80px] rounded-full group-hover/img:bg-blue-300/50 dark:group-hover/img:bg-blue-400/40 transition-colors"></div>
                                    <img 
                                        src={getLocalIcon(weatherDescription)} 
                                        className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.2)] dark:drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] animate-float z-10 relative filter contrast-125"
                                        alt="Weather 3D"
                                    />
                                </div>
                                
                                <div className={`text-[8rem] leading-none font-black mb-2 drop-shadow-xl dark:drop-shadow-2xl tracking-tighter z-10 ${STYLES.textPrimary}`}>
                                    {convertTemp(tempC)}°
                                </div>
                                <p className={`text-sm font-bold mb-8 z-10 tracking-widest uppercase ${STYLES.textSecondary}`}>
                                    Cao: {convertTemp(tempC + 2)}° <span className="mx-2">|</span> Thấp: {convertTemp(tempC - 3)}°
                                </p>

                                <div className="flex items-center gap-2 mb-10 text-sm text-slate-700 dark:text-slate-200 font-medium bg-slate-100 dark:bg-black/30 px-6 py-2 rounded-full border border-slate-200 dark:border-white/10 z-10 overflow-hidden w-[90%] justify-center whitespace-nowrap shadow-sm">
                                    <Sparkles size={18} className="text-yellow-500 dark:text-yellow-400 shrink-0"/>
                                    <span className="animate-typing border-r-2 border-slate-400 dark:border-white pr-1">
                                        {getWeatherAdvice(weatherDescription, tempC)}
                                    </span>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 w-full mt-auto z-10">
                                    <div className="bg-white dark:bg-[#0f172a]/80 p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-inner flex items-center gap-4 hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-[#1e293b] transition-all group/mini hover:-translate-y-1">
                                        <div className="bg-blue-50 dark:bg-blue-500/10 p-2 rounded-xl"><WiHumidity className="text-blue-500 dark:text-cyan-400 group-hover/mini:scale-110 transition-transform" size={40}/></div>
                                        <div className="text-left"><p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${STYLES.textSecondary}`}>Độ ẩm</p><p className={`font-black text-2xl ${STYLES.textPrimary}`}>{(weatherQuery.data as any).main.humidity}%</p></div>
                                    </div>
                                    <div className="bg-white dark:bg-[#0f172a]/80 p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-inner flex items-center gap-4 hover:border-teal-300 dark:hover:border-teal-500/50 hover:bg-slate-50 dark:hover:bg-[#1e293b] transition-all group/mini hover:-translate-y-1">
                                        <div className="bg-teal-50 dark:bg-teal-500/10 p-2 rounded-xl"><WiStrongWind className="text-teal-500 dark:text-teal-400 group-hover/mini:scale-110 transition-transform" size={40}/></div>
                                        <div className="text-left">
                                            <div className="flex gap-1 items-center mb-1">
                                                <p className={`text-[10px] font-bold uppercase tracking-wider ${STYLES.textSecondary}`}>Gió</p>
                                                {windDeg !== undefined && <Navigation size={10} className="text-teal-500/70 dark:text-teal-400/70" style={{ transform: `rotate(${windDeg}deg)` }}/>}
                                            </div>
                                            <p className={`font-black text-xl ${STYLES.textPrimary}`}>{(weatherQuery.data as any).wind.speed} m/s</p>
                                            <p className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">{getWindDirectionText(windDeg)}</p>
                                        </div>
                                    </div>
                                    <div className="bg-white dark:bg-[#0f172a]/80 p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-inner flex items-center gap-4 hover:border-yellow-300 dark:hover:border-yellow-500/50 hover:bg-slate-50 dark:hover:bg-[#1e293b] transition-all group/mini hover:-translate-y-1">
                                        <div className="bg-yellow-50 dark:bg-yellow-500/10 p-2 rounded-xl"><WiBarometer className="text-yellow-500 dark:text-yellow-400 group-hover/mini:scale-110 transition-transform" size={40}/></div>
                                        <div className="text-left"><p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${STYLES.textSecondary}`}>Áp suất</p><p className={`font-black text-xl ${STYLES.textPrimary}`}>{(weatherQuery.data as any).main.pressure} <span className="text-xs">hPa</span></p></div>
                                    </div>
                                    <div className="bg-white dark:bg-[#0f172a]/80 p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-inner flex items-center gap-4 hover:border-red-300 dark:hover:border-red-500/50 hover:bg-slate-50 dark:hover:bg-[#1e293b] transition-all group/mini hover:-translate-y-1">
                                        <div className="bg-red-50 dark:bg-red-500/10 p-2 rounded-xl"><WiThermometer className="text-red-500 dark:text-red-400 group-hover/mini:scale-110 transition-transform" size={40}/></div>
                                        <div className="text-left"><p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${STYLES.textSecondary}`}>Cảm giác</p>
                                            <p className={`font-black text-2xl ${STYLES.textPrimary}`}>{convertTemp((weatherQuery.data as any).main.feels_like)}°</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ================= CỘT 3 (PHẢI): BẢNG DỰ BÁO TABLE ================= */}
                        <div className="xl:col-span-4 flex flex-col h-full stagger-3">
                            <div className={`${STYLES.card} flex-1 flex flex-col h-full`}>
                                <h3 className={`text-xl font-black mb-6 flex items-center gap-3 border-b border-slate-200 dark:border-white/10 pb-5 ${STYLES.textPrimary}`}>
                                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2.5 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.4)] dark:shadow-[0_0_15px_rgba(59,130,246,0.6)] group-hover:rotate-6 transition-transform"><Calendar size={22} className="text-white"/></div>
                                    Dự báo 5 ngày tới
                                </h3>
                                <div className="flex-1 overflow-auto custom-scrollbar pr-2">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="sticky top-0 bg-white/95 dark:bg-[#0f172a] z-10 text-xs text-slate-500 dark:text-slate-300 uppercase font-black shadow-sm dark:shadow-md border-b border-slate-200 dark:border-white/10 backdrop-blur-md">
                                            <tr>
                                                {table.getHeaderGroups().map(hg => hg.headers.map(h => <th key={h.id} className="p-4 tracking-wider">{flexRender(h.column.columnDef.header, h.getContext())}</th>))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                            {table.getRowModel().rows.map(row => (
                                                <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-default group/row">
                                                    {row.getVisibleCells().map(cell => <td key={cell.id} className="p-4 align-middle group-hover/row:translate-x-2 transition-transform duration-300">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="flex justify-between items-center mt-4 pt-5 border-t border-slate-200 dark:border-white/10">
                                    <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="px-5 py-2.5 bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/20 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 transition-all font-bold text-sm text-slate-500 dark:text-slate-400 active:scale-95 shadow-sm dark:shadow-inner">Trước</button>
                                    <span className="text-xs text-blue-600 dark:text-blue-300 font-bold uppercase tracking-widest bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 px-4 py-2 rounded-lg shadow-sm dark:shadow-[0_0_10px_rgba(59,130,246,0.2)]">Trang {table.getState().pagination.pageIndex + 1}</span>
                                    <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="px-5 py-2.5 bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/20 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 transition-all font-bold text-sm text-slate-500 dark:text-slate-400 active:scale-95 shadow-sm dark:shadow-inner">Sau</button>
                                </div>
                            </div>
                        </div>

                    </div>
                );
            })()
        )}
      </div>

      {/* ==========================================
          CHATBOT AI (Floating)
      ========================================== */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {isChatOpen && (
            <div className={`bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-3xl border border-slate-200 dark:border-blue-500/30 w-80 md:w-[400px] rounded-3xl overflow-hidden shadow-2xl dark:shadow-[0_20px_60px_rgba(0,0,0,0.8)] mb-4 animate-in slide-in-from-bottom-5 duration-300`}>
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-5 flex justify-between items-center text-white font-bold shadow-lg">
                    <div className="flex gap-2 items-center"><Bot size={22} className="animate-bounce"/> Trợ lý AI Khí Tượng</div>
                    <X size={22} onClick={() => setIsChatOpen(false)} className="cursor-pointer hover:scale-125 transition-transform hover:text-red-300"/>
                </div>
                <div className="h-80 bg-slate-50/50 dark:bg-transparent p-5 overflow-y-auto custom-scrollbar flex flex-col gap-4 text-sm relative">
                    {messages.map(m => (
                        <div key={m.id} className={`p-4 rounded-2xl max-w-[85%] shadow-md animate-in fade-in slide-in-from-bottom-2 ${m.sender==='user'?'ml-auto bg-gradient-to-tr from-blue-600 to-cyan-500 text-white':'bg-white dark:bg-[#1e293b]/90 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10 rounded-tl-none leading-relaxed'}`}>
                            {m.text}
                        </div>
                    ))} 
                    <div ref={messagesEndRef}/>
                </div>
                <div className="p-4 bg-slate-100 dark:bg-[#050b14] border-t border-slate-200 dark:border-white/10 flex gap-3 items-center">
                    <button onClick={startListening} className={`p-3.5 rounded-xl transition-colors shadow-sm dark:shadow-inner border ${isListening ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 animate-pulse border-red-300 dark:border-red-500/50' : 'bg-white dark:bg-white/5 text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 border-slate-200 dark:border-white/5'}`}>
                        <Mic size={20}/>
                    </button>
                    <form onSubmit={(e)=>handleSendMessage(e)} className="flex-1 flex gap-2">
                        <input className={`flex-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-inner rounded-xl px-5 text-slate-900 dark:text-white outline-none focus:border-blue-400 dark:focus:border-blue-500/80 transition-colors font-medium`} value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Nhắn tin cho AI..."/>
                        <button disabled={!chatInput.trim()} className="p-3.5 bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shadow-md dark:shadow-[0_0_15px_rgba(59,130,246,0.5)]"><Send size={20}/></button>
                    </form>
                </div>
            </div>
        )}
        
        <div className="relative group">
            {!isChatOpen && <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-30 dark:opacity-40"></div>}
            <button onClick={() => setIsChatOpen(!isChatOpen)} className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-[0_10px_20px_rgba(59,130,246,0.5)] dark:shadow-[0_10px_30px_rgba(59,130,246,0.8)] flex items-center justify-center hover:scale-110 transition-all z-50 border-2 border-white/20 dark:border-blue-300/50 relative">
                {isChatOpen ? <X size={32} className="text-white"/> : <Bot size={32} className="text-white drop-shadow-md"/>}
            </button>
        </div>
      </div>
    </div>
  );
};