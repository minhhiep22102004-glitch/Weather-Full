import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
    Calendar, Newspaper, ArrowRight, Loader2, Image as ImageIcon, 
    ArrowLeft, Flame, Clock, Eye, Activity 
} from 'lucide-react';

interface NewsArticle {
  _id: string;
  title: string;
  summary: string;
  image: string;
  category: string;
  date: string;
}

// --- STYLES ĐỒNG BỘ DEEP SPACE ---
const STYLES = {
    wrapper: "min-h-screen w-full relative overflow-y-auto font-sans pb-32 bg-[#050b14] text-white transition-colors duration-500 selection:bg-blue-500/30",
    card: "bg-[#0f172a]/70 backdrop-blur-xl border border-white/10 rounded-[1.5rem] shadow-[0_8px_30px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-500 hover:border-blue-400/50 hover:bg-[#1e293b]/80 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(59,130,246,0.25)] flex flex-col group cursor-pointer", 
    filterBtn: "px-5 py-2 rounded-full text-sm font-bold border transition-all duration-300 shadow-lg active:scale-95 whitespace-nowrap",
};

export const News = () => { 
  const [newsList, setNewsList] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('Tất cả'); // [MỚI] State cho bộ lọc

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await axios.get('http://localhost:5002/api/news');
        if (Array.isArray(response.data)) {
           setNewsList(response.data);
        } else {
           setNewsList([]);
        }
      } catch (error) {
        console.error("Lỗi khi tải tin tức:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  // [MỚI] Lấy danh sách các Category độc nhất từ data để làm nút lọc
  const categories = useMemo(() => {
      const cats = newsList.map(n => n.category || 'Tin tức');
      return ['Tất cả', ...Array.from(new Set(cats))];
  }, [newsList]);

  // [MỚI] Lọc bài viết theo Category
  const filteredNews = useMemo(() => {
      if (activeFilter === 'Tất cả') return newsList;
      return newsList.filter(n => (n.category || 'Tin tức') === activeFilter);
  }, [newsList, activeFilter]);

  // --- SKELETON LOADING (Hiệu ứng chờ tải dữ liệu xịn xò) ---
  if (loading) return (
    <div className="min-h-screen w-full bg-[#050b14] p-6 md:p-10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
            <div className="w-1/3 h-12 bg-white/5 rounded-xl animate-pulse mb-12"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Giả lập 3 thẻ đang tải */}
                {[1,2,3].map(i => (
                    <div key={i} className={`bg-[#0f172a]/50 rounded-[1.5rem] border border-white/5 h-[400px] flex flex-col p-4 animate-pulse ${i === 1 ? 'md:col-span-2' : ''}`}>
                        <div className="w-full h-48 bg-white/5 rounded-xl mb-4"></div>
                        <div className="w-1/4 h-4 bg-white/5 rounded-full mb-4"></div>
                        <div className="w-3/4 h-8 bg-white/5 rounded-xl mb-3"></div>
                        <div className="w-full h-16 bg-white/5 rounded-xl mb-4"></div>
                    </div>
                ))}
            </div>
            {/* Vòng Radar ở giữa màn hình */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="relative w-32 h-32 border border-blue-500/30 rounded-full flex items-center justify-center">
                    <Activity size={32} className="text-blue-500 animate-pulse"/>
                    <div className="absolute inset-0 rounded-full border-t-2 border-blue-500 animate-[spin_2s_linear_infinite]"></div>
                </div>
                <p className="mt-4 text-blue-400 font-bold tracking-widest uppercase text-sm animate-pulse">Đang đồng bộ dữ liệu...</p>
            </div>
        </div>
    </div>
  );

  return (
    <div className={STYLES.wrapper}>
      {/* CSS ANIMATIONS ĐỒNG BỘ TỪ DASHBOARD */}
      <style>
          {`
            @keyframes staggerSlideUp {
              from { opacity: 0; transform: translateY(40px); }
              to { opacity: 1; transform: translateY(0); }
            }
            .stagger-1 { animation: staggerSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards; opacity: 0; }
            .stagger-2 { animation: staggerSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; opacity: 0; }
            
            @keyframes meteor {
                0% { transform: rotate(215deg) translateX(0); opacity: 1; }
                70% { opacity: 1; }
                100% { transform: rotate(215deg) translateX(-1500px); opacity: 0; }
            }
            .meteor-1 { animation: meteor 4s linear infinite; }
            .meteor-2 { animation: meteor 5s linear infinite 2s; }
            
            .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(59, 130, 246, 0.6); }

            .starry-bg { background-image: url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2594&auto=format&fit=crop'); }
          `}
      </style>

      {/* BACKGROUND DEEP SPACE */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.25] mix-blend-screen starry-bg"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050B14]/90 via-[#0A1128]/95 to-[#050B14]"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
          
          <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '10s'}}></div>
          <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '14s'}}></div>
          
          <div className="absolute top-0 right-[10%] w-[100px] h-[2px] bg-gradient-to-r from-transparent via-white to-transparent meteor-1"></div>
          <div className="absolute top-[20%] right-[-10%] w-[150px] h-[2px] bg-gradient-to-r from-transparent via-blue-200 to-transparent meteor-2"></div>
      </div>

      {/* CONTAINER CHÍNH */}
      <div className="relative z-10 max-w-[1400px] mx-auto p-6 md:p-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-white/10 pb-6 stagger-1">
            <div>
                <button onClick={() => window.history.back()} className="flex items-center gap-2 text-slate-400 hover:text-blue-400 mb-4 text-sm font-bold tracking-widest uppercase transition-colors group">
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform"/> Quay lại Dashboard
                </button>
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-2xl shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                        <Newspaper className="text-white" size={32} strokeWidth={2.5}/>
                    </div>
                    <h1 className="text-4xl md:text-[2.75rem] font-black tracking-tight text-white drop-shadow-md">
                        Tin Tức Khí Tượng
                    </h1>
                </div>
                <p className="text-slate-400 mt-4 text-base font-medium tracking-wide">Cập nhật cảnh báo và dữ liệu phân tích chuyên sâu.</p>
            </div>
            
            <div className="mt-6 md:mt-0 flex items-center gap-3 bg-[#0f172a]/80 border border-white/10 px-4 py-2 rounded-full backdrop-blur-md shadow-inner">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping relative"><span className="absolute inset-0 bg-red-500 rounded-full"></span></span>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Live Updates</span>
            </div>
        </div>

        {/* [TÍNH NĂNG MỚI] THANH LỌC DANH MỤC */}
        {categories.length > 1 && (
            <div className="flex gap-3 overflow-x-auto custom-scrollbar pb-4 mb-8 stagger-1">
                {categories.map(cat => (
                    <button 
                        key={cat} 
                        onClick={() => setActiveFilter(cat)}
                        className={`${STYLES.filterBtn} ${activeFilter === cat ? 'bg-blue-600 border-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        )}

        {filteredNews.length === 0 && (
            <div className="text-center p-16 bg-[#1e293b]/40 rounded-[2rem] border border-white/5 backdrop-blur-2xl shadow-2xl stagger-2">
                <div className="bg-white/5 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-inner">
                    <ImageIcon size={40} className="text-slate-500"/>
                </div>
                <p className="text-2xl font-bold text-white mb-2">Chưa có bản tin nào</p>
                <p className="text-slate-400">Không tìm thấy bài viết nào trong danh mục này.</p>
            </div>
        )}

        {/* DANH SÁCH BÀI VIẾT (LAYOUT MỚI: BÀI ĐẦU TIÊN TO HƠN) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 stagger-2">
          {filteredNews.map((news, index) => {
            // Xác định bài nổi bật (Bài đầu tiên của mục Tất cả)
            const isFeatured = index === 0 && activeFilter === 'Tất cả';

            return (
            <div 
                key={news._id} 
                className={`${STYLES.card} ${isFeatured ? 'md:col-span-2 lg:col-span-2 md:flex-row' : 'flex-col'}`}
                style={{ animationDelay: `${0.1 * index}s` }} 
            >
              {/* Phần Ảnh */}
              <div className={`${isFeatured ? 'md:w-1/2 h-64 md:h-auto md:-my-6 md:-ml-6 md:mr-6 mb-6' : 'h-56 -mx-6 -mt-6 mb-6'} overflow-hidden relative border-b md:border-b-0 md:border-r border-white/10`}>
                 <div className={`absolute inset-0 z-10 ${isFeatured ? 'bg-gradient-to-r from-transparent to-[#0f172a] hidden md:block' : 'bg-gradient-to-t from-[#0f172a] to-transparent'}`}></div>
                 {/* Lớp phủ cho mobile của bài nổi bật */}
                 {isFeatured && <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0f172a] to-transparent md:hidden"></div>}
                 
                 <img 
                    src={news.image || "https://images.unsplash.com/photo-1590055531615-f16d36ffe8ec?q=80&w=1000&auto=format&fit=crop"}
                    alt={news.title} 
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 filter contrast-110"
                    onError={(e) => (e.currentTarget.src = 'https://images.unsplash.com/photo-1590055531615-f16d36ffe8ec?q=80&w=1000&auto=format&fit=crop')} 
                  />
                  
                  {/* Category Badge & Hot Badge */}
                  <div className="absolute top-4 left-4 z-20 flex gap-2">
                      {isFeatured && (
                          <div className="bg-gradient-to-r from-orange-500 to-red-500 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-lg uppercase tracking-wider flex items-center gap-1">
                              <Flame size={14}/> HOT
                          </div>
                      )}
                      <div className="bg-blue-600/80 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold text-white border border-white/20 shadow-lg uppercase tracking-wider">
                          {news.category || "Tin tức"}
                      </div>
                  </div>
              </div>

              {/* Phần Nội Dung */}
              <div className={`flex flex-col flex-1 ${isFeatured ? 'justify-center' : ''}`}>
                {/* Meta Data (Giờ, View, Read Time) */}
                <div className="flex items-center flex-wrap gap-4 text-xs font-bold text-slate-400 mb-3 uppercase tracking-widest">
                    <span className="flex items-center gap-1 text-blue-400"><Calendar size={14}/> {news.date || "Vừa xong"}</span>
                    <span className="flex items-center gap-1"><Clock size={14}/> {Math.floor(Math.random() * 5) + 2} Phút đọc</span>
                    <span className="flex items-center gap-1"><Eye size={14}/> {(Math.random() * 5 + 1).toFixed(1)}k</span>
                </div>

                {/* Tiêu đề */}
                <h2 className={`${isFeatured ? 'text-2xl md:text-3xl lg:text-4xl' : 'text-xl'} font-black mb-4 line-clamp-3 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:to-purple-400 transition-all duration-300 leading-snug tracking-tight`}>
                    {news.title}
                </h2>

                {/* Tóm tắt */}
                <p className={`text-slate-400 line-clamp-3 mb-6 flex-1 leading-relaxed ${isFeatured ? 'text-base md:text-lg' : 'text-sm'}`}>
                    {news.summary}
                </p>

                {/* Footer Card - Nút Xem chi tiết */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-slate-300 font-bold text-sm mt-auto group-hover:text-white transition-colors">
                    <span className="tracking-wide">Đọc chi tiết</span>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-blue-600 group-hover:border-blue-500 group-hover:shadow-[0_0_15px_rgba(59,130,246,0.6)] transition-all duration-300">
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform"/>
                    </div>
                </div>
              </div>
            </div>
          )})}
        </div>

      </div>
    </div>
  );
};