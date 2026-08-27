import React, { useState } from 'react';
import { 
  Home, Upload, Box, Camera, Activity, 
  PlayCircle, BarChart2, FileText, Settings, 
  Download, Share2, Save, MapPin, Calendar, Globe
} from 'lucide-react';

export default function SeismoScanDashboard() {
  const [activeTab, setActiveTab] = useState('camera');
  const [magnitude, setMagnitude] = useState(9);

  return (
    <div style={{ backgroundColor: '#0b101b', color: '#e2e8f0', minHeight: '100vh', fontFamily: 'sans-serif', display: 'flex' }}>
      
      {/* 1. Боковая панель (Sidebar) */}
      <aside style={{ width: '240px', backgroundColor: '#0f172a', borderRight: '1px solid #1e293b', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', itemsCenter: 'center', gap: '12px', marginBottom: '24px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>S</div>
          <div>
            <h1 style={{ fontSize: '16px', fontWeight: 'bold', color: '#60a5fa', margin: 0 }}>SEISMOSCAN 4.0</h1>
            <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0 }}>AI және цифрлық егіз</p>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <NavItem icon={<Home size={16} />} label="Басты бет" />
          <NavItem icon={<Upload size={16} />} label="Ғимаратты жүктеу" />
          <NavItem icon={<Box size={16} />} label="3D модель" />
          <NavItem icon={<Camera size={16} />} label="Камерадан сканерлеу" active />
          <NavItem icon={<Activity size={16} />} label="Сейсмикалық талдау" />
          <NavItem icon={<PlayCircle size={16} />} label="Симуляция" />
          <NavItem icon={<BarChart2 size={16} />} label="Нәтижелер" />
          <NavItem icon={<FileText size={16} />} label="Есеп беру" />
          <NavItem icon={<Settings size={16} />} label="Параметрлер" />
        </nav>
      </aside>

      {/* Основной контент */}
      <main style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
        
        {/* Шапка */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #1e293b' }}>
          <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#94a3b8' }}>
            <span>Жоба: <b style={{ color: '#fff' }}>Мектеп ғимараты</b></span>
            <span>Мекенжай: <b style={{ color: '#fff' }}>Алматы қ., Әуезов ауданы</b></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: '#94a3b8' }}>
            <span>01.08.2025 15:30:45</span>
            <button style={{ backgroundColor: '#1e293b', color: '#fff', border: '1px solid #334155', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer' }}>ҚАЗ</button>
          </div>
        </header>

        {/* Сетка Блоков (Grid 3x3) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          
          {/* Блок 1 */}
          <Card title="1. ҒИМАРАТТЫ СҮРЕТКЕ ТҮСІРУ / СКАНЕРЛЕУ">
            <div style={{ height: '180px', backgroundColor: '#1e293b', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px dashed #475569', position: 'relative' }}>
              <Camera size={32} color="#94a3b8" />
              <span style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>Сканерлеу видеокөзі</span>
              <button style={{ position: 'absolute', bottom: '10px', backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}>
                Сканерлеуді бастау
              </button>
            </div>
          </Card>

          {/* Блок 2 */}
          <Card title="2. ЦИФРЛЫҚ ЕГІЗ (3D МОДЕЛЬ)">
            <div style={{ height: '180px', backgroundColor: '#020617', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #1e293b' }}>
              <Box size={40} color="#3b82f6" />
            </div>
          </Card>

          {/* Блок 3 */}
          <Card title="3. СЕЙСМИКАЛЫҚ ПАРАМЕТРЛЕР">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
              <SelectRow label="Аймақ" value="Алматы қ." />
              <SelectRow label="Сейсмикалық аймақ" value="9 балл" />
              <SelectRow label="Топырақ түрі" value="II (орташа)" />
              <SelectRow label="Қабат саны" value="4" />
              <SelectRow label="Материалы" value="Темірбетон" />
            </div>
          </Card>

          {/* Блок 4 */}
          <Card title="4. СЕЙСМИКАЛЫҚ ҚАУІП КАРТАСЫ">
            <div style={{ height: '180px', backgroundColor: '#1e293b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={32} color="#ef4444" />
            </div>
          </Card>

          {/* Блок 5 */}
          <Card title="5. ЖЕР СІЛКІНІСІ СИМУЛЯЦИЯСЫ">
            <div style={{ height: '180px', backgroundColor: '#020617', borderRadius: '8px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '12px' }}>
              <div style={{ fontSize: '11px', color: '#f59e0b' }}>СИМУЛЯЦИЯ ЖҮРІП ЖАТЫР... 00:00:12</div>
              <div style={{ height: '100px', backgroundColor: '#1e1e38', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Activity size={32} color="#f59e0b" />
              </div>
              <button style={{ backgroundColor: '#1d4ed8', color: '#fff', border: 'none', padding: '6px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}>Симуляцияны бастау</button>
            </div>
          </Card>

          {/* Блок 6 */}
          <Card title="6. НӘТИЖЕЛЕР">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Максималды ығысу:</span>
                <b>12.6 см</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Қабаттық дрейф:</span>
                <b>0.92%</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Қауіпсіздік коэффициенті:</span>
                <b>0.78</b>
              </div>
              <div style={{ backgroundColor: '#991b1b', color: '#fff', textAlign: 'center', padding: '10px', borderRadius: '6px', fontWeight: 'bold', fontSize: '16px', marginTop: '8px' }}>
                ҚАУІПТІ
              </div>
            </div>
          </Card>

          {/* Блок 7 */}
          <Card title="7. ГРАФИКТЕР">
            <div style={{ height: '180px', backgroundColor: '#020617', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '11px', color: '#64748b' }}>[ График осциллограммы ]</span>
            </div>
          </Card>

          {/* Блок 8 */}
          <Card title="8. ҚАУІП ДЕНГЕЙІ ШКАЛАСЫ (MSK-64)">
            <div style={{ display: 'flex', gap: '4px', marginTop: '12px' }}>
              {[1,2,3,5,6,7,8,9,10].map((num) => (
                <div key={num} style={{ 
                  flex: 1, 
                  height: '36px', 
                  backgroundColor: num >= 9 ? '#dc2626' : num >= 6 ? '#f59e0b' : '#16a34a',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontWeight: 'bold',
                  borderRadius: '4px',
                  border: num === 9 ? '2px solid #fff' : 'none'
                }}>
                  {num}
                </div>
              ))}
            </div>
            <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '12px', textAlign: 'center', fontWeight: 'bold' }}>
              Кірау қаупі жоғары (9 балл)
            </div>
          </Card>

        </div>

        {/* Блок 9 (Есеп) */}
        <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '12px 16px', display: 'flex', justifyBetween: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', fontWeight: 'bold' }}>9. ЕСЕП БЕРУ ЖӘНЕ ЭКСПОРТ</span>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <Download size={14} /> PDF есепті жүктеу
            </button>
            <button style={{ backgroundColor: '#1e293b', color: '#fff', border: '1px solid #334155', padding: '8px 16px', borderRadius: '6px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <Save size={14} /> Натижені сақтау
            </button>
            <button style={{ backgroundColor: '#1e293b', color: '#fff', border: '1px solid #334155', padding: '8px 16px', borderRadius: '6px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <Share2 size={14} /> Жобамен бөлісу
            </button>
          </div>
        </div>

      </main>
    </div>
  );
}

function NavItem({ icon, label, active }) {
  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: '10px', 
      padding: '8px 12px', 
      borderRadius: '6px', 
      fontSize: '13px',
      backgroundColor: active ? '#1e293b' : 'transparent',
      color: active ? '#60a5fa' : '#94a3b8',
      cursor: 'pointer'
    }}>
      {icon}
      <span>{label}</span>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', margin: 0, textTransform: 'uppercase' }}>{title}</h3>
      {children}
    </div>
  );
}

function SelectRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ color: '#94a3b8' }}>{label}:</span>
      <select style={{ backgroundColor: '#1e293b', color: '#fff', border: '1px solid #334155', borderRadius: '4px', padding: '2px 6px', fontSize: '11px' }}>
        <option>{value}</option>
      </select>
    </div>
  );
}