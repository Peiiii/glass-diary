import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Float } from '@react-three/drei';
import { Plus, Info } from 'lucide-react';

import { Tank } from './components/Tank';
import { FloatingPhoto } from './components/FloatingPhoto';
import { DiaryModal } from './components/DiaryModal';
import { DiaryEntry } from './types';

// Mock initial data
const INITIAL_ENTRIES: DiaryEntry[] = [
  {
    id: '1',
    title: 'Rainy Day Cafe',
    content: 'The coffee was warm, contrasting with the cold rain against the window pane. A quiet moment of reflection in the bustling city.',
    imageUrl: 'https://picsum.photos/id/106/400/400',
    date: '10/24/2023',
    position: [-1.5, 0.5, 0.5],
    rotation: [0, 0.2, 0]
  },
  {
    id: '2',
    title: 'Mountain Hike',
    content: 'The air was crisp and thin. Standing at the summit, looking down at the world below, I felt infinite.',
    imageUrl: 'https://picsum.photos/id/1036/400/400',
    date: '11/02/2023',
    position: [1.2, -0.5, -0.8],
    rotation: [0, -0.3, 0.1]
  },
  {
    id: '3',
    title: 'City Lights',
    content: 'Neon reflections on wet pavement. The city sleeps, but the lights keep dancing.',
    imageUrl: 'https://picsum.photos/id/1048/400/400',
    date: '11/15/2023',
    position: [0.2, 1.0, 0.2],
    rotation: [0.1, 0, -0.1]
  }
];

const App: React.FC = () => {
  const [entries, setEntries] = useState<DiaryEntry[]>(INITIAL_ENTRIES);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const handleEntryClick = (entry: DiaryEntry) => {
    setSelectedEntry(entry);
    setIsModalOpen(true);
    setIsCreating(false);
  };

  const handleCreateClick = () => {
    setSelectedEntry(null);
    setIsModalOpen(true);
    setIsCreating(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEntry(null);
    setIsCreating(false);
  };

  const handleSaveEntry = (newEntryData: Omit<DiaryEntry, 'id' | 'position' | 'rotation'>) => {
    // Calculate a random position inside the tank
    // Tank boundaries roughly: x: -3.5 to 3.5, y: -2 to 2, z: -1.5 to 1.5
    const position: [number, number, number] = [
      (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 3,
      (Math.random() - 0.5) * 2
    ];
    
    const rotation: [number, number, number] = [
      (Math.random() - 0.5) * 0.2,
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.5) * 0.1
    ];

    const newEntry: DiaryEntry = {
      ...newEntryData,
      id: Date.now().toString(),
      position,
      rotation
    };

    setEntries(prev => [...prev, newEntry]);
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-blue-100 via-sky-100 to-indigo-100 overflow-hidden">
      
      {/* 3D Scene Layer */}
      <Canvas shadows camera={{ position: [0, 0, 8], fov: 45 }}>
        <fog attach="fog" args={['#e0f2fe', 8, 25]} />
        <ambientLight intensity={0.7} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1.5} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <Environment preset="city" />

        <Suspense fallback={null}>
          <group position={[0, -0.5, 0]}>
            <Tank />
            
            {entries.map(entry => (
              <Float key={entry.id} speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                 <FloatingPhoto 
                    entry={entry} 
                    onClick={handleEntryClick} 
                 />
              </Float>
            ))}
          </group>

          <ContactShadows position={[0, -3.5, 0]} opacity={0.4} scale={20} blur={2.5} far={4} color="#0c4a6e" />
        </Suspense>

        <OrbitControls 
          enablePan={false} 
          minPolarAngle={Math.PI / 4} 
          maxPolarAngle={Math.PI / 1.5}
          minDistance={5}
          maxDistance={12}
        />
      </Canvas>

      {/* UI Overlay (HUD) */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-6 flex flex-col justify-between">
        
        {/* Header */}
        <header className="flex justify-between items-start pointer-events-auto">
          <div>
            <h1 className="text-4xl font-serif text-slate-800 tracking-tight drop-shadow-sm">Glass Diary</h1>
            <p className="text-slate-500 font-light mt-1">Memories suspended in time</p>
          </div>
          <button className="bg-white/30 backdrop-blur-md p-3 rounded-full hover:bg-white/50 transition-all text-slate-700 shadow-sm border border-white/40">
            <Info size={24} />
          </button>
        </header>

        {/* Footer Actions */}
        <div className="flex justify-center pointer-events-auto pb-6">
          <button 
            onClick={handleCreateClick}
            className="group relative flex items-center gap-3 bg-white/40 backdrop-blur-xl border border-white/60 px-6 py-4 rounded-2xl shadow-xl hover:bg-white/60 hover:scale-105 transition-all duration-300"
          >
            <div className="bg-gradient-to-tr from-blue-500 to-indigo-500 p-2 rounded-xl text-white shadow-lg group-hover:rotate-12 transition-transform">
              <Plus size={24} />
            </div>
            <span className="text-lg font-medium text-slate-800 font-serif">Add Memory</span>
            
            {/* Glossy sheen effect on button */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
          </button>
        </div>
      </div>

      {/* Modals */}
      <DiaryModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        selectedEntry={selectedEntry}
        onSave={handleSaveEntry}
      />
    </div>
  );
};

export default App;
