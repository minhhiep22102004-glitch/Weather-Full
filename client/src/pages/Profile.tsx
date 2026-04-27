import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import axios from 'axios';
import { 
  ArrowLeft, Camera, Save, User, Mail, Phone, MapPin, 
  Shield, Calendar, CheckCircle, Loader2, Sparkles, CreditCard, Activity 
} from 'lucide-react';

const API_URL = 'http://localhost:5002/api';

// --- STYLES ĐỒNG BỘ DEEP SPACE ---
const STYLES = {
    wrapper: "min-h-screen w-full relative overflow-y-auto font-sans pb-20 bg-[#050b14] text-white transition-colors duration-500 selection:bg-blue-500/30",
    card: "bg-[#0f172a]/70 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-[0_8px_30px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-500 hover:border-white/20 hover:shadow-[0_20px_50px_rgba(59,130,246,0.15)] flex flex-col group", 
    inputBase: "w-full bg-[#050b14]/50 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-slate-500 focus:bg-[#1e293b]/50 focus:border-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-300 shadow-inner",
    iconInput: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors duration-300"
};

export const Profile = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true); // Để làm skeleton
  const [msg, setMsg] = useState({ type: '', content: '' });

  const [formData, setFormData] = useState({
    name: '', email: '', role: '', phone: '', address: '', bio: '', avatar: '', joinDate: '', status: ''
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      const savedUser = JSON.parse(localStorage.getItem('user_info') || '{}');
      if (!savedUser.email) return; 

      try {
        const res = await axios.post(`${API_URL}/user-info`, { email: savedUser.email });
        setFormData(prev => ({ ...prev, ...res.data }));
      } catch (error) {
        console.error("Lỗi lấy profile:", error);
        setFormData(prev => ({ ...prev, ...savedUser }));
      } finally {
          // Delay nhỏ để show hiệu ứng load đẹp mắt
          setTimeout(() => setInitialLoad(false), 800);
      }
    };
    fetchUserProfile();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) return alert("Ảnh quá lớn! Vui lòng chọn ảnh dưới 5MB");
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMsg({ type: '', content: '' });
    try {
      const res = await axios.put(`${API_URL}/users/profile`, formData);
      localStorage.setItem('user_info', JSON.stringify(res.data.user));
      setMsg({ type: 'success', content: '✅ Hồ sơ đã được đồng bộ lên hệ thống!' });
      setTimeout(() => setMsg({ type: '', content: '' }), 4000);
    } catch (error) {
      console.error(error);
      setMsg({ type: 'error', content: '❌ Lỗi kết nối vệ tinh. Vui lòng thử lại sau.' });
    } finally {
      setLoading(false);
    }
  };

  // --- SKELETON LOADING (Giống trang News) ---
  if (initialLoad) return (
    <div className="min-h-screen w-full bg-[#050b14] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="relative w-32 h-32 border border-blue-500/30 rounded-full flex items-center justify-center">
            <Activity size={32} className="text-blue-500 animate-pulse"/>
            <div className="absolute inset-0 rounded-full border-t-2 border-blue-500 animate-[spin_2s_linear_infinite]"></div>
        </div>
        <p className="mt-4 text-blue-400 font-bold tracking-widest uppercase text-sm animate-pulse">Truy xuất dữ liệu nhân sự...</p>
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

      {/* BACKGROUND DEEP SPACE CHUẨN MỰC */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.25] mix-blend-screen starry-bg"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050B14]/90 via-[#0A1128]/95 to-[#050B14]"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
          
          <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '10s'}}></div>
          <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[150px] animate-pulse" style={{animationDuration: '14s'}}></div>
          
          <div className="absolute top-0 right-[10%] w-[100px] h-[2px] bg-gradient-to-r from-transparent via-white to-transparent meteor-1"></div>
          <div className="absolute top-[20%] right-[-10%] w-[150px] h-[2px] bg-gradient-to-r from-transparent via-blue-200 to-transparent meteor-2"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto p-6 md:p-10 h-screen overflow-y-auto custom-scrollbar">
        
        {/* ==========================================
            HEADER 
        ========================================== */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 border-b border-white/10 pb-6 stagger-1">
            <div>
                <button onClick={() => window.history.back()} className="flex items-center gap-2 text-slate-400 hover:text-blue-400 mb-4 text-sm font-bold tracking-widest uppercase transition-colors group">
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform"/> Quay lại bảng điều khiển
                </button>
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-2xl shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                        <User className="text-white" size={32} strokeWidth={2.5}/>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-purple-200 drop-shadow-md">
                        Hồ Sơ Nhân Sự
                    </h1>
                </div>
                <p className="text-slate-400 mt-4 text-base font-medium tracking-wide">Quản lý định danh và quyền truy cập hệ thống của bạn.</p>
            </div>
            
            {/* Thông báo trạng thái (Bật tắt mượt mà) */}
            {msg.content && (
                <div className={`mt-6 md:mt-0 px-6 py-3 rounded-full text-sm font-bold shadow-[0_0_20px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in slide-in-from-top-4 ${msg.type==='success'?'bg-green-500/10 text-green-400 border border-green-500/30':'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                    {msg.content}
                </div>
            )}
        </div>

        {/* ==========================================
            LAYOUT CHÍNH
        ========================================== */}
        <div className="flex flex-col lg:flex-row gap-8 stagger-2">
            
            {/* === CỘT TRÁI: AVATAR CARD (LÕI NĂNG LƯỢNG) === */}
            <div className="w-full lg:w-1/3 space-y-6">
                <div className={`${STYLES.card} p-8 text-center`}>
                    {/* Hào quang nền Card */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] h-[200px] bg-blue-500/20 blur-[60px] rounded-full pointer-events-none"></div>
                    
                    {/* AVATAR UPLOAD (Hiệu ứng Lõi Năng Lượng) */}
                    <div className="relative inline-block mb-8 mt-4 group/avatar">
                        {/* 2 Vòng ngoài quay đều */}
                        <div className="absolute -inset-3 rounded-full border-2 border-dashed border-blue-500/30 animate-[spin_10s_linear_infinite]"></div>
                        <div className="absolute -inset-1 rounded-full border border-blue-400/50 animate-[spin_5s_linear_infinite_reverse]"></div>
                        
                        <div className="w-40 h-40 rounded-full bg-[#0B1221] border-4 border-[#0f172a] flex items-center justify-center overflow-hidden mx-auto shadow-[0_0_30px_rgba(59,130,246,0.3)] relative z-10">
                            {formData.avatar ? (
                                <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover group-hover/avatar:scale-110 transition-transform duration-500" />
                            ) : (
                                <span className="text-6xl font-black text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]">{formData.name?.charAt(0).toUpperCase() || "U"}</span>
                            )}
                        </div>
                        
                        {/* Nút Camera nổi lên */}
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-2 right-2 p-3 bg-blue-600 rounded-full hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(37,99,235,0.8)] border-4 border-[#0B1221] group-hover/avatar:scale-110 z-20"
                        >
                            <Camera size={20} className="text-white"/>
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} hidden accept="image/*" />
                    </div>

                    <h2 className="text-3xl font-black text-white mb-2 drop-shadow-md">{formData.name}</h2>
                    <p className="text-blue-400 font-medium text-sm mb-8 bg-blue-500/10 inline-block px-4 py-1.5 rounded-full border border-blue-500/20">{formData.email}</p>

                    <div className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold border shadow-inner ${formData.role === 'Admin' ? 'bg-purple-500/10 text-purple-300 border-purple-500/30' : 'bg-blue-500/10 text-blue-300 border-blue-500/30'}`}>
                        <Shield size={16}/> {formData.role === 'Admin' ? 'Quyền Administrator' : 'Quyền Thành viên'}
                    </div>
                </div>

                {/* Thống kê nhỏ */}
                <div className={`${STYLES.card} !p-6`}>
                    <h3 className="font-bold text-slate-300 mb-5 flex items-center gap-2 uppercase tracking-widest text-xs"><Sparkles size={16} className="text-yellow-400"/> Security Info</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-black/30 rounded-2xl border border-white/5 shadow-inner">
                            <span className="text-sm text-slate-400 flex items-center gap-3 font-medium"><Calendar size={16} className="text-slate-500"/> Ngày kích hoạt</span>
                            <span className="font-bold text-white tracking-wide">{formData.joinDate || "N/A"}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-black/30 rounded-2xl border border-white/5 shadow-inner">
                            <span className="text-sm text-slate-400 flex items-center gap-3 font-medium"><CheckCircle size={16} className="text-slate-500"/> Trạng thái</span>
                            <span className="text-green-400 text-sm font-bold flex items-center gap-2 bg-green-500/10 px-3 py-1 rounded-lg border border-green-500/20"><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span> {formData.status || 'Active'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* === CỘT PHẢI: FORM CHỈNH SỬA (NEO-FORM) === */}
            <div className={`${STYLES.card} flex-1 !p-8 md:!p-10`}>
                <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
                    <h2 className="text-2xl font-black flex items-center gap-3 text-white tracking-wide">
                        <CreditCard className="text-blue-400"/> Cập nhật định danh
                    </h2>
                </div>

                <div className="space-y-8">
                    {/* Hàng 1 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2.5 group">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2 group-focus-within:text-blue-400 transition-colors">Họ và Tên</label>
                            <div className="relative">
                                <User className={STYLES.iconInput} size={20}/>
                                <input 
                                    value={formData.name} 
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className={STYLES.inputBase}
                                />
                            </div>
                        </div>
                        <div className="space-y-2.5 opacity-60 cursor-not-allowed">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-2">Email (Không thể đổi)</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={20}/>
                                <input value={formData.email} disabled className="w-full bg-[#050b14]/30 border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-slate-500 cursor-not-allowed"/>
                            </div>
                        </div>
                    </div>

                    {/* Hàng 2 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2.5 group">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2 group-focus-within:text-blue-400 transition-colors">Số điện thoại liên lạc</label>
                            <div className="relative">
                                <Phone className={STYLES.iconInput} size={20}/>
                                <input 
                                    value={formData.phone} 
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    placeholder="+84 912..."
                                    className={STYLES.inputBase}
                                />
                            </div>
                        </div>
                        <div className="space-y-2.5 group">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2 group-focus-within:text-blue-400 transition-colors">Khu vực công tác</label>
                            <div className="relative">
                                <MapPin className={STYLES.iconInput} size={20}/>
                                <input 
                                    value={formData.address} 
                                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                                    placeholder="Hà Nội, Việt Nam"
                                    className={STYLES.inputBase}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bio */}
                    <div className="space-y-2.5 group">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2 group-focus-within:text-blue-400 transition-colors">Ghi chú trạm (Bio)</label>
                        <textarea 
                            rows={5}
                            value={formData.bio}
                            onChange={(e) => setFormData({...formData, bio: e.target.value})}
                            placeholder="Nhập thông tin chuyên môn hoặc ghi chú..."
                            className="w-full bg-[#050b14]/50 border border-white/10 rounded-2xl px-6 py-5 text-white placeholder-slate-500 focus:bg-[#1e293b]/50 focus:border-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-300 resize-none shadow-inner leading-relaxed"
                        ></textarea>
                    </div>

                    {/* Nút lưu */}
                    <div className="pt-8 mt-8 flex justify-end">
                        <button 
                            onClick={handleSave}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-2xl font-black shadow-[0_0_25px_rgba(37,99,235,0.4)] flex items-center gap-3 transition-all duration-300 hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:hover:translate-y-0 tracking-wide text-lg"
                        >
                            {loading ? <Loader2 className="animate-spin" size={22}/> : <Save size={22} strokeWidth={2.5}/>} 
                            LƯU DỮ LIỆU
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}