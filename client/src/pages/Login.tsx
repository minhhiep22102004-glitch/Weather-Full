import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from '@tanstack/react-router';
import { 
  Mail, Lock, User, Loader2, Eye, EyeOff, 
  CloudSun, CloudRain, Cloud, Sun, Moon, 
  Facebook, Twitter, Chrome
} from 'lucide-react';
import './Login.css'; 

const API_URL = 'http://localhost:5002/api';

const InputField = ({ label, icon: Icon, name, type, placeholder, value, onChange, delayClass, isPassword, showPassword, togglePassword }: any) => (
  <div className={`space-y-2 animate-in slide-in-from-left-4 fade-in ${delayClass}`}>
    <label className="text-sm font-bold text-slate-700 ml-2">{label}</label>
    <div className="relative group">
      <Icon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors z-10" size={20}/>
      <input 
        name={name} 
        type={isPassword ? (showPassword ? "text" : "password") : type} 
        placeholder={placeholder} 
        value={value} 
        onChange={onChange}
        className={`w-full bg-white/70 border-2 border-transparent rounded-2xl pl-12 py-4 text-base text-slate-800 focus:bg-white focus:border-blue-400 focus:shadow-[0_0_20px_rgba(96,165,250,0.4)] outline-none transition-all ${isPassword ? 'pr-12 tracking-widest' : 'pr-5'}`} 
      />
      {isPassword && (
        <button type="button" onClick={togglePassword} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors z-10">
          {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
        </button>
      )}
    </div>
  </div>
);

export const Login = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false); 
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setIsLoading(true);

    try {
      if (isRegister) {
        if (!formData.name || !formData.email || !formData.password) throw new Error("Vui lòng điền đủ thông tin!");
        if (formData.password !== formData.confirmPassword) throw new Error("Mật khẩu không khớp!");

        await axios.post(`${API_URL}/users`, {
            name: formData.name, email: formData.email, password: formData.password,
            role: formData.email.includes('admin') ? 'Admin' : 'User', status: 'Active'
        });

        setSuccess("Đăng ký thành công! Hãy đăng nhập ngay.");
        setTimeout(() => {
            setIsRegister(false); setSuccess('');
            setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
        }, 1500);
      } else {
        const res = await axios.post(`${API_URL}/login`, { email: formData.email, password: formData.password });
        const user = res.data.user;
        localStorage.setItem('weather_pro_token', 'token_' + user._id);
        localStorage.setItem('user_info', JSON.stringify(user));
        
        setSuccess(`Xin chào, ${user.name}!`);
        setTimeout(() => window.location.href = user.role === 'Admin' ? '/admin' : '/', 1000);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Lỗi kết nối Server!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    setError(''); setSuccess(''); setSocialLoading(provider);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const mockSocialUser = {
        _id: `social_${Date.now()}`, name: `${provider} User`, email: `user@${provider.toLowerCase()}.com`, role: 'User', status: 'Active'
      };
      localStorage.setItem('weather_pro_token', 'token_' + mockSocialUser._id);
      localStorage.setItem('user_info', JSON.stringify(mockSocialUser));
      setSuccess(`Đăng nhập thành công qua ${provider}!`);
      setTimeout(() => { window.location.href = '/'; }, 1000);
    } catch (err) {
      setError(`Rất tiếc, đăng nhập bằng ${provider} thất bại.`);
      setSocialLoading(null);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center font-sans relative overflow-hidden bg-slate-900">
      
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center transition-transform ease-linear scale-110" 
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2689&auto=format&fit=crop')", transitionDuration: '20s' }}
      ></div>
      
      {/* ==========================================
          LẤP ĐẦY KHÔNG GIAN BẰNG AMBIENT ORBS (Qủa cầu sáng mờ)
      ========================================== */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Nền Gradient mượt */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a] via-[#1e3a8a]/60 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-l from-yellow-100/30 via-transparent to-transparent"></div>
        
        {/* Quả cầu mờ ảo khổng lồ trôi dạt */}
        <div className="absolute -top-[20%] -left-[10%] w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute -bottom-[20%] -right-[10%] w-[600px] h-[600px] bg-yellow-500/10 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '12s' }}></div>
        <div className="absolute top-[20%] left-[40%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '10s' }}></div>
        
        {/* Bầu trời sao bên trái */}
        <div className="absolute top-0 bottom-0 left-0 w-[55%] overflow-hidden">
          <div className="absolute top-[20%] left-[30%] w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_12px_#fff]" style={{ animation: 'twinkle 3s infinite' }}></div>
          <div className="absolute top-[45%] left-[15%] w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_12px_#fff]" style={{ animation: 'twinkle 4s infinite 1s' }}></div>
          <div className="absolute top-[15%] left-[70%] w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_12px_#fff]" style={{ animation: 'twinkle 2s infinite 0.5s' }}></div>
          <div className="absolute top-0 left-1/2 h-px bg-gradient-to-r from-transparent via-white to-transparent" style={{ animation: 'shooting 6s infinite 2s' }}></div>
        </div>
      </div>

      {/* TĂNG KÍCH THƯỚC CONTAINER (max-w-7xl) & KHOẢNG CÁCH (gap-16 lg:gap-24) */}
      <div className="container max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 z-10 px-6 py-12">
        
        {/* ==================== CỘT TRÁI: WIDGET (Phóng to) ==================== */}
        <div className="w-full lg:w-[500px] flex flex-col items-center lg:items-end relative animate-in slide-in-from-bottom-12 fade-in duration-1000">
          
          <div className="weather-glass w-full rounded-[2.5rem] p-10 text-white relative overflow-hidden transition-transform duration-500 hover:scale-[1.02] shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
            
            {/* Mặt trăng to hơn */}
            <div className="absolute -top-10 -left-6 text-white opacity-90 animate-float drop-shadow-[0_0_25px_rgba(255,255,255,0.8)] z-30">
              <Moon size={80} fill="currentColor" strokeWidth={1} />
            </div>

            <div className="flex justify-between items-start mb-8 relative">
              <div className="z-20 pl-4">
                <h2 className="text-4xl font-bold mb-2 drop-shadow-md">Hanoi</h2>
                <div className="flex items-start gap-3">
                  <span className="text-[5.5rem] font-black drop-shadow-lg leading-none tracking-tighter">26°</span>
                  <span className="text-lg font-medium mt-4 opacity-90">Partly Cloudy</span>
                </div>
                <p className="text-base font-medium mt-4 opacity-90">High 30° <span className="mx-3 opacity-60">|</span> Low 22°</p>
              </div>
              
              <div className="relative z-10 mt-2 mr-2">
                <div className="absolute -top-6 -right-6 w-32 h-32 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full blur-2xl opacity-60 animate-pulse"></div>
                <div className="absolute top-0 right-0 w-24 h-24 border-[5px] border-dashed border-yellow-300 rounded-full opacity-40 animate-spin-slow"></div>
                <Sun size={96} className="text-yellow-300 drop-shadow-xl relative z-10" fill="currentColor" strokeWidth={1}/>
                <Cloud size={64} className="text-white absolute -bottom-6 -left-8 drop-shadow-xl z-20 animate-float" fill="currentColor" strokeWidth={1}/>
              </div>
            </div>

            <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-white/30 to-transparent my-8"></div>

            <div className="flex justify-between items-center text-center px-2">
              {[ 
                { day: 'Tue', icon: CloudSun, temp: '30° 24°', wave: 'wave-1' }, 
                { day: 'Wed', icon: CloudSun, temp: '28° 23°', wave: 'wave-2' }, 
                { day: 'Thu', icon: Cloud, temp: '27° 22°', wave: 'wave-3' }, 
                { day: 'Fri', icon: CloudRain, temp: '29° 24°', wave: 'wave-4' }, 
                { day: 'Sat', icon: CloudSun, temp: '31° 25°', wave: 'wave-5' } 
              ].map((item, idx) => (
                <div key={idx} className={`flex flex-col items-center gap-3 ${item.wave}`}>
                  <span className="text-base font-bold opacity-90">{item.day}</span>
                  <item.icon size={36} className={item.icon === CloudRain ? "text-blue-300 drop-shadow-md" : "text-white drop-shadow-md"} fill={item.icon === Cloud ? "currentColor" : "none"} />
                  <span className="text-xs font-medium opacity-80">{item.temp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ==================== CỘT PHẢI: FORM (Phóng to) ==================== */}
        <div className="w-full lg:w-[540px] flex items-center justify-center lg:justify-start animate-in slide-in-from-top-12 fade-in duration-1000 delay-150">
          <div className="glass-panel w-full rounded-[2.5rem] p-10 lg:p-12 text-slate-800 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
            
            <div className="mb-10 text-center lg:text-left transition-all">
              <h1 className="text-4xl lg:text-5xl font-black text-slate-800 mb-3 drop-shadow-sm tracking-tight">{isRegister ? "Create Account!" : "Welcome Back!"}</h1>
              <p className="text-slate-600 font-medium text-lg">{isRegister ? "Register to get started" : "Log in to your account"}</p>
            </div>

            {error && <div className="mb-6 p-4 rounded-2xl bg-red-100/90 backdrop-blur border border-red-300 text-red-600 text-base font-semibold text-center animate-in zoom-in-95 shadow-sm">{error}</div>}
            {success && <div className="mb-6 p-4 rounded-2xl bg-green-100/90 backdrop-blur border border-green-300 text-green-600 text-base font-semibold text-center animate-in zoom-in-95 shadow-sm">{success}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
              {isRegister && <InputField label="Full Name" icon={User} name="name" type="text" placeholder="John Doe" value={formData.name} onChange={handleChange} delayClass="" />}
              <InputField label="Email Address" icon={Mail} name="email" type="email" placeholder="example@email.com" value={formData.email} onChange={handleChange} delayClass="delay-75" />
              <InputField label="Password" icon={Lock} name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} delayClass="delay-100" isPassword={true} showPassword={showPassword} togglePassword={() => setShowPassword(!showPassword)} />
              {isRegister && <InputField label="Confirm Password" icon={Lock} name="confirmPassword" placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} delayClass="delay-150" isPassword={true} showPassword={showPassword} togglePassword={() => setShowPassword(!showPassword)} />}

              {!isRegister && (
                <div className="flex justify-between items-center px-2 pt-2 animate-in slide-in-from-left-4 fade-in delay-150">
                  <label className="flex items-center gap-3 cursor-pointer text-base font-medium text-slate-600 group">
                    <input type="checkbox" className="w-5 h-5 rounded border-slate-400 text-blue-600 focus:ring-blue-500 cursor-pointer transition-transform group-hover:scale-110" /> 
                    <span className="group-hover:text-blue-700 transition-colors">Remember Me</span>
                  </label>
                  <a href="#" className="text-base font-bold text-blue-700 hover:text-blue-800 hover:underline transition-all">Forgot Password?</a>
                </div>
              )}

              <button disabled={isLoading || socialLoading !== null} className="btn-liquid w-full bg-gradient-to-r from-blue-500 via-indigo-600 to-blue-500 text-white font-black text-xl py-5 rounded-full shadow-[0_10px_25px_rgba(59,130,246,0.5)] border border-blue-400 transition-transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 mt-8">
                {isLoading ? <Loader2 className="animate-spin" size={28} /> : (isRegister ? "Sign Up" : "Log In")}
              </button>
            </form>

            <div className="relative flex items-center justify-center mt-10 mb-8">
              <div className="w-full border-t border-slate-400/30 absolute"></div>
              <span className="bg-transparent px-4 text-base text-slate-500 font-bold relative backdrop-blur-md rounded-full uppercase tracking-wider">or continue with</span>
            </div>

            <div className="flex justify-center gap-6">
              {[ 
                { name: 'Facebook', icon: Facebook, bg: 'bg-gradient-to-b from-[#4267B2] to-[#365899]' }, 
                { name: 'Twitter', icon: Twitter, bg: 'bg-gradient-to-b from-[#1DA1F2] to-[#1a91da]' }, 
                { name: 'Google', icon: Chrome, bg: 'bg-gradient-to-b from-[#DB4437] to-[#c53829]' } 
              ].map((item, idx) => (
                <button 
                  key={idx} onClick={() => handleSocialLogin(item.name)} disabled={isLoading || socialLoading !== null}
                  className={`w-16 h-16 flex items-center justify-center rounded-2xl text-white ${item.bg} shadow-[0_8px_20px_rgba(0,0,0,0.2)] border border-white/40 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_15px_25px_rgba(0,0,0,0.3)] hover:rotate-3 active:scale-90 active:rotate-0 disabled:opacity-70`}
                >
                  {socialLoading === item.name ? <Loader2 size={28} className="animate-spin" /> : <item.icon size={30} strokeWidth={2} />}
                </button>
              ))}
            </div>

            <div className="text-center mt-10">
              <p className="text-slate-600 text-base font-medium">
                {isRegister ? "Already have an account?" : "Don't have an account?"}
                <button onClick={() => { setIsRegister(!isRegister); setError(''); setSuccess(''); setFormData({name:'', email:'', password:'', confirmPassword:''}); }} className="text-blue-700 font-black ml-2 hover:underline hover:text-blue-800 transition-all active:scale-95 inline-block text-lg">
                  {isRegister ? "Log In" : "Sign Up"}
                </button>
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};