import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ThemeToggle } from '@/components/ThemeToggle';
// ĐÃ BỔ SUNG ĐẦY ĐỦ CÁC ICON BỊ THIẾU (Newspaper, Users, Settings, Folder...)
import { 
  LogOut, Search, Trash2, Plus, Edit, Activity, Bell, Save, Lock, 
  RefreshCcw, Check, X, Loader2, User, FileText, Link as LinkIcon, 
  AlertTriangle, CheckCircle, Database, HelpCircle, Megaphone, 
  MessageSquare, ChevronDown, Sun, Moon, Upload, Key, Send, Layout, Type,
  Newspaper, Users, Settings, Folder
} from 'lucide-react';
import axios from 'axios';

// IMPORT "CSS" & DATA TỪ FILE CONFIG 
import { getThemeClasses, getAccentColor, MENU_ITEMS, SYSTEM_APPS, COLOR_PALETTE, REPORT_CATEGORIES } from './adminConfig';

const API_URL = 'http://localhost:5002/api';

interface IUser { _id?: string; id?: number | string; name: string; email: string; role: string; status: string; }
interface INews { _id?: string; id?: number | string; title: string; summary: string; image: string; category: string; author: string; date?: string; }
interface IWarning { _id?: string; id?: number | string; title: string; level: string; location: string; content: string; date?: string; }

// --- REUSABLE MODAL COMPONENT ---
const ModalWrapper = ({ isOpen, onClose, title, icon: Icon, children }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-300 p-4">
      <div className="bg-[#1e293b] w-full max-w-2xl p-8 rounded-[2rem] shadow-2xl relative border border-white/10 animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors"><X size={20}/></button>
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 text-white">
          {Icon && <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400"><Icon size={24} /></div>} {title}
        </h2>
        {children}
      </div>
    </div>
  );
};

export const Admin = () => {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('settings');
  const [isTransitioning, setIsTransitioning] = useState(false);

  // --- API States ---
  const [users, setUsers] = useState<IUser[]>([]);
  const [news, setNews] = useState<INews[]>([]);
  const [warnings, setWarnings] = useState<IWarning[]>([]);
  
  // --- UI States ---
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<{isOpen: boolean; message: string; title: string; type: 'danger'|'warning'; onConfirm: () => void}>({ isOpen: false, message: '', title: '', type: 'warning', onConfirm: () => {} });

  // --- Modal & Form States ---
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddNewsOpen, setIsAddNewsOpen] = useState(false);
  const [isAddWarningOpen, setIsAddWarningOpen] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState<string | number | null>(null);
  const [newUser, setNewUser] = useState<IUser>({ name: '', email: '', role: 'User', status: 'Active' });
  const [newArticle, setNewArticle] = useState<INews>({ title: '', summary: '', image: '', category: 'Thời tiết', author: 'Admin' });
  const [newWarning, setNewWarning] = useState<IWarning>({ title: '', level: 'Cấp 1', location: '', content: '' });

  // --- Theme & Settings States ---
  const [uiTheme, setUiTheme] = useState<'dark'|'light'>('dark');
  const [activeColor, setActiveColor] = useState('Primary');
  const [typo, setTypo] = useState({ heading: 'Inter SemiBold', body: 'Inter Regular' });
  const [borderRadius, setBorderRadius] = useState(16);
  const [shadowInt, setShadowInt] = useState(30);
  const [spacing, setSpacing] = useState('Standard');
  const [config, setConfig] = useState({ appName: 'Weather Pro', defaultCity: 'Hanoi', apiKey: 'OWM-8X9A-2B4C-99ZZ', maintenanceMode: false });

  // --- Apps States ---
  const [reportFilter, setReportFilter] = useState({ type: 'All', date: 'Last 7 Days', format: 'PDF' });
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [tasks, setTasks] = useState([{ id: 1, text: 'Cập nhật hiệu ứng 3D', done: false }, { id: 2, text: 'Nộp báo cáo đồ án', done: true }]);
  const [newTask, setNewTask] = useState('');
  const [notes, setNotes] = useState([{ id: 1, title: 'Ý tưởng Web', content: 'Thêm chức năng dự báo bão bằng AI.' }]);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [chatMsgs, setChatMsgs] = useState([{ id: 1, sender: 'System', text: 'Hệ thống đã sẵn sàng!' }]);
  const [newChat, setNewChat] = useState('');
  const [files, setFiles] = useState([{ id: 1, name: 'BaoCaoTienDo.pdf', size: '2.4 MB' }]);
  const [calcDisplay, setCalcDisplay] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const notifications = [
    { id: 1, title: 'Cảnh báo Bảo mật', desc: 'Có người vừa đăng nhập vào quyền Admin.', time: 'Vừa xong', type: 'danger' },
    { id: 2, title: 'Hệ thống', desc: 'Đã kết nối thành công với Database.', time: '5 phút trước', type: 'success' },
  ];

  // --- INITIALIZATION ---
  useEffect(() => { setMounted(true); fetchData(); }, []);
  const fetchData = async () => {
    try {
      const [resUsers, resNews, resWarnings] = await Promise.all([ axios.get(`${API_URL}/users`), axios.get(`${API_URL}/news`), axios.get(`${API_URL}/warnings`) ]);
      setUsers(resUsers.data);
      const localNews = localStorage.getItem('WEATHER_PRO_NEWS_DB');
      if (resNews.data && Array.isArray(resNews.data) && resNews.data.length > 0) setNews(resNews.data); 
      else if (localNews) setNews(JSON.parse(localNews));
      setWarnings(resWarnings.data);
    } catch (err) { console.error("Lỗi tải dữ liệu", err); }
  };
  useEffect(() => { if(news.length > 0) localStorage.setItem('WEATHER_PRO_NEWS_DB', JSON.stringify(news)); }, [news]);

  // --- GET DYNAMIC STYLES ---
  const TH = getThemeClasses(uiTheme);
  const accent = getAccentColor(activeColor);
  const isDark = uiTheme === 'dark';

  // --- LOGIC HANDLERS ---
  const handleTabChange = (tabId: string) => {
      if(tabId === activeTab) return;
      setIsTransitioning(true);
      setTimeout(() => { setActiveTab(tabId); setIsTransitioning(false); }, 200); 
  };
  const triggerSuccess = (msg: string) => { setSuccessMessage(msg); setShowSuccessModal(true); };
  const triggerConfirm = (title: string, message: string, type: 'danger'|'warning', onConfirm: () => void) => { setConfirmConfig({ isOpen: true, title, message, type, onConfirm }); };
  const handleLogout = () => { triggerConfirm("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", 'warning', () => { localStorage.removeItem('weather_pro_token'); window.location.href = '/login'; }); };

  const handleDelete = (type: 'user'|'news'|'warning', id: string | number) => {
    triggerConfirm("Xác nhận xóa", "Hành động này không thể hoàn tác.", 'danger', async () => {
        try {
          if(type === 'user') { await axios.delete(`${API_URL}/users/${id}`); setUsers(prev => prev.filter(u => (u.id || u._id) !== id)); }
          if(type === 'news') { await axios.delete(`${API_URL}/news/${id}`); setNews(prev => prev.filter(n => (n.id || n._id) !== id)); }
          if(type === 'warning') { await axios.delete(`${API_URL}/warnings/${id}`); setWarnings(prev => prev.filter(w => (w.id || w._id) !== id)); }
          triggerSuccess("Đã xóa thành công!");
        } catch (error) { triggerSuccess("Lỗi kết nối!"); }
    });
  };

  // APIs & Form Submits
  const handleSubmitUser = async (e: React.FormEvent) => { e.preventDefault(); setIsSubmitting(true); try { const res = await axios.post(`${API_URL}/users`, newUser); setUsers([res.data.data || res.data, ...users]); triggerSuccess(`✅ Đã thêm thành viên: ${newUser.name}`); setIsAddUserOpen(false); setNewUser({ name: '', email: '', role: 'User', status: 'Active' }); } catch (error) { triggerSuccess("❌ Lỗi thêm User."); } finally { setIsSubmitting(false); } };
  const handleSubmitNews = async (e: React.FormEvent) => { e.preventDefault(); setIsSubmitting(true); try { if (editingNewsId) { setNews(news.map(n => (n.id || n._id) === editingNewsId ? { ...n, ...newArticle } : n)); triggerSuccess("Đã cập nhật bài viết!"); } else { const res = await axios.post(`${API_URL}/news`, newArticle); const createdPost = res.data.data || res.data; setNews(prev => [createdPost, ...prev]); triggerSuccess("✅ Đã đăng bài thành công!"); } setIsAddNewsOpen(false); setNewArticle({ title: '', summary: '', image: '', category: 'Thời tiết', author: 'Admin' }); } catch (error) { triggerSuccess("❌ Lỗi đăng bài."); } finally { setIsSubmitting(false); } };
  const handleSubmitWarning = async (e: React.FormEvent) => { e.preventDefault(); setIsSubmitting(true); try { const res = await axios.post(`${API_URL}/warnings`, newWarning); setWarnings([res.data.data, ...warnings]); triggerSuccess("⚠️ Đã phát cảnh báo!"); setIsAddWarningOpen(false); setNewWarning({ title: '', level: 'Cấp 1', location: '', content: '' }); } catch (error) { triggerSuccess("❌ Lỗi phát cảnh báo."); } finally { setIsSubmitting(false); } };
  const handleSaveConfig = () => { setIsSubmitting(true); setTimeout(() => { setIsSubmitting(false); triggerSuccess("Đã lưu toàn bộ cấu hình hệ thống!"); }, 1000); };
  const openEditNews = (n: INews) => { setEditingNewsId(n.id || n._id || null); setNewArticle(n); setIsAddNewsOpen(true); };
  const handleGenerateReport = () => { setIsGeneratingReport(true); setTimeout(() => { setIsGeneratingReport(false); triggerSuccess(`Báo cáo [${reportFilter.type}] định dạng ${reportFilter.format} đã được tạo thành công!`); }, 1500); };

  // Apps Logic
  const handleAddTask = () => { if(newTask.trim()) { setTasks([...tasks, { id: Date.now(), text: newTask, done: false }]); setNewTask(''); } };
  const handleAddNote = () => { if(newNote.title.trim()) { setNotes([{ id: Date.now(), ...newNote }, ...notes]); setNewNote({ title: '', content: '' }); } };
  const handleSendChat = () => { if(newChat.trim()) { setChatMsgs([...chatMsgs, { id: Date.now(), sender: 'Admin', text: newChat }]); setNewChat(''); } };
  const handleCalc = (val: string) => { if(val === 'C') setCalcDisplay(''); else if(val === '=') { try { setCalcDisplay(eval(calcDisplay).toString()); } catch(e) { setCalcDisplay('Error'); } } else setCalcDisplay(prev => prev + val); };
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = event.target.files;
    if (uploadedFiles && uploadedFiles.length > 0) {
      const file = uploadedFiles[0];
      const fileSize = file.size > 1024 * 1024 ? (file.size / (1024 * 1024)).toFixed(2) + ' MB' : (file.size / 1024).toFixed(2) + ' KB';
      setFiles([...files, { id: Date.now(), name: file.name, size: fileSize }]);
      triggerSuccess(`Đã tải lên tệp: ${file.name}`);
      if(fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredNews = news.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const getTabTitle = () => {
    switch(activeTab) {
        case 'users': return 'Quản lý Users'; case 'news': return 'Trung tâm Tin tức'; case 'warnings': return 'Trung tâm Báo Cáo'; 
        case 'settings': return 'Design & Theme Settings'; case 'calculator': return 'Máy Tính'; case 'tasks': return 'Task Manager';
        case 'messages': return 'Messages Center'; case 'files': return 'File Manager'; case 'notes': return 'Quick Notes';
        default: return 'Dashboard';
    }
  }

  // ==========================================
  // RENDER UI
  // ==========================================
  return (
    <div className={`h-screen w-full p-4 flex gap-4 overflow-hidden font-sans relative transition-colors duration-700 ease-in-out ${TH.bg} ${TH.text}`} onClick={() => { setIsProfileOpen(false); setIsNotifOpen(false); }}>
      
      {isDark && (
          <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-60">
              <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/30 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '8s' }}></div>
              <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/30 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '10s' }}></div>
          </div>
      )}

      {/* LEFT SIDEBAR */}
      <div className={`w-64 flex flex-col justify-between p-4 hidden md:flex shrink-0 z-10 rounded-[2rem] backdrop-blur-xl border transition-all duration-500 ${TH.panel} ${mounted ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
        <div>
          <div className="flex flex-col items-center gap-2 mb-8 mt-4 group">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-3xl text-white shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 ${accent.bg}`}>A</div>
            <span className={`text-xs font-bold tracking-widest mt-2 transition-colors ${TH.textMuted}`}>ADMIN PANEL</span>
          </div>

          <nav className="space-y-2">
            {MENU_ITEMS.map((item, idx) => (
              <button key={item.id} onClick={() => handleTabChange(item.id)} style={{ animationDelay: `${idx * 100}ms` }} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 font-semibold text-sm animate-in slide-in-from-left-4 fade-in ${activeTab === item.id ? `${accent.bg} text-white shadow-lg scale-[1.02]` : `${TH.textMuted} ${TH.hover} hover:scale-[1.02]`}`}>
                <item.icon size={20} className={activeTab === item.id ? 'animate-bounce' : ''} style={{ animationIterationCount: 1 }} /> 
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-2 animate-in slide-in-from-bottom-4 fade-in duration-700">
          <div className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all duration-300 ${TH.border} ${TH.hover} hover:scale-[1.02]`} onClick={(e) => { e.stopPropagation(); setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}>
            <div className="relative"><div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-md ${activeColor === 'Primary' ? 'bg-slate-700' : accent.bg}`}>Ad</div><div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#1e293b] animate-pulse"></div></div>
            <div className="flex-1 text-left"><p className={`text-sm font-bold ${TH.text}`}>Admin User</p></div>
          </div>
          <button onClick={handleLogout} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-sm font-bold text-red-500 ${TH.hover} hover:bg-red-500/10 hover:translate-x-1`}><LogOut size={20} /> <span>Logout</span></button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className={`flex-1 flex flex-col min-w-0 gap-4 z-10 h-full transition-all duration-700 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        
        {/* TOPBAR */}
        <div className="flex justify-between items-center px-4 shrink-0">
          <div className={`text-sm font-bold tracking-wide ${TH.textMuted}`}>{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          
          <div className="flex items-center gap-4 relative">
            <div className="relative group hidden sm:block">
              <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${TH.textMuted} group-focus-within:${accent.text}`} />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Tìm kiếm người dùng, tin tức..." className={`rounded-full py-2.5 pl-10 pr-10 text-sm w-64 transition-all duration-300 border focus:w-80 shadow-sm outline-none focus:ring-2 focus:${accent.ring} ${TH.input} ${TH.border}`}/>
              {searchQuery && <X size={14} className={`absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer transition-colors hover:scale-110 ${TH.textMuted} hover:text-red-500`} onClick={() => setSearchQuery('')}/>}
            </div>
            
            <div className="relative">
                <button onClick={(e) => { e.stopPropagation(); setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }} className={`p-2.5 rounded-full transition-all duration-300 relative border border-transparent hover:${TH.border} ${isNotifOpen ? TH.panel + ' shadow-lg scale-105' : ''} ${TH.textMuted} hover:${TH.text}`}>
                    <Bell size={20} className={isNotifOpen ? 'animate-swing' : ''}/>
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-ping"></span>
                </button>
                {isNotifOpen && (
                    <div className={`absolute top-14 right-0 w-80 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300 border ${TH.panel}`} onClick={e=>e.stopPropagation()}>
                        <div className={`p-4 border-b flex justify-between items-center ${TH.border}`}><h4 className={`font-bold ${TH.text}`}>Thông báo</h4><span className={`text-xs font-bold cursor-pointer transition-colors ${accent.text}`}>Đánh dấu đã đọc</span></div>
                        <div className="max-h-80 overflow-y-auto custom-scrollbar">
                            {notifications.map((n, i) => (
                                <div key={n.id} className={`p-4 border-b cursor-pointer flex gap-3 transition-colors duration-200 animate-in slide-in-from-right-4 fade-in ${TH.border} ${TH.hover}`} style={{animationDelay: `${i*100}ms`}}>
                                    <div className={`w-2.5 h-2.5 mt-1 rounded-full shrink-0 shadow-sm ${n.type==='danger'?'bg-red-500':'bg-green-500'}`}></div>
                                    <div><p className={`text-sm font-bold ${TH.text}`}>{n.title}</p><p className={`text-xs mt-1 ${TH.textMuted}`}>{n.desc}</p><p className={`text-[10px] mt-2 font-medium opacity-70 ${TH.textMuted}`}>{n.time}</p></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="relative hidden md:block">
                <div onClick={(e) => { e.stopPropagation(); setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }} className={`flex items-center gap-2 py-1.5 px-3 rounded-full cursor-pointer transition-all duration-300 border ${TH.border} ${TH.hover} ${isProfileOpen ? 'shadow-md scale-105 bg-white/5' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm ${accent.bg}`}>A</div>
                  <span className={`text-sm font-bold ${TH.text}`}>Admin</span>
                  <ChevronDown size={16} className={`transition-transform duration-300 ${TH.textMuted} ${isProfileOpen ? 'rotate-180' : ''}`} />
                </div>
                {isProfileOpen && (
                    <div className={`absolute top-14 right-0 w-48 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300 border ${TH.panel}`} onClick={e=>e.stopPropagation()}>
                        <button onClick={() => { handleTabChange('settings'); setIsProfileOpen(false); }} className={`w-full text-left px-4 py-3.5 border-b flex items-center gap-3 text-sm font-medium transition-colors ${TH.border} ${TH.hover} ${TH.text}`}><Settings size={16} className={TH.textMuted}/> Cài đặt chung</button>
                        <button onClick={handleLogout} className={`w-full text-left px-4 py-3.5 text-red-500 flex items-center gap-3 text-sm font-medium transition-colors hover:bg-red-500/10`}><LogOut size={16}/> Đăng xuất</button>
                    </div>
                )}
            </div>
          </div>
        </div>

        {/* DYNAMIC CONTENT */}
        <div className={`flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 relative rounded-[2rem] backdrop-blur-xl border transition-all duration-500 ${TH.panel} ${isTransitioning ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'}`}>
            <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div><h1 className={`text-3xl md:text-4xl font-black tracking-tight ${TH.text}`}>{getTabTitle()}</h1><p className={`mt-2 font-medium ${TH.textMuted}`}>Quản lý và tinh chỉnh hệ thống Weather Pro.</p></div>
                {activeTab === 'warnings' && (
                    <div className={`text-right p-4 rounded-2xl border ${TH.card}`}><p className={`text-xs font-bold uppercase tracking-wider mb-1 ${TH.textMuted}`}>Tổng số báo cáo</p><p className={`text-3xl font-black flex items-center justify-end gap-2 ${TH.text}`}>{warnings.length + news.length} <Activity className={accent.text} size={28}/></p></div>
                )}
            </div>

            {/* TAB: USERS */}
            {activeTab === 'users' && (
                <div className={`rounded-2xl overflow-hidden border shadow-sm animate-in fade-in slide-in-from-bottom-8 duration-700 ${TH.border} ${isDark?'bg-white/5':'bg-white'}`}>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className={`text-xs uppercase font-black tracking-widest border-b ${TH.border} ${isDark?'bg-white/5 text-slate-400':'bg-slate-50 text-slate-500'}`}>
                                <tr><th className="p-5">Người dùng</th><th className="p-5">Email</th><th className="p-5">Vai trò</th><th className="p-5">Trạng thái</th><th className="p-5 text-right">Thao tác</th></tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((u, idx) => (
                                    <tr key={u.id || u._id || idx} className={`border-b transition-all duration-300 ${TH.border} ${TH.hover} hover:shadow-md group`} style={{animationDelay: `${idx*50}ms`}}>
                                        <td className={`p-5 font-bold flex items-center gap-3 ${TH.text}`}><div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs text-white ${u.role==='Admin'?accent.bg:'bg-slate-500'}`}>{u.name.charAt(0)}</div>{u.name}</td>
                                        <td className={`p-5 font-medium ${TH.textMuted}`}>{u.email}</td>
                                        <td className="p-5"><span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-sm ${u.role==='Admin'?'bg-purple-500/20 text-purple-600 border border-purple-500/20':'bg-blue-500/20 text-blue-600 border border-blue-500/20'}`}>{u.role}</span></td>
                                        <td className="p-5"><span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-sm ${u.status==='Active'?'bg-green-500/20 text-green-600 border border-green-500/20':'bg-red-500/20 text-red-600 border border-red-500/20'}`}>{u.status}</span></td>
                                        <td className="p-5 text-right"><button onClick={() => handleDelete('user', u.id || u._id!)} className="p-2.5 hover:bg-red-500/10 rounded-xl text-red-500 transition-all opacity-50 group-hover:opacity-100 hover:scale-110"><Trash2 size={18}/></button></td>
                                    </tr>
                                ))}
                                {filteredUsers.length === 0 && <tr><td colSpan={5} className={`p-12 text-center text-lg font-medium ${TH.textMuted}`}>Không tìm thấy người dùng.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB: NEWS */}
            {activeTab === 'news' && (
                <div className="grid gap-5">
                    {filteredNews.map((n, idx) => (
                        <div key={n.id || n._id || idx} className={`flex flex-col md:flex-row gap-5 p-5 rounded-[1.5rem] border transition-all duration-300 group animate-in fade-in slide-in-from-bottom-8 ${TH.card} hover:shadow-xl hover:scale-[1.01]`} style={{animationDelay: `${idx*100}ms`}}>
                            <div className="w-full md:w-56 h-36 shrink-0 rounded-xl overflow-hidden bg-black/10 relative shadow-inner"><img src={n.image || "https://via.placeholder.com/300"} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={n.title}/><div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div></div>
                            <div className="flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h4 className={`font-bold text-xl transition-colors duration-300 group-hover:${accent.text} ${TH.text}`}>{n.title}</h4>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-4 group-hover:translate-x-0"><button onClick={() => openEditNews(n)} className={`p-2 rounded-xl transition-colors ${accent.text} hover:bg-slate-500/10`}><Edit size={18}/></button><button onClick={() => handleDelete('news', n.id || n._id!)} className="text-red-500 p-2 hover:bg-red-500/10 rounded-xl"><Trash2 size={18}/></button></div>
                                    </div>
                                    <p className={`text-sm mt-3 line-clamp-2 leading-relaxed ${TH.textMuted}`}>{n.summary}</p>
                                </div>
                                <div className={`flex gap-4 text-xs mt-4 pt-4 border-t font-medium ${TH.border} ${TH.textMuted}`}><span className={`px-3 py-1 rounded-lg ${isDark?'bg-white/10':'bg-slate-200'}`}>{n.category}</span><span className="flex items-center gap-1.5"><User size={14}/> {n.author}</span></div>
                            </div>
                        </div>
                    ))}
                    {filteredNews.length === 0 && <div className={`p-12 text-center text-lg font-medium border rounded-2xl border-dashed ${TH.border} ${TH.textMuted}`}>Không tìm thấy tin tức.</div>}
                </div>
            )}

            {/* TAB: WARNINGS / REPORTS */}
            {activeTab === 'warnings' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <h3 className={`col-span-1 sm:col-span-2 text-xl font-bold mb-2 ${TH.text}`}>Danh mục Báo cáo</h3>
                        {REPORT_CATEGORIES.map((c, i) => (
                            <div key={i} className={`p-6 border rounded-[1.5rem] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group ${TH.card}`}>
                                <div className={`p-3.5 rounded-2xl w-fit mb-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${isDark?'bg-white/5':'bg-slate-100'} ${c.color}`}><c.icon size={26} strokeWidth={2.5}/></div>
                                <h4 className={`font-bold text-lg mb-2 ${TH.text}`}>{c.title}</h4>
                                <p className={`text-sm leading-relaxed ${TH.textMuted}`}>{c.desc}</p>
                            </div>
                        ))}
                        <div className="col-span-1 sm:col-span-2 mt-6">
                            <h3 className={`text-xl font-bold mb-4 ${TH.text}`}>Archived Warnings</h3>
                            <div className={`overflow-x-auto border rounded-[1.5rem] shadow-sm ${TH.border} ${isDark?'bg-white/5':'bg-white'}`}>
                                <table className="w-full text-left text-sm">
                                    <thead className={`border-b text-xs uppercase font-bold tracking-widest ${TH.border} ${TH.textMuted}`}><tr><th className="p-5">Tên cảnh báo</th><th className="p-5">Khu vực</th><th className="p-5">Cấp độ</th><th className="p-5 text-right">Xóa</th></tr></thead>
                                    <tbody className="divide-y divide-slate-500/20">
                                        {warnings.map((w, idx) => (
                                            <tr key={w.id || w._id || idx} className={`transition-colors ${TH.hover}`}>
                                                <td className={`p-5 font-bold ${TH.text}`}>{w.title}</td><td className={`p-5 font-medium ${TH.textMuted}`}>{w.location}</td>
                                                <td className="p-5"><span className="text-red-600 font-bold bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-500/20 shadow-sm">{w.level}</span></td>
                                                <td className="p-5 text-right"><button onClick={() => handleDelete('warning', w.id || w._id!)} className="p-2 rounded-xl text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={18}/></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-1">
                        <div className={`border rounded-[1.5rem] p-6 shadow-lg sticky top-0 ${TH.panel}`}>
                            <h4 className={`font-bold text-xl mb-6 flex items-center gap-2 ${TH.text}`}><FileText size={20} className={accent.text}/> Generate Report</h4>
                            <div className="space-y-5">
                                <div><label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${TH.textMuted}`}>Loại Báo cáo</label><select value={reportFilter.type} onChange={e=>setReportFilter({...reportFilter, type: e.target.value})} className={`w-full border rounded-xl p-3.5 text-sm appearance-none cursor-pointer font-medium transition-colors focus:ring-2 focus:${accent.ring} ${TH.input}`}><option>All Reports</option><option>Disaster Only</option><option>System Health</option></select></div>
                                <div><label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${TH.textMuted}`}>Thời gian</label><select value={reportFilter.date} onChange={e=>setReportFilter({...reportFilter, date: e.target.value})} className={`w-full border rounded-xl p-3.5 text-sm appearance-none cursor-pointer font-medium transition-colors focus:ring-2 focus:${accent.ring} ${TH.input}`}><option>Today</option><option>Last 7 Days</option><option>Last 30 Days</option></select></div>
                                <div>
                                    <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${TH.textMuted}`}>Định dạng xuất</label>
                                    <div className="grid grid-cols-2 gap-3">{['PDF', 'Excel'].map(fmt => ( <button key={fmt} onClick={() => setReportFilter({...reportFilter, format: fmt})} className={`py-3 rounded-xl border text-sm font-bold transition-all ${reportFilter.format === fmt ? `${accent.bg} text-white border-transparent shadow-md` : `${TH.border} ${TH.textMuted} hover:border-slate-400`}`}>{fmt}</button> ))}</div>
                                </div>
                                <div className="pt-4 mt-4 border-t border-dashed border-slate-500/30"><button onClick={handleGenerateReport} disabled={isGeneratingReport} className={`w-full text-white font-bold rounded-xl py-4 transition-all shadow-lg flex justify-center items-center gap-2 hover:-translate-y-1 active:scale-95 ${accent.bg} ${accent.hover}`}>{isGeneratingReport ? <Loader2 size={20} className="animate-spin"/> : <Folder size={20}/>} {isGeneratingReport ? 'Đang xuất File...' : 'Xuất Báo Cáo'}</button></div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* --- TAB: SETTINGS --- */}
            {activeTab === 'settings' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="lg:col-span-2 space-y-6">
                        <div className={`border rounded-[1.5rem] p-6 lg:p-8 transition-colors ${TH.card}`}>
                            <h3 className={`text-lg font-bold mb-6 flex items-center gap-2 ${TH.text}`}><Sun size={20} className={accent.text}/> Theme & Color Palette</h3>
                            <div className={`flex items-center gap-2 p-1.5 rounded-2xl w-fit mb-8 border transition-colors shadow-inner ${TH.border} ${isDark ? 'bg-black/30' : 'bg-slate-200/50'}`}>
                                <button onClick={() => setUiTheme('dark')} className={`flex items-center gap-2 text-sm px-5 py-2.5 rounded-xl transition-all font-bold ${isDark?'bg-[#1e293b] text-white shadow-md':'text-slate-500 hover:text-slate-700'}`}><Moon size={16}/> Dark Mode</button>
                                <button onClick={() => setUiTheme('light')} className={`flex items-center gap-2 text-sm px-5 py-2.5 rounded-xl transition-all font-bold ${!isDark?'bg-white text-slate-800 shadow-md':'text-slate-500 hover:text-slate-300'}`}>Light Mode <Sun size={16}/></button>
                            </div>
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                                {COLOR_PALETTE.map((color, i) => (
                                    <div key={color.n} onClick={() => setActiveColor(color.n)} className="flex flex-col items-center gap-3 cursor-pointer group" style={{animationDelay: `${i*50}ms`}}>
                                        <div className={`w-full aspect-square rounded-2xl shadow-inner transition-all duration-300 ${color.c} ${activeColor === color.n ? 'ring-4 ring-offset-2 ring-blue-400 scale-110' : 'group-hover:scale-105 group-hover:shadow-lg'}`}></div>
                                        <span className={`text-[11px] font-bold uppercase tracking-wider transition-colors ${activeColor === color.n ? TH.text : TH.textMuted}`}>{color.n}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={`border rounded-[1.5rem] p-6 lg:p-8 transition-colors ${TH.card}`}>
                            <h3 className={`text-lg font-bold mb-8 flex items-center gap-2 ${TH.text}`}><Layout size={20} className={accent.text}/> Component Styling (Interactive)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                                <div className="space-y-8">
                                    <div><div className={`flex justify-between text-sm font-bold mb-4 ${TH.text}`}><span>Border Radius</span><span className={accent.text}>{borderRadius}px</span></div><input type="range" min="0" max="32" value={borderRadius} onChange={(e) => setBorderRadius(parseInt(e.target.value))} className={`w-full h-2.5 rounded-full appearance-none cursor-grab active:cursor-grabbing shadow-inner transition-all ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}/></div>
                                    <div><div className={`flex justify-between text-sm font-bold mb-4 ${TH.text}`}><span>Shadow Intensity</span><span className={accent.text}>{shadowInt}%</span></div><input type="range" min="0" max="100" value={shadowInt} onChange={(e) => setShadowInt(parseInt(e.target.value))} className={`w-full h-2.5 rounded-full appearance-none cursor-grab active:cursor-grabbing shadow-inner transition-all ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}/></div>
                                </div>
                                <div className={`p-6 border rounded-3xl flex flex-col gap-5 items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] ${TH.border} ${isDark?'bg-black/20':'bg-slate-50'}`}>
                                    <button className={`w-full py-4 text-white font-bold text-lg transition-all shadow-lg hover:-translate-y-1 active:scale-95 ${accent.bg}`} style={{ borderRadius: `${borderRadius}px`, boxShadow: `0 ${shadowInt/4}px ${shadowInt}px -5px rgba(0,0,0,0.3)`}}>Preview Button</button>
                                    <div className={`w-full py-4 px-4 font-medium text-center border shadow-sm transition-all bg-white/10 backdrop-blur-md ${TH.border} ${TH.text}`} style={{ borderRadius: `${borderRadius}px`}}>Preview Card Element</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-1 space-y-6">
                        <div className={`border rounded-[1.5rem] p-6 lg:p-8 ${TH.card}`}>
                            <h3 className={`text-lg font-bold mb-6 flex items-center gap-2 ${TH.text}`}><Type size={20} className={accent.text}/> Typography & App Info</h3>
                            <div className="space-y-6">
                                <div><label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${TH.textMuted}`}>Heading Font</label><select value={typo.heading} onChange={e=>setTypo({...typo, heading: e.target.value})} className={`w-full border rounded-xl p-3 text-sm cursor-pointer font-medium focus:ring-2 focus:${accent.ring} ${TH.input}`}><option>Inter SemiBold</option><option>Roboto Bold</option><option>Poppins</option></select></div>
                                <div className={`pt-6 border-t ${TH.border}`}>
                                    <label className={`text-xs font-bold uppercase tracking-wider mb-3 block ${TH.textMuted}`}>General Spacing</label>
                                    <div className={`flex p-1.5 rounded-xl border shadow-inner ${TH.border} ${isDark?'bg-[#0f172a]/80':'bg-slate-200/50'}`}>
                                        {['Compact', 'Standard', 'Relaxed'].map(s => (<button key={s} onClick={() => setSpacing(s)} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${spacing === s ? `${isDark?'bg-white/15 text-white':'bg-white shadow-md text-slate-800'} scale-105` : `${TH.textMuted} hover:text-current`}`}>{s}</button>))}
                                    </div>
                                </div>
                                <div className={`pt-6 border-t ${TH.border}`}>
                                    <div className="space-y-5">
                                        <div><label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${TH.textMuted}`}>Tên Hệ Thống</label><input type="text" value={config.appName} onChange={(e)=>setConfig({...config, appName: e.target.value})} className={`w-full p-3 font-bold text-lg border rounded-xl focus:ring-2 focus:${accent.ring} ${TH.input}`}/></div>
                                        <button onClick={handleSaveConfig} disabled={isSubmitting} className={`w-full text-white font-bold rounded-xl py-4 transition-all shadow-lg flex justify-center items-center gap-2 hover:-translate-y-1 active:scale-95 ${accent.bg}`}>
                                            {isSubmitting ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>} Lưu Cấu Hình
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={`border rounded-[1.5rem] p-6 lg:p-8 ${TH.card} lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-10`}>
                        <div>
                            <h3 className={`text-lg font-bold mb-6 flex items-center gap-2 ${TH.text}`}><Key size={22} className="text-amber-500"/> API & Integrations</h3>
                            <div className="space-y-5">
                                <div><label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${TH.textMuted}`}>OpenWeatherMap Data Key</label>
                                    <div className="relative"><input type="password" value={config.apiKey} readOnly className={`w-full border rounded-xl p-3.5 text-sm font-mono opacity-70 cursor-not-allowed bg-black/5 ${TH.input}`}/><Lock size={18} className={`absolute right-4 top-1/2 -translate-y-1/2 ${TH.textMuted}`}/></div>
                                    <p className={`text-xs mt-2 font-medium ${TH.textMuted}`}>Khóa API được mã hóa và đồng bộ qua Docker.</p>
                                </div>
                            </div>
                        </div>
                        <div>
                            <h3 className={`text-lg font-bold mb-6 flex items-center gap-2 ${TH.text}`}><Database size={22} className="text-rose-500"/> System Maintenance</h3>
                            <div className="space-y-4">
                                <div className={`flex items-center justify-between p-5 rounded-2xl border transition-colors ${TH.border} ${isDark?'bg-[#0f172a]/50':'bg-slate-50'}`}>
                                    <div><h4 className={`font-bold text-base ${TH.text}`}>Chế độ bảo trì</h4><p className={`text-sm mt-1 ${TH.textMuted}`}>Tạm dừng truy cập người dùng Frontend.</p></div>
                                    <button onClick={() => setConfig({...config, maintenanceMode: !config.maintenanceMode})} className={`w-14 h-8 rounded-full relative transition-colors duration-300 shadow-inner border border-white/10 ${config.maintenanceMode ? 'bg-rose-500' : 'bg-slate-400/50'}`}><div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all duration-300 shadow-md ${config.maintenanceMode ? 'left-7' : 'left-1'}`}></div></button>
                                </div>
                                <button onClick={() => triggerSuccess("Đã dọn dẹp bộ nhớ Cache hệ thống!")} className={`w-full py-4 border-2 border-dashed rounded-2xl text-sm font-bold transition-all flex justify-center items-center gap-2 ${TH.border} ${TH.textMuted} hover:border-rose-500 hover:text-rose-500 hover:bg-rose-500/10`}><RefreshCcw size={18}/> Xóa System Cache</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- APPS: CALCULATOR --- */}
            {activeTab === 'calculator' && (
                <div className="h-full flex items-center justify-center animate-in zoom-in-95 fade-in duration-500">
                    <div className={`w-80 p-6 rounded-[2.5rem] border shadow-2xl backdrop-blur-2xl ${TH.panel}`}>
                        <div className={`w-full h-24 mb-6 rounded-2xl p-5 text-right text-4xl font-mono font-bold tracking-widest flex items-end justify-end overflow-hidden border shadow-inner transition-colors ${TH.input} ${calcDisplay === 'Error' ? 'text-red-500 bg-red-500/10' : ''}`}>{calcDisplay || '0'}</div>
                        <div className="grid grid-cols-4 gap-3">
                            {['C','(',')','/','7','8','9','*','4','5','6','-','1','2','3','+','0','.','='].map(btn => (
                                <button key={btn} onClick={()=>handleCalc(btn)} className={`h-16 rounded-2xl font-black text-xl transition-all duration-200 active:scale-90 border ${btn==='='||btn==='C' ? `${accent.bg} text-white col-span-2 border-transparent shadow-lg hover:shadow-xl hover:-translate-y-0.5` : ['/','*','-','+'].includes(btn) ? `bg-slate-500/10 ${accent.text} border-transparent hover:bg-slate-500/20` : `${TH.card} ${TH.text} hover:bg-white/10 hover:shadow-md`}`}>{btn}</button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* --- APPS: TASKS --- */}
            {activeTab === 'tasks' && (
                <div className="max-w-3xl mx-auto h-full animate-in slide-in-from-bottom-8 fade-in duration-500">
                    <div className="flex justify-between items-center mb-8"><h2 className={`text-3xl font-black tracking-tight ${TH.text}`}>To-do List</h2><span className={`px-4 py-1.5 rounded-full text-sm font-bold text-white shadow-md ${accent.bg}`}>{tasks.length} tasks</span></div>
                    <form onSubmit={(e)=>{e.preventDefault(); handleAddTask();}} className="flex gap-3 mb-8">
                        <input value={newTask} onChange={e=>setNewTask(e.target.value)} placeholder="Nhập công việc mới và nhấn Enter..." className={`flex-1 border rounded-2xl px-5 py-4 text-base font-medium shadow-sm focus:ring-2 focus:${accent.ring} transition-all ${TH.input}`} />
                        <button type="submit" className={`px-8 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 active:scale-95 ${accent.bg}`}>Thêm</button>
                    </form>
                    <div className="space-y-4">
                        {tasks.map((t, idx) => (
                            <div key={t.id} className={`flex items-center justify-between p-5 rounded-2xl border transition-all duration-300 hover:shadow-md ${TH.card} ${t.done ? 'opacity-60 bg-black/10 scale-[0.99]' : ''}`} style={{animationDelay: `${idx*100}ms`}}>
                                <div className="flex items-center gap-5 cursor-pointer flex-1" onClick={() => setTasks(tasks.map(x => x.id===t.id ? {...x, done: !x.done} : x))}>
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-all duration-300 ${t.done ? `${accent.bg} border-transparent scale-110` : `${TH.border} hover:border-slate-400`}`}>{t.done && <Check size={18} className="text-white animate-in zoom-in"/>}</div>
                                    <span className={`text-lg font-medium transition-all duration-300 ${t.done ? 'line-through '+TH.textMuted : TH.text}`}>{t.text}</span>
                                </div>
                                <button className="p-2 text-red-500 opacity-50 hover:opacity-100 hover:bg-red-500/10 rounded-xl transition-all hover:scale-110" onClick={() => setTasks(tasks.filter(x => x.id !== t.id))}><Trash2 size={20}/></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* --- APPS: MESSAGES --- */}
            {activeTab === 'messages' && (
                <div className={`h-[650px] flex flex-col max-w-4xl mx-auto rounded-[2rem] border overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500 ${TH.panel}`}>
                    <div className={`p-5 border-b font-bold flex justify-between items-center bg-white/5 backdrop-blur-md ${TH.border}`}>
                        <div className="flex items-center gap-3"><div className={`p-2 rounded-xl bg-purple-500/20 text-purple-500`}><MessageSquare size={20}/></div><span className={TH.text}>Group Kỹ Thuật (Nội bộ)</span></div>
                        <div className="flex gap-1.5"><div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div><div className="w-3 h-3 bg-slate-500 rounded-full"></div></div>
                    </div>
                    <div className={`flex-1 p-6 overflow-y-auto space-y-6 ${isDark ? 'bg-black/20' : 'bg-slate-50'}`}>
                        {chatMsgs.map((m, idx) => (
                            <div key={m.id} className={`flex ${m.sender==='Admin' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 fade-in`} style={{animationDelay: `${idx*100}ms`}}>
                                <div className={`max-w-[75%] p-4 rounded-2xl text-sm shadow-sm ${m.sender==='Admin' ? `${accent.bg} text-white rounded-br-sm` : `${TH.card} ${TH.text} rounded-bl-sm border ${TH.border}`}`}>
                                    {m.sender !== 'Admin' && <p className={`text-[10px] font-bold mb-1 opacity-60 uppercase tracking-wider`}>{m.sender}</p>}
                                    <p className="leading-relaxed text-base">{m.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <form onSubmit={(e)=>{e.preventDefault(); handleSendChat();}} className={`p-4 border-t flex gap-3 bg-white/5 backdrop-blur-md ${TH.border}`}>
                        <input value={newChat} onChange={e=>setNewChat(e.target.value)} placeholder="Nhập tin nhắn..." className={`flex-1 px-5 py-3.5 rounded-2xl border text-base focus:ring-2 focus:${accent.ring} transition-all ${TH.input}`}/>
                        <button type="submit" className={`px-6 text-white rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-md flex items-center justify-center ${accent.bg}`}><Send size={20}/></button>
                    </form>
                </div>
            )}

            {/* --- APPS: FILES --- */}
            {activeTab === 'files' && (
                <div className="max-w-5xl mx-auto animate-in slide-in-from-bottom-8 duration-500">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className={`text-3xl font-black tracking-tight ${TH.text}`}>File Manager</h2>
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />
                        <button onClick={() => fileInputRef.current?.click()} className={`px-5 py-2.5 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 active:scale-95 ${accent.bg}`}>
                            <Upload size={18}/> Upload Mới
                        </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                        {files.map((f, idx) => (
                            <div key={f.id} className={`p-5 rounded-[1.5rem] border flex flex-col items-center text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-2 cursor-pointer group animate-in zoom-in fade-in ${TH.card}`} style={{animationDelay: `${idx*50}ms`}}>
                                <div className={`p-4 rounded-2xl mb-4 transition-colors ${isDark?'bg-white/5 group-hover:bg-white/10':'bg-slate-100 group-hover:bg-slate-200'} ${accent.text}`}><FileText size={40} strokeWidth={1.5}/></div>
                                <p className={`text-sm font-bold truncate w-full transition-colors group-hover:${accent.text} ${TH.text}`} title={f.name}>{f.name}</p>
                                <p className={`text-[11px] font-medium mt-1.5 uppercase tracking-wider ${TH.textMuted}`}>{f.size}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* --- APPS: NOTES --- */}
            {activeTab === 'notes' && (
                <div className="h-full animate-in slide-in-from-bottom-8 duration-500">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <div className="lg:col-span-4">
                            <div className={`p-6 rounded-[2rem] border shadow-lg sticky top-0 ${TH.panel}`}>
                                <h3 className={`text-xl font-bold mb-6 flex items-center gap-2 ${TH.text}`}><Edit size={20} className={accent.text}/> Ghi chú mới</h3>
                                <input value={newNote.title} onChange={e=>setNewNote({...newNote, title: e.target.value})} placeholder="Tiêu đề..." className={`w-full mb-4 px-4 py-3 rounded-xl border text-base font-bold focus:ring-2 focus:${accent.ring} transition-all ${TH.input}`}/>
                                <textarea value={newNote.content} onChange={e=>setNewNote({...newNote, content: e.target.value})} placeholder="Nhập nội dung..." rows={6} className={`w-full mb-4 px-4 py-3 rounded-xl border text-sm resize-none focus:ring-2 focus:${accent.ring} transition-all custom-scrollbar ${TH.input}`}/>
                                <button onClick={handleAddNote} className={`w-full py-3.5 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 ${accent.bg}`}>Lưu Ghi Chú</button>
                            </div>
                        </div>
                        <div className="lg:col-span-8">
                            <div className="columns-1 sm:columns-2 gap-5 space-y-5">
                                {notes.map((n, idx) => (
                                    <div key={n.id} className={`p-6 rounded-[1.5rem] border relative group break-inside-avoid transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-in zoom-in fade-in ${TH.card}`} style={{animationDelay: `${idx*100}ms`}}>
                                        <button className="absolute top-5 right-5 p-2 bg-red-500/10 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:bg-red-500 hover:text-white" onClick={() => setNotes(notes.filter(x=>x.id!==n.id))}><Trash2 size={16}/></button>
                                        <h4 className={`font-bold text-xl mb-3 pr-10 leading-tight ${TH.text}`}>{n.title}</h4>
                                        <p className={`text-sm leading-relaxed whitespace-pre-wrap ${TH.textMuted}`}>{n.content}</p>
                                        <div className={`mt-4 pt-4 border-t text-[10px] font-bold uppercase tracking-wider ${TH.border} ${TH.textMuted}`}>{new Date(n.id).toLocaleDateString('vi-VN')}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* ==========================================
          CỘT 3: RIGHT SIDEBAR
      ========================================== */}
      <div className={`w-72 flex flex-col p-5 shrink-0 overflow-y-auto custom-scrollbar z-10 rounded-[2rem] backdrop-blur-xl border transition-all duration-500 ${TH.panel} ${mounted ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
        
        <div className="mb-10 mt-2">
          <h3 className={`text-xs font-bold uppercase tracking-widest mb-5 flex justify-between items-center ${TH.textMuted}`}>
            Apps <span className="grid grid-cols-2 gap-1 opacity-40"><div className="w-1.5 h-1.5 bg-current rounded-sm"></div><div className="w-1.5 h-1.5 bg-current rounded-sm"></div><div className="w-1.5 h-1.5 bg-current rounded-sm"></div><div className="w-1.5 h-1.5 bg-current rounded-sm"></div></span>
          </h3>
          <div className="space-y-3">
            {SYSTEM_APPS.map((app, idx) => (
              <button key={app.id} onClick={() => handleTabChange(app.id)} style={{ animationDelay: `${(idx * 100) + 300}ms` }} className={`w-full flex items-center gap-4 px-4 py-3 border rounded-2xl transition-all duration-300 animate-in slide-in-from-right-4 fade-in ${activeTab === app.id ? `${isDark?'bg-white/10':'bg-white'} shadow-md border-transparent scale-105` : `${TH.border} ${app.hover} hover:scale-[1.02] bg-transparent`}`}>
                 <div className={`p-2.5 rounded-xl transition-all duration-300 ${activeTab === app.id ? app.bg.replace('/15','/100').replace('bg-','bg-gradient-to-br from-')+' text-white shadow-lg' : `${app.bg} ${app.color}`}`}><app.icon size={18} strokeWidth={2.5}/></div>
                <span className={`font-bold text-sm ${activeTab === app.id ? TH.text : TH.textMuted}`}>{app.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className={`text-xs font-bold uppercase tracking-widest mb-5 ${TH.textMuted}`}>Actions</h3>
          <div className="space-y-3">
            <button onClick={() => { setEditingNewsId(null); setIsAddNewsOpen(true); }} className={`w-full py-3.5 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-500 hover:text-white border border-indigo-500/30 hover:border-transparent rounded-2xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg hover:-translate-y-1`}><Plus size={18}/> Tạo Tin tức</button>
            <button onClick={() => setIsAddUserOpen(true)} className={`w-full py-3.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white border border-emerald-500/30 hover:border-transparent rounded-2xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg hover:-translate-y-1`}><Users size={18}/> Thêm User</button>
            <button onClick={() => setIsAddWarningOpen(true)} className={`w-full py-3.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/30 hover:border-transparent rounded-2xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg hover:-translate-y-1`}><AlertTriangle size={18}/> Phát Cảnh báo</button>
          </div>
        </div>

      </div>

      {/* ================= MODALS ================= */}
      <ModalWrapper isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} title="Thêm thành viên" icon={User}>
        <form onSubmit={handleSubmitUser} className="space-y-5">
            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Tên hiển thị</label><input required value={newUser.name} onChange={e=>setNewUser({...newUser, name: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-blue-500 outline-none transition-colors"/></div>
            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Email</label><input type="email" required value={newUser.email} onChange={e=>setNewUser({...newUser, email: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-blue-500 outline-none transition-colors"/></div>
            <div className="grid grid-cols-2 gap-5">
                <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Vai trò</label><select value={newUser.role} onChange={e=>setNewUser({...newUser, role: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white cursor-pointer outline-none focus:border-blue-500 transition-colors"><option value="User" className="bg-slate-800">User</option><option value="Admin" className="bg-slate-800">Admin</option></select></div>
                <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Trạng thái</label><select value={newUser.status} onChange={e=>setNewUser({...newUser, status: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white cursor-pointer outline-none focus:border-blue-500 transition-colors"><option value="Active" className="bg-slate-800">Active</option><option value="Blocked" className="bg-slate-800">Blocked</option></select></div>
            </div>
            <button disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all hover:-translate-y-1 active:scale-95 w-full py-4 mt-6 flex items-center justify-center gap-2">{isSubmitting ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>} Lưu lại</button>
        </form>
      </ModalWrapper>

      <ModalWrapper isOpen={isAddNewsOpen} onClose={() => setIsAddNewsOpen(false)} title={editingNewsId ? 'Cập nhật bài viết' : 'Soạn bài viết mới'} icon={Newspaper}>
        <form onSubmit={handleSubmitNews} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1"><LinkIcon size={12}/> Link ảnh (URL)</label><input value={newArticle.image} onChange={e=>setNewArticle({...newArticle, image: e.target.value})} placeholder="https://..." className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-purple-500 outline-none transition-colors"/></div>
                <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Danh mục</label><select value={newArticle.category} onChange={e=>setNewArticle({...newArticle, category: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white cursor-pointer focus:border-purple-500 outline-none transition-colors"><option className="bg-slate-800">Thời tiết</option><option className="bg-slate-800">Bão lũ</option><option className="bg-slate-800">Khoa học</option></select></div>
            </div>
            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Tiêu đề</label><input required value={newArticle.title} onChange={e=>setNewArticle({...newArticle, title: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white font-bold text-lg focus:border-purple-500 outline-none transition-colors"/></div>
            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Tác giả</label><input value={newArticle.author} onChange={e=>setNewArticle({...newArticle, author: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-purple-500 outline-none transition-colors"/></div>
            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Tóm tắt</label><textarea required rows={4} value={newArticle.summary} onChange={e=>setNewArticle({...newArticle, summary: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white resize-none focus:border-purple-500 outline-none transition-colors custom-scrollbar"/></div>
            <button disabled={isSubmitting} className={`w-full py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold mt-4 flex items-center justify-center gap-2 shadow-lg transition-all hover:-translate-y-1 active:scale-95`}>{isSubmitting ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>} {editingNewsId ? 'Cập nhật' : 'Đăng bài ngay'}</button>
        </form>
      </ModalWrapper>

      <ModalWrapper isOpen={isAddWarningOpen} onClose={() => setIsAddWarningOpen(false)} title="Phát Cảnh Báo Khẩn Cấp" icon={AlertTriangle}>
        <form onSubmit={handleSubmitWarning} className="space-y-5">
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm font-medium flex items-center gap-3">
                <div className="p-2 bg-red-500/20 rounded-full animate-pulse"><Megaphone size={16}/></div> Cảnh báo sẽ hiển thị ngay lập tức.
            </div>
            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Tiêu đề</label><input required placeholder="VD: Lũ quét khẩn cấp..." value={newWarning.title} onChange={e=>setNewWarning({...newWarning, title: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white font-bold text-red-400 focus:border-red-500 outline-none transition-colors"/></div>
            <div className="grid grid-cols-2 gap-5">
                <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Cấp độ</label><select value={newWarning.level} onChange={e=>setNewWarning({...newWarning, level: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white cursor-pointer focus:border-red-500 outline-none transition-colors"><option className="bg-slate-800">Cấp 1</option><option className="bg-slate-800">Cấp 2</option><option className="bg-slate-800">Cấp 3</option><option className="bg-slate-800">Cấp 4</option><option className="bg-slate-800 text-red-500 font-bold">Cấp 5 (Thảm họa)</option></select></div>
                <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Khu vực</label><input required placeholder="VD: Lào Cai" value={newWarning.location} onChange={e=>setNewWarning({...newWarning, location: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:border-red-500 outline-none transition-colors"/></div>
            </div>
            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">Nội dung</label><textarea required rows={4} placeholder="Mô tả chi tiết..." value={newWarning.content} onChange={e=>setNewWarning({...newWarning, content: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white resize-none focus:border-red-500 outline-none transition-colors custom-scrollbar"/></div>
            <button disabled={isSubmitting} className="bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-600/30 transition-all hover:-translate-y-1 active:scale-95 w-full py-4 mt-4 flex items-center justify-center gap-2">{isSubmitting ? <Loader2 className="animate-spin" size={20}/> : <AlertTriangle size={20}/>} PHÁT CẢNH BÁO</button>
        </form>
      </ModalWrapper>

      {/* POPUPS */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-[#1e293b] p-8 rounded-[2rem] shadow-2xl text-center border border-green-500/50 w-full max-w-sm relative animate-in zoom-in-90 slide-in-from-bottom-4 duration-500">
                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-green-500/40 mx-auto animate-bounce"><CheckCircle size={48} className="text-white"/></div>
                <h3 className="text-2xl font-black text-white mb-2">Thành Công!</h3>
                <p className="text-slate-300 mb-8 font-medium">{successMessage}</p>
                <button onClick={() => setShowSuccessModal(false)} className="w-full py-3.5 bg-white text-green-700 font-bold rounded-xl hover:bg-slate-100 transition-colors shadow-lg active:scale-95">Đóng</button>
            </div>
        </div>
      )}

      {confirmConfig.isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-[#1e293b] p-8 rounded-[2rem] shadow-2xl text-center border border-red-500/30 w-full max-w-sm animate-in zoom-in-90 slide-in-from-bottom-4 duration-500">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg ${confirmConfig.type==='danger'?'bg-red-500 text-white shadow-red-500/40':'bg-yellow-500 text-white shadow-yellow-500/40'}`}><AlertTriangle size={40}/></div>
                <h3 className="text-2xl font-black text-white mb-3">{confirmConfig.title}</h3>
                <p className="text-slate-300 mb-8 font-medium leading-relaxed">{confirmConfig.message}</p>
                <div className="flex gap-4 w-full">
                    <button onClick={() => setConfirmConfig({...confirmConfig, isOpen: false})} className="flex-1 py-3.5 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-slate-200 transition-colors">Hủy</button>
                    <button onClick={() => { confirmConfig.onConfirm(); setConfirmConfig({...confirmConfig, isOpen: false}); }} className={`flex-1 py-3.5 rounded-xl font-bold text-white shadow-lg transition-transform hover:-translate-y-1 active:scale-95 bg-red-600 hover:bg-red-500`}>Đồng ý</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};