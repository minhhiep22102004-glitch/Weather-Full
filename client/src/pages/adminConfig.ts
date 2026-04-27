// adminConfig.ts
import { 
    Users, Newspaper, Settings, FileText, Calculator, 
    CheckSquare, MessageSquare, Folder, File, AlertTriangle, Shield 
} from 'lucide-react';

// 1. CSS ĐỘNG (THEME ENGINE)
export const getThemeClasses = (uiTheme: 'dark' | 'light') => {
    const isDark = uiTheme === 'dark';
    return {
        bg: isDark ? 'bg-[#0f172a]' : 'bg-[#f1f5f9]',
        text: isDark ? 'text-white' : 'text-slate-800',
        textMuted: isDark ? 'text-slate-400' : 'text-slate-500',
        panel: isDark ? 'bg-[#1e293b]/60 border-white/10' : 'bg-white/80 border-slate-200 shadow-xl',
        card: isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm',
        input: isDark ? 'bg-[#0f172a]/50 border-white/10 text-white focus:border-blue-500' : 'bg-slate-100 border-slate-300 text-slate-800 focus:bg-white focus:border-blue-500',
        border: isDark ? 'border-white/10' : 'border-slate-200',
        hover: isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'
    };
};

// 2. MÀU CHỦ ĐẠO (ACCENT COLORS)
export const getAccentColor = (activeColor: string) => {
    switch(activeColor) {
        case 'Secondary': return { bg: 'bg-purple-600', text: 'text-purple-500', hover: 'hover:bg-purple-500', ring: 'ring-purple-400' };
        case 'Success': return { bg: 'bg-green-600', text: 'text-green-500', hover: 'hover:bg-green-500', ring: 'ring-green-400' };
        case 'Warning': return { bg: 'bg-yellow-500', text: 'text-yellow-600', hover: 'hover:bg-yellow-500', ring: 'ring-yellow-400' };
        case 'Danger': return { bg: 'bg-red-600', text: 'text-red-500', hover: 'hover:bg-red-500', ring: 'ring-red-400' };
        case 'Info': return { bg: 'bg-cyan-500', text: 'text-cyan-500', hover: 'hover:bg-cyan-400', ring: 'ring-cyan-400' };
        default: return { bg: 'bg-blue-600', text: 'text-blue-500', hover: 'hover:bg-blue-500', ring: 'ring-blue-400' };
    }
};

// 3. DỮ LIỆU DANH MỤC CỐ ĐỊNH (CLEAN JSX)
export const MENU_ITEMS = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'news', label: 'News Analytics', icon: Newspaper },
    { id: 'warnings', label: 'Reports', icon: FileText }, 
    { id: 'settings', label: 'Settings', icon: Settings }
];

export const SYSTEM_APPS = [
    { id: 'calculator', icon: Calculator, label: 'Máy tính', color: 'text-blue-500', bg: 'bg-blue-500/15', hover: 'hover:bg-blue-500/10' }, 
    { id: 'tasks', icon: CheckSquare, label: 'Tasks', color: 'text-emerald-500', bg: 'bg-emerald-500/15', hover: 'hover:bg-emerald-500/10' }, 
    { id: 'messages', icon: MessageSquare, label: 'Messages', color: 'text-purple-500', bg: 'bg-purple-500/15', hover: 'hover:bg-purple-500/10' }, 
    { id: 'files', icon: Folder, label: 'File Manager', color: 'text-amber-500', bg: 'bg-amber-500/15', hover: 'hover:bg-amber-500/10' }, 
    { id: 'notes', icon: File, label: 'Notes', color: 'text-rose-500', bg: 'bg-rose-500/15', hover: 'hover:bg-rose-500/10' }
];

export const COLOR_PALETTE = [
    { n: 'Primary', c: 'bg-blue-600' }, { n: 'Secondary', c: 'bg-purple-600' }, 
    { n: 'Success', c: 'bg-green-600' }, { n: 'Warning', c: 'bg-yellow-500' }, 
    { n: 'Danger', c: 'bg-red-600' }, { n: 'Info', c: 'bg-cyan-500' }
];

export const REPORT_CATEGORIES = [
    { icon: AlertTriangle, title: 'Disaster Alerts', desc: 'Quản lý cảnh báo thiên tai khẩn cấp.', color: 'text-red-500' }, 
    { icon: Shield, title: 'System Health', desc: 'Báo cáo tình trạng hệ thống server.', color: 'text-green-500' }, 
    { icon: Users, title: 'User Engagement', desc: 'Thống kê lượng truy cập và tương tác.', color: 'text-blue-500' }, 
    { icon: FileText, title: 'Custom Query', desc: 'Truy vấn và xuất dữ liệu tùy chỉnh.', color: 'text-purple-500' }
];