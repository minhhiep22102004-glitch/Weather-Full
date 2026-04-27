import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Thêm vào cuối file src/lib/utils.ts

export const getLocalIcon = (weatherDesc: string) => {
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

export const formatTime = (timestamp: number) => new Date(timestamp * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

export const getWindDirectionText = (degree: number) => {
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

export const getGreeting = (currentTime: Date) => {
  const hour = currentTime.getHours();
  if (hour < 12) return "Chào buổi sáng 🌅";
  if (hour < 18) return "Chào buổi chiều ☕";
  return "Chào buổi tối 🌙";
};

export const getWeatherAdvice = (desc: string, temp: number) => {
  const d = desc.toLowerCase();
  if(d.includes('mưa')) return "Nhớ mang theo ô hoặc áo mưa nhé!";
  if(d.includes('nắng') || temp > 32) return "Trời nắng gắt, nhớ bôi kem chống nắng!";
  if(temp < 15) return "Trời lạnh, hãy mặc áo thật ấm vào nhé!";
  if(d.includes('u ám') || d.includes('mây')) return "Trời nhiều mây, có thể âm u cả ngày.";
  return "Thời tiết siêu đẹp để ra ngoài dạo phố!";
};
