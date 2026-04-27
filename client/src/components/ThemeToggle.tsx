import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export const ThemeToggle = () => {
  // 1. Kiểm tra xem người dùng đang thích màu Tối hay Sáng (lấy từ bộ nhớ máy)
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') !== 'light';
    }
    return true; // Mặc định vào web là màu Tối cho ngầu
  });

  // 2. ÉP TRÌNH DUYỆT THÊM CLASS 'dark' VÀO THẺ <html> CHÍNH
  useEffect(() => {
    const htmlTag = document.documentElement; // Đây là thẻ <html>
    
    if (isDark) {
      htmlTag.classList.add('dark'); // Bật chế độ Tối (Tailwind sẽ kích hoạt các class dark:)
      localStorage.setItem('theme', 'dark');
    } else {
      htmlTag.classList.remove('dark'); // Bật chế độ Sáng
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="p-3 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 transition-colors duration-300 shadow-sm"
    >
      {/* Đổi Icon theo chế độ */}
      {isDark ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} />}
    </button>
  );
};