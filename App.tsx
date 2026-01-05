
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Category, Feature, Config, ProjectFile } from './types';
import { Icons, COLORS } from './constants';
import FeatureGrid from './components/FeatureGrid';
import ArchitectureView from './components/ArchitectureView';
import ConfigManager from './components/ConfigManager';
import RadarModule from './components/RadarModule';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const INITIAL_FEATURES: Feature[] = [
  // Combat
  { id: 'silent_aim', name: 'Silent Aim', description: 'Manipulate view angles to target nearest bone within FOV silently.', enabled: false, category: Category.COMBAT, value: 3, min: 1, max: 10 },
  { id: 'no_recoil', name: 'No Recoil', description: 'Compensate weapon kickback vectors in memory.', enabled: false, category: Category.COMBAT },
  { id: 'no_spread', name: 'No Spread', description: 'Modify weapon spread variables to ensure zero deviation.', enabled: false, category: Category.COMBAT },
  { id: 'rapid_fire', name: 'Rapid Fire', description: 'Bypass internal rate-of-fire cooldowns.', enabled: false, category: Category.COMBAT },
  { id: 'infinite_ammo', name: 'Infinite Ammo', description: 'Address freezing for magazine capacity.', enabled: false, category: Category.COMBAT },
  
  // Movement
  { id: 'fly_hack', name: 'FlyHack', description: 'Override gravity and vertical velocity checks.', enabled: false, category: Category.MOVEMENT },
  { id: 'speed_hack', name: 'SpeedHack', description: 'Modify local timescale or movement multipliers.', enabled: false, category: Category.MOVEMENT, value: 1.5, min: 1, max: 5 },
  { id: 'bunny_hop', name: 'BunnyHop', description: 'Auto-timing of jump sequences via memory monitoring.', enabled: false, category: Category.MOVEMENT },
  { id: 'wall_shot', name: 'WallShot', description: 'Bypass collision layers or simulate magic bullets.', enabled: false, category: Category.MOVEMENT },

  // Visuals
  { id: 'esp_box', name: 'Box ESP', description: 'Render bounding boxes using W2S matrix conversion.', enabled: true, category: Category.VISUALS },
  { id: 'snaplines', name: 'Snaplines', description: 'Draw trajectory lines from crosshair to entities.', enabled: false, category: Category.VISUALS },
  { id: 'chams', name: 'Chams', description: 'Material-based wallhack via D3D/OpenGL hooks.', enabled: false, category: Category.VISUALS },
  { id: 'radar_hack', name: 'Radar Hack', description: 'Expose all entity positions on a 2D mini-map overlay.', enabled: true, category: Category.VISUALS },

  // Misc
  { id: 'skin_changer', name: 'Skin Changer', description: 'Visual override of entity IDs in client memory.', enabled: false, category: Category.MISC },
  { id: 'fov_changer', name: 'FOV Changer', description: 'Modify camera field-of-view memory addresses.', enabled: true, category: Category.MISC, value: 90, min: 60, max: 140 },
];

const MOCK_METRICS = Array.from({ length: 20 }, (_, i) => ({
  time: i,
  cpu: Math.random() * 15 + 2,
  memory: Math.random() * 5 + 45,
  latency: Math.random() * 2 + 0.5
}));

export default function App() {
  const [activeTab, setActiveTab] = useState<'features' | 'architecture' | 'config' | 'radar'>('features');
  const [features, setFeatures] = useState<Feature[]>(INITIAL_FEATURES);
  const [isInjecting, setIsInjecting] = useState(false);
  const [status, setStatus] = useState('Idle');

  const toggleFeature = useCallback((id: string) => {
    setFeatures(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
  }, []);

  const updateFeatureValue = useCallback((id: string, value: number) => {
    setFeatures(prev => prev.map(f => f.id === id ? { ...f, value } : f));
  }, []);

  const handleInject = () => {
    setIsInjecting(true);
    setStatus('Scanning memory signatures...');
    setTimeout(() => {
      setStatus('Hooking engine functions...');
      setTimeout(() => {
        setStatus('Sentinel Active');
        setIsInjecting(false);
      }, 1500);
    }, 1200);
  };

  const navItems = [
    { id: 'features', label: 'Feature Matrix', icon: <Icons.Zap /> },
    { id: 'radar', label: 'Tactical Radar', icon: <Icons.Radar /> },
    { id: 'architecture', label: 'Architecture', icon: <Icons.Code /> },
    { id: 'config', label: 'Config System', icon: <Icons.Settings /> },
  ];

  return (
    <div className="flex h-screen w-full bg-[#0a0a0b] text-[#e4e4e7] overflow-hidden selection:bg-blue-500/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800/50 flex flex-col bg-[#0d0d0e]">
        <div className="p-6 border-b border-zinc-800/50">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/20">
              <Icons.Shield />
            </div>
            <h1 className="font-bold text-lg tracking-tight">SENTINEL <span className="text-blue-500">AIO</span></h1>
          </div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">System Architect v4.0.2</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                activeTab === item.id 
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30'
              }`}
            >
              <span className={`${activeTab === item.id ? 'text-blue-400' : 'text-zinc-500 group-hover:text-zinc-400'}`}>
                {item.icon}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800/50">
          <button
            onClick={handleInject}
            disabled={isInjecting || status === 'Sentinel Active'}
            className={`w-full py-3 rounded-lg font-bold text-sm transition-all shadow-lg ${
              status === 'Sentinel Active'
                ? 'bg-emerald-600/10 text-emerald-500 border border-emerald-500/30 cursor-default'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-900/20 active:scale-95'
            }`}
          >
            {isInjecting ? 'SYSTEM SCANNING...' : status === 'Sentinel Active' ? 'SYSTEM ACTIVE' : 'INITIALIZE MODULES'}
          </button>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-zinc-500 font-mono">
            <div className={`w-2 h-2 rounded-full ${status === 'Sentinel Active' ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-700'}`} />
            {status}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-zinc-800/50 flex items-center justify-between px-8 bg-[#0a0a0b]/80 backdrop-blur-md z-10">
          <h2 className="text-lg font-semibold capitalize text-zinc-200">{activeTab.replace('_', ' ')}</h2>
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-end">
                <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">Memory Usage</span>
                <span className="text-sm font-mono text-zinc-300">42.8 MB</span>
             </div>
             <div className="w-px h-8 bg-zinc-800" />
             <div className="flex flex-col items-end">
                <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">Process Hook</span>
                <span className="text-sm font-mono text-blue-500">EXTERNAL_ENGINE.EXE</span>
             </div>
          </div>
        </header>

        {/* Dynamic View */}
        <div className="flex-1 overflow-y-auto p-8 bg-gradient-to-b from-[#0a0a0b] to-[#0d0d0e]">
          {activeTab === 'features' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <FeatureGrid features={features} onToggle={toggleFeature} onValueChange={updateFeatureValue} />
                </div>
                <div className="space-y-6">
                   <div className="bg-[#18181b] border border-zinc-800/50 p-6 rounded-xl shadow-xl">
                      <h3 className="text-sm font-bold text-zinc-400 mb-4 flex items-center gap-2 uppercase tracking-widest">
                         <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                         Performance Telemetry
                      </h3>
                      <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={MOCK_METRICS}>
                            <defs>
                              <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="cpu" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCpu)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <div className="bg-zinc-900/50 p-3 rounded border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase">Average Latency</p>
                          <p className="text-lg font-mono text-zinc-200">0.82ms</p>
                        </div>
                        <div className="bg-zinc-900/50 p-3 rounded border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase">Peak Offset</p>
                          <p className="text-lg font-mono text-zinc-200">±12 B</p>
                        </div>
                      </div>
                   </div>

                   <div className="bg-[#18181b] border border-zinc-800/50 p-6 rounded-xl shadow-xl">
                      <h3 className="text-sm font-bold text-zinc-400 mb-4 uppercase tracking-widest">Scanning History</h3>
                      <div className="space-y-3">
                         {[
                           { name: 'LocalPlayer Pointer', status: 'Found', addr: '0x7FF6B2...' },
                           { name: 'EntityList Array', status: 'Found', addr: '0x7FF6C5...' },
                           { name: 'W2S Matrix Offset', status: 'Cached', addr: '0x7FF6D1...' },
                           { name: 'ViewAngles Addr', status: 'Tracking', addr: '0x7FF6E8...' }
                         ].map((scan, i) => (
                           <div key={i} className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                             <div>
                               <p className="text-zinc-300 font-medium">{scan.name}</p>
                               <p className="text-zinc-600 font-mono">{scan.addr}</p>
                             </div>
                             <span className="text-blue-500 font-mono text-[10px]">{scan.status}</span>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && <ArchitectureView />}
          {activeTab === 'config' && <ConfigManager features={features} />}
          {activeTab === 'radar' && <RadarModule />}
        </div>
      </main>
    </div>
  );
}
