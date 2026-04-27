import React, { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { MapContainer, TileLayer, LayersControl, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Import Icons
import { 
  ArrowLeft, Map as MapIcon, Thermometer, CloudRain, 
  Wind, Cloud, Navigation, Layers, Info
} from 'lucide-react';

// --- 1. FIX LỖI ICON MARKER CỦA LEAFLET TRONG REACT ---
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

const OWM_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

// --- STYLES: ULTIMATE NEO-SPACE ---
const STYLES = {
    wrapper: "min-h-screen w-full relative overflow-y-auto font-sans pb-10 bg-[#050B14] text-white selection:bg-blue-500/30",
    headerBar: "flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-white/10 pb-6 animate-in slide-in-from-top-10 duration-700",
    glassPanel: "bg-[#0B1221]/80 backdrop-blur-xl border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
};

// --- COMPONENT CHÚ GIẢI (LEGEND) SCI-FI ---
const MapLegend = ({ layerType }: { layerType: string }) => {
    let gradient = '';
    let labels = ['Thấp', 'Cao'];
    let title = '';
    let unit = '';

    switch(layerType) {
        case 'temp':
            gradient = 'linear-gradient(to right, #4facfe, #00f2fe, #f6e05e, #f6ad55, #f56565, #c53030)'; 
            title = 'Nhiệt độ'; unit = '°C'; labels = ['-20', '40+'];
            break;
        case 'rain':
            gradient = 'linear-gradient(to right, rgba(11,18,33,0.8), #4facfe, #00f2fe, #805ad5, #44337a)'; 
            title = 'Lượng mưa'; unit = 'mm'; labels = ['0', '100+'];
            break;
        case 'wind':
            gradient = 'linear-gradient(to right, rgba(11,18,33,0.8), #4ade80, #f6e05e, #f56565, #991b1b)'; 
            title = 'Tốc độ gió'; unit = 'm/s'; labels = ['0', '50'];
            break;
        case 'clouds':
            gradient = 'linear-gradient(to right, rgba(11,18,33,0.8), #94a3b8, #64748b, #334155, #0f172a)'; 
            title = 'Mây phủ'; unit = '%'; labels = ['0', '100'];
            break;
        default: return null;
    }

    return (
        <div className={`absolute bottom-6 right-6 z-[1000] ${STYLES.glassPanel} p-5 rounded-2xl w-72 animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            <div className="flex justify-between items-end mb-3">
                <p className="text-sm font-bold text-white uppercase tracking-widest">{title}</p>
                <span className="text-[10px] text-blue-400 font-bold px-2 py-0.5 bg-blue-500/10 rounded-md border border-blue-500/20">{unit}</span>
            </div>
            {/* Thanh màu */}
            <div className="h-2.5 w-full rounded-full mb-3 border border-white/5 shadow-inner" style={{ background: gradient }}></div>
            {/* Nhãn chỉ số */}
            <div className="flex justify-between text-xs text-slate-400 font-bold font-mono">
                <span>{labels[0]}</span>
                <span>{labels[1]}</span>
            </div>
        </div>
    );
};

export const WeatherMap = () => {
  const navigate = useNavigate();
  const [activeLayer, setActiveLayer] = useState<'temp' | 'rain' | 'wind' | 'clouds'>('rain');
  const [position] = useState<[number, number]>([21.0285, 105.8542]); // Hà Nội

  const layers = [
    { id: 'rain', label: 'Lượng mưa', icon: CloudRain, color: 'from-blue-500 to-cyan-400', glow: 'shadow-blue-500/50' },
    { id: 'temp', label: 'Nhiệt độ', icon: Thermometer, color: 'from-orange-500 to-red-500', glow: 'shadow-orange-500/50' },
    { id: 'wind', label: 'Tốc độ gió', icon: Wind, color: 'from-teal-400 to-emerald-500', glow: 'shadow-teal-500/50' },
    { id: 'clouds', label: 'Mây phủ', icon: Cloud, color: 'from-slate-400 to-slate-600', glow: 'shadow-slate-500/50' },
  ];

  return (
    <div className={STYLES.wrapper}>
      {/* Tùy chỉnh CSS cho Popup của Leaflet để nó khớp màu Dark Mode */}
      <style>
        {`
          .leaflet-popup-content-wrapper { background: rgba(11,18,33,0.9) !important; backdrop-filter: blur(10px); color: white !important; border-radius: 12px !important; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 10px 25px rgba(0,0,0,0.5) !important; }
          .leaflet-popup-tip { background: rgba(11,18,33,0.9) !important; }
          .leaflet-container { background: #050B14 !important; font-family: inherit; }
          
          /* Chỉnh màu các nút Zoom cho ngầu */
          .leaflet-control-zoom a { background: rgba(11,18,33,0.8) !important; color: white !important; border-color: rgba(255,255,255,0.1) !important; backdrop-filter: blur(5px); }
          .leaflet-control-zoom a:hover { background: rgba(30,41,59,0.9) !important; color: #60a5fa !important; }
          .leaflet-control-layers { background: rgba(11,18,33,0.8) !important; color: white !important; border: 1px solid rgba(255,255,255,0.1) !important; border-radius: 12px !important; backdrop-filter: blur(5px); }
        `}
      </style>

      {/* BACKGROUND ĐỒNG BỘ MILKY WAY */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 mix-blend-screen" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2594&auto=format&fit=crop')" }}></div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050B14]/90 via-[#0A1128]/95 to-[#050B14]"></div>
          {/* Lưới Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
          {/* Vệt sáng chìm */}
          <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-blue-500/10 rounded-full blur-[150px] pointer-events-none"></div>
      </div>

      <div className="relative z-10 max-w-[1500px] mx-auto p-6 md:p-8 flex flex-col h-screen">
        
        {/* ==========================================
            HEADER BẮT MẮT
        ========================================== */}
        <div className={STYLES.headerBar}>
            <div>
                <button onClick={() => window.history.back()} className="flex items-center gap-2 text-slate-400 hover:text-blue-400 mb-4 text-sm font-bold tracking-widest uppercase transition-colors group">
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform"/> Quay lại Dashboard
                </button>
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-3 rounded-2xl shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                        <MapIcon className="text-white" size={32} strokeWidth={2.5}/>
                    </div>
                    <h1 className="text-4xl md:text-[2.75rem] font-black tracking-tight text-white drop-shadow-md">
                        Bản Đồ Vệ Tinh
                    </h1>
                </div>
                <p className="text-slate-400 mt-4 text-base font-medium tracking-wide flex items-center gap-2">
                    <Info size={16} className="text-blue-400"/> Dữ liệu hình ảnh trực tiếp từ Radar khí tượng toàn cầu.
                </p>
            </div>

            {/* Chỉ báo trạng thái */}
            <div className="mt-6 md:mt-0 flex items-center gap-3 bg-[#111827]/80 border border-white/10 px-5 py-2.5 rounded-full backdrop-blur-md shadow-[0_5px_15px_rgba(0,0,0,0.3)]">
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping relative"><span className="absolute inset-0 bg-green-500 rounded-full"></span></span>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-widest">Radar Active</span>
            </div>
        </div>

        {/* ==========================================
            MAP AREA (KHU VỰC BẢN ĐỒ)
        ========================================== */}
        <div className="flex-1 relative w-full h-full rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.6)] animate-in zoom-in-95 duration-700 bg-[#050B14]">
            
            {/* 1. BẢNG ĐIỀU KHIỂN LAYER LƠ LỬNG (FLOATING CONTROL PANEL) */}
            <div className={`absolute top-6 left-6 z-[1000] ${STYLES.glassPanel} p-2 rounded-2xl flex flex-col gap-1`}>
                <div className="px-3 py-2 border-b border-white/5 mb-1 flex items-center gap-2">
                    <Layers size={14} className="text-blue-400"/>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hiển thị</span>
                </div>
                {layers.map((layer) => (
                    <button
                        key={layer.id}
                        onClick={() => setActiveLayer(layer.id as any)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all w-48 ${
                            activeLayer === layer.id 
                            ? `bg-white/10 text-white` 
                            : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        {/* Icon của từng nút có gradient riêng nếu đang active */}
                        <div className={`p-1.5 rounded-lg transition-all ${activeLayer === layer.id ? `bg-gradient-to-br ${layer.color} shadow-lg ${layer.glow}` : 'bg-black/30'}`}>
                            <layer.icon size={16} className={activeLayer === layer.id ? 'text-white' : 'text-slate-500'} />
                        </div>
                        {layer.label}
                        
                        {activeLayer === layer.id && <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full"></div>}
                    </button>
                ))}
            </div>

            {/* 2. CHÚ GIẢI (LEGEND) BÊN GÓC PHẢI DƯỚI */}
            <MapLegend layerType={activeLayer} />

            {/* 3. BẢN ĐỒ CHÍNH */}
            <MapContainer 
                center={position} 
                zoom={6} 
                scrollWheelZoom={true} 
                zoomControl={false} // Tắt zoom mặc định để tự thêm (nằm dưới góc trái cho khỏi vướng)
                className="w-full h-full z-0"
            >
                {/* Đưa nút Zoom xuống góc dưới trái */}
                <div className="leaflet-bottom leaflet-left !bottom-6 !left-6">
                    <div className="leaflet-control-zoom leaflet-bar leaflet-control">
                        <a className="leaflet-control-zoom-in" href="#" title="Phóng to" role="button" aria-label="Zoom in">+</a>
                        <a className="leaflet-control-zoom-out" href="#" title="Thu nhỏ" role="button" aria-label="Zoom out">−</a>
                    </div>
                </div>

                <LayersControl position="topright">
                    <LayersControl.BaseLayer checked name="Bản đồ Tối (Space Dark)">
                        <TileLayer
                            attribution='&copy; CARTO'
                            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        />
                    </LayersControl.BaseLayer>
                    <LayersControl.BaseLayer name="Vệ tinh (Earth)">
                        <TileLayer
                            attribution='Tiles &copy; Esri'
                            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                        />
                    </LayersControl.BaseLayer>
                </LayersControl>

                {/* Các lớp phủ thời tiết (Opacity giảm nhẹ 0.7 để nhìn rõ nền tối) */}
                {activeLayer === 'temp' && <TileLayer key="temp" url={`https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`} opacity={0.7} zIndex={10} />}
                {activeLayer === 'rain' && <TileLayer key="rain" url={`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`} opacity={0.7} zIndex={10} />}
                {activeLayer === 'wind' && <TileLayer key="wind" url={`https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`} opacity={0.7} zIndex={10} />}
                {activeLayer === 'clouds' && <TileLayer key="clouds" url={`https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`} opacity={0.7} zIndex={10} />}

                {/* Marker Custom */}
                <Marker position={position}>
                    <Popup>
                        <div className="text-center min-w-[120px]">
                            <p className="font-bold text-base mb-1 text-white">Thủ đô Hà Nội</p>
                            <p className="text-xs text-blue-400 font-mono bg-blue-500/10 inline-block px-2 py-1 rounded">21.02° N, 105.85° E</p>
                        </div>
                    </Popup>
                </Marker>

            </MapContainer>

            {/* Hướng dẫn Mini ở giữa trên */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[400] bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-xs text-slate-300 flex items-center gap-2 shadow-xl animate-bounce">
                <Navigation size={12} className="text-cyan-400"/>
                <span className="tracking-wide">Lăn chuột để zoom - Kéo để di chuyển vùng</span>
            </div>

        </div>
      </div>
    </div>
  );
};