import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import axios from 'axios';
import { 
  ArrowLeft, AlertTriangle, MapPin, Calendar, 
  Megaphone, Shield, Loader2, ChevronRight, Flame, Info, Siren, Activity 
} from 'lucide-react';

interface IWarning {
    _id: string;
    title: string;
    level: string;
    location: string;
    content: string;
    date: string;
}

// --- STYLES ĐỒNG BỘ: PREMIUM NEO-SPACE (ALERT THEME) ---
const STYLES = {
    wrapper: "min-h-screen w-full relative overflow-y-auto font-sans pb-32 bg-[#050b14] text-white transition-colors duration-500 selection:bg-red-500/30",
    card: "bg-[#0f172a]/70 backdrop-blur-2xl border border-white/10 rounded-[1.5rem] shadow-[0_8px_30px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-500 hover:border-red-500/40 hover:bg-[#1e293b]/80 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(220,38,38,0.2)] flex flex-col group cursor-pointer",
};

export const Alerts = () => {
    const navigate = useNavigate();
    const [warnings, setWarnings] = useState<IWarning[]>([]);
    const [loading, setLoading] = useState(true);

    // --- GỌI API ---
    useEffect(() => {
        const fetchWarnings = async () => {
            try {
                // Lưu ý: Port của bạn ở đây là 5001 theo code cũ
                const res = await axios.get('http://localhost:5001/api/warnings');
                setWarnings(res.data);
            } catch (error) {
                console.error("Lỗi lấy cảnh báo:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchWarnings();
    }, []);

    // Helper: Chọn màu sắc dựa trên cấp độ (Neo-Space Glow Style)
    const getLevelStyle = (level: string) => {
        if (level.includes('5') || level.includes('Thảm họa')) return 'bg-red-600/80 border-red-400 shadow-[0_0_15px_rgba(220,38,38,0.8)] text-white';
        if (level.includes('4')) return 'bg-orange-500/80 border-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.8)] text-white';
        if (level.includes('3')) return 'bg-yellow-500/80 border-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.8)] text-slate-900';
        return 'bg-blue-600/80 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.8)] text-white';
    };

    // Helper: Chọn ảnh nền minh họa
    const getBgImage = (index: number) => {
        const images = [
            "https://images.unsplash.com/photo-1454789476662-53eb23ba5907?q=80&w=2552&auto=format&fit=crop", // Bão (Hero)
            "https://images.unsplash.com/photo-1594967396001-f2cb6c1356e6?q=80&w=1000&auto=format&fit=crop", // Lũ
            "https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?q=80&w=1000&auto=format&fit=crop", // Hạn hán/Sạt lở
        ];
        return images[index % images.length];
    };

    // --- SKELETON LOADING SIÊU CẤP ---
    if (loading) return (
        <div className="min-h-screen w-full bg-[#050b14] flex flex-col items-center justify-center relative overflow-hidden">
            <div className="relative w-40 h-40 border-2 border-red-500/30 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.2)]">
                <Shield size={48} className="text-red-500 animate-pulse"/>
                <div className="absolute inset-0 rounded-full border-t-4 border-red-500 animate-[spin_1.5s_linear_infinite]"></div>
            </div>
            <p className="mt-6 text-red-400 font-bold tracking-widest uppercase text-sm animate-pulse">Đang quét rủi ro toàn cầu...</p>
        </div>
    );

    return (
        <div className={STYLES.wrapper}>
            {/* CSS ANIMATIONS ĐỒNG BỘ */}
            <style>
                {`
                  @keyframes staggerSlideUp {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                  .stagger-1 { animation: staggerSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards; opacity: 0; }
                  .stagger-2 { animation: staggerSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; opacity: 0; }
                  
                  /* Sao băng vệt cam/đỏ */
                  @keyframes meteor-alert {
                      0% { transform: rotate(215deg) translateX(0); opacity: 1; }
                      70% { opacity: 1; }
                      100% { transform: rotate(215deg) translateX(-1500px); opacity: 0; }
                  }
                  .meteor-1 { animation: meteor-alert 4s linear infinite; }
                  .meteor-2 { animation: meteor-alert 5s linear infinite 2s; }
                  
                  /* Hiệu ứng tia quét đỏ của thẻ Hero */
                  @keyframes scanline {
                      0% { transform: translateY(-100%); }
                      50% { transform: translateY(100%); opacity: 0.5; }
                      100% { transform: translateY(300%); opacity: 0; }
                  }
                  .animate-scan { animation: scanline 4s ease-in-out infinite; }
                  
                  .starry-bg { background-image: url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2594&auto=format&fit=crop'); }
                `}
            </style>

            {/* BACKGROUND DEEP SPACE (TÔNG ĐỎ CẢNH BÁO) */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.3] mix-blend-screen starry-bg"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-[#050b14]/90 via-[#1a0505]/80 to-[#050b14]"></div>
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
                
                {/* Quả cầu mờ ảo Đỏ & Cam */}
                <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-red-600/20 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '8s'}}></div>
                <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-orange-600/10 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '12s'}}></div>
                
                {/* Mưa sao băng cảnh báo */}
                <div className="absolute top-0 right-[10%] w-[120px] h-[2px] bg-gradient-to-r from-transparent via-red-400 to-transparent meteor-1"></div>
                <div className="absolute top-[20%] right-[-10%] w-[150px] h-[2px] bg-gradient-to-r from-transparent via-orange-400 to-transparent meteor-2"></div>
            </div>

            <div className="relative z-10 max-w-[1400px] mx-auto p-6 md:p-10">
                
                {/* ==========================================
                    HEADER 
                ========================================== */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-white/10 pb-6 stagger-1">
                    <div>
                        <button onClick={() => navigate({ to: '/' } as any)} className="flex items-center gap-2 text-slate-400 hover:text-red-400 mb-4 text-sm font-bold tracking-widest uppercase transition-colors group">
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform"/> Quay lại Dashboard
                        </button>
                        <div className="flex items-center gap-4">
                            <div className="bg-gradient-to-br from-red-600 to-orange-600 p-3 rounded-2xl shadow-[0_0_25px_rgba(220,38,38,0.5)]">
                                <Megaphone className="text-white animate-pulse" size={32} strokeWidth={2.5}/>
                            </div>
                            <h1 className="text-4xl md:text-[2.75rem] font-black tracking-tight text-white drop-shadow-md">
                                Trung Tâm Cảnh Báo
                            </h1>
                        </div>
                        <p className="text-slate-400 mt-4 text-base font-medium tracking-wide">Thông tin thiên tai khẩn cấp và chỉ đạo phòng chống.</p>
                    </div>
                    
                    {/* Live Indicator */}
                    <div className="mt-6 md:mt-0 flex items-center gap-3 bg-[#1a0505]/80 border border-red-500/30 px-5 py-2.5 rounded-full backdrop-blur-md shadow-[0_0_15px_rgba(220,38,38,0.3)]">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-ping relative"><span className="absolute inset-0 bg-red-500 rounded-full"></span></span>
                        <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Global Alert</span>
                    </div>
                </div>

                {/* ==========================================
                    CONTENT 
                ========================================== */}
                {warnings.length === 0 ? (
                    <div className="text-center p-20 bg-[#0f172a]/50 rounded-[2rem] border border-green-500/20 backdrop-blur-2xl shadow-[0_0_50px_rgba(34,197,94,0.1)] stagger-2">
                        <div className="bg-green-500/10 w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/30 shadow-inner">
                            <Shield size={48} className="text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]"/>
                        </div>
                        <h2 className="text-3xl font-black text-green-400 mb-2 tracking-wide">Hệ thống An Toàn</h2>
                        <p className="text-lg text-slate-400">Không phát hiện rủi ro thiên tai nào trên toàn quốc.</p>
                    </div>
                ) : (
                    <div className="space-y-12">
                        
                        {/* 1. HERO SECTION (CẢNH BÁO CAO NHẤT) */}
                        <div className="group relative w-full h-[450px] md:h-[550px] rounded-[2rem] overflow-hidden border border-red-500/40 shadow-[0_20px_60px_rgba(220,38,38,0.25)] transition-all stagger-1">
                            
                            {/* Ảnh nền */}
                            <img 
                                src={getBgImage(0)} 
                                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 filter grayscale-[30%] contrast-125"
                                alt="Disaster Background"
                            />
                            
                            {/* Lớp phủ đỏ đen sâu thẳm */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#050b14] via-[#050b14]/80 to-transparent"></div>
                            
                            {/* Hiệu ứng tia quét ngang (Radar scan) */}
                            <div className="absolute top-0 left-0 w-full h-[150px] bg-gradient-to-b from-transparent via-red-500/20 to-transparent animate-scan pointer-events-none"></div>
                            
                            {/* Nội dung Hero */}
                            <div className="absolute bottom-0 left-0 p-8 md:p-14 w-full md:w-[80%] z-10">
                                <div className="flex flex-wrap items-center gap-3 mb-5">
                                    <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest backdrop-blur-md flex items-center gap-2 ${getLevelStyle(warnings[0].level)} animate-pulse`}>
                                        <Siren size={16}/> {warnings[0].level}
                                    </span>
                                    <span className="bg-[#050b14]/80 backdrop-blur-md text-slate-200 px-4 py-2 rounded-xl text-xs font-bold border border-white/10 flex items-center gap-2 shadow-lg">
                                        <MapPin size={16} className="text-red-400"/> {warnings[0].location}
                                    </span>
                                </div>
                                
                                <h2 className="text-4xl md:text-6xl font-black mb-5 leading-tight text-white drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)] tracking-tight">
                                    {warnings[0].title}
                                </h2>
                                
                                <div className="border-l-4 border-red-500 pl-5 bg-gradient-to-r from-red-950/80 to-transparent py-3 rounded-r-2xl mb-8 backdrop-blur-sm">
                                    <p className="text-slate-300 text-lg line-clamp-2 font-medium leading-relaxed">
                                        {warnings[0].content}
                                    </p>
                                </div>
                                
                                <div className="flex items-center gap-6 text-sm text-slate-400 font-bold tracking-widest uppercase">
                                    <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-white/5"><Calendar size={16} className="text-blue-400"/> {warnings[0].date}</span>
                                    <span className="text-red-500 flex items-center gap-2 bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20"><AlertTriangle size={16}/> KHẨN CẤP</span>
                                </div>
                            </div>
                        </div>

                        {/* 2. GRID LIST (CÁC CẢNH BÁO KHÁC) */}
                        {warnings.length > 1 && (
                            <div className="stagger-2">
                                <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
                                    <Flame size={28} className="text-orange-500"/> Các khu vực ảnh hưởng khác
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {warnings.slice(1).map((w, index) => (
                                        <div key={w._id} className={STYLES.card}>
                                            
                                            {/* Phần Ảnh Thumbnail */}
                                            <div className="h-48 -mx-6 -mt-6 mb-6 overflow-hidden relative border-b border-white/5">
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] to-transparent z-10"></div>
                                                <img 
                                                    src={getBgImage(index + 1)} 
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 filter contrast-125 grayscale-[20%]"
                                                    alt="Thumb"
                                                />
                                                {/* Lớp phủ đỏ khi hover */}
                                                <div className="absolute inset-0 bg-red-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
                                                
                                                {/* Badge Level */}
                                                <div className="absolute top-4 left-4 z-20">
                                                    <span className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest backdrop-blur-md ${getLevelStyle(w.level)}`}>
                                                        {w.level}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Nội dung */}
                                            <div className="flex flex-col flex-1">
                                                <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest">
                                                    <span className="flex items-center gap-1.5"><Calendar size={14}/> {w.date}</span>
                                                    <span className="flex items-center gap-1.5 text-orange-400 bg-orange-500/10 px-2 py-1 rounded-md border border-orange-500/20"><MapPin size={12}/> {w.location}</span>
                                                </div>
                                                
                                                <h3 className="text-xl font-black mb-4 line-clamp-2 text-white group-hover:text-red-400 transition-colors leading-snug">
                                                    {w.title}
                                                </h3>
                                                
                                                <div className="p-4 bg-red-500/5 rounded-xl border border-red-500/10 mb-6 flex-1 shadow-inner group-hover:bg-red-500/10 transition-colors">
                                                    <p className="text-slate-300 text-sm line-clamp-3 leading-relaxed">
                                                        <Info size={16} className="inline mr-2 text-red-400"/>
                                                        {w.content}
                                                    </p>
                                                </div>
                                                
                                                {/* Footer Card */}
                                                <div className="pt-4 border-t border-white/10 flex items-center justify-between mt-auto">
                                                    <span className="text-xs font-bold text-slate-500 tracking-widest uppercase">Phòng chống thiên tai</span>
                                                    <button className="text-red-400 font-bold text-sm flex items-center gap-1 group-hover:translate-x-1 group-hover:text-red-300 transition-all">
                                                        Xem chỉ thị <ChevronRight size={18}/>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};