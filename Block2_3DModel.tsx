import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Html } from '@react-three/drei';
import { Building, MousePointer, RotateCcw } from 'lucide-react';
import { AnalysisResult, BuildingParams } from '../types';
import { stressToColor, floorStatusDescription } from '../physics';
import { cn } from '../utils';

interface Block2Props {
  params: BuildingParams;
  results: AnalysisResult | null;
  isCalculating: boolean;
  onParamsChange: (params: Partial<BuildingParams>) => void;
  onCalculate: () => void;
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
}

// ── Building Mesh ──────────────────────────────────────────────
function BuildingMesh({
  floors,
  floorHeight,
  width,
  length,
  stressProfile,
}: {
  floors: number;
  floorHeight: number;
  width: number;
  length: number;
  stressProfile: number[];
}) {
  const groupRef = useRef<any>(null);

  // Animate building rotation for idle state
  useFrame((state) => {
    if (groupRef.current && !state.mouse?.x) {
      groupRef.current.rotation.y += 0.0005;
    }
  });

  // Calculate positions and colors
  const floorMeshes = useMemo(() => {
    const meshes = [];
    const floorThickness = 0.2;

    for (let i = 0; i < floors; i++) {
      const y = i * floorHeight + floorHeight / 2;
      const stress = stressProfile[i] || 0;

      meshes.push(
        <group key={`floor-${i}`}>
          {/* Floor slab */}
          <mesh position={[0, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[width, floorThickness, length]} />
            <meshStandardMaterial
              color={stressToColor(stress)}
              emissive={stress > 0.7 ? stressToColor(stress) : undefined}
              emissiveIntensity={stress > 0.7 ? 0.3 : 0}
            />
          </mesh>

          {/* Columns at corners */}
          {[-1, 1].map((sx) =>
            [-1, 1].map((sz) => (
              <mesh
                key={`col-${i}-${sx}-${sz}`}
                position={[
                  sx * (width / 2 - 0.1),
                  y - floorHeight / 2 + floorThickness / 2 + 0.01,
                  sz * (length / 2 - 0.1),
                ]}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[0.15, 0.15, floorHeight - floorThickness, 8]} />
                <meshStandardMaterial
                  color={stress > 0.5 ? '#ef4444' : '#475569'}
                  emissive={stress > 0.8 ? '#ef4444' : undefined}
                  emissiveIntensity={stress > 0.8 ? 0.5 : 0}
                />
              </mesh>
            ))
          )}

          {/* Beam around perimeter */}
          <mesh
            position={[0, y - floorHeight / 2 + floorThickness + 0.1, 0]}
            castShadow
            receiveShadow
          >
            <torusGeometry
              args={[
                Math.sqrt(width * width + length * length) / 2 + 0.1,
                0.1,
                8,
                24,
              ]}
            />
            <meshStandardMaterial
              color={stress > 0.6 ? '#f59e0b' : '#64748b'}
              emissive={stress > 0.6 ? '#f59e0b' : undefined}
              emissiveIntensity={stress > 0.6 ? 0.4 : 0}
            />
          </mesh>

          {/* Stress label for this floor */}
          <Html
            position={[width / 2 + 1, y, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="flex items-center gap-1 whitespace-nowrap">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: stressToColor(stress) }}
              />
              <span className="text-xs text-slate-400">
                {i + 1}-кабат: {stress.toFixed(2)}
              </span>
            </div>
          </Html>
        </group>
      );
    }

    return meshes;
  }, [floors, floorHeight, width, length, stressProfile]);

  // Ground plane
  return (
    <group ref={groupRef}>
      {floorMeshes}

      {/* Ground */}
      <mesh position={[0, -0.5, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width * 3, length * 3]} />
        <meshStandardMaterial color="#0f172a" opacity={0.6} transparent />
      </mesh>

      {/* Grid lines on ground */}
      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.48, 0]}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={`grid-x-${i}`} position={[i * 5 - 22.5, 0, 0]}>
            <planeGeometry args={[0.05, length * 3]} />
            <meshBasicMaterial color="#334155" opacity={0.3} transparent />
          </mesh>
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={`grid-z-${i}`} position={[0, 0, i * 5 - 22.5]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[width * 3, 0.05]} />
            <meshBasicMaterial color="#334155" opacity={0.3} transparent />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ── Loading Fallback ──
function LoadingFallback() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500/30 border-t-cyan-400" />
        <p className="text-sm text-slate-400">Жүктеу...</p>
      </div>
    </Html>
  );
}

// ── Main Component ──
export function Block2_3DModel({ params, results, isCalculating }: Block2Props) {
  const stressProfile = results?.stressProfile || [];
  const hasResults = results !== null;

  return (
    <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-80px)]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-violet-500/10 border border-violet-500/30">
          <Building className="h-5 w-5 text-violet-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Блок 2/5 — 3D модель здания</h2>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100%-80px)]">
        {/* 3D Viewport */}
        <div className="lg:col-span-3 bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden relative">
          <Canvas
            shadows
            camera={{ position: [30, 20, 30], fov: 50 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.3} />
            <directionalLight
              position={[10, 20, 10]}
              intensity={1}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight position={[-10, 10, -10]} intensity={0.5} />
            <Environment preset="night" />

            <Suspense fallback={<LoadingFallback />}>
              {hasResults ? (
                <BuildingMesh
                  floors={params.floors}
                  floorHeight={params.floorHeight}
                  width={params.buildingWidth}
                  length={params.buildingLength}
                  stressProfile={stressProfile}
                />
              ) : (
                <BuildingMesh
                  floors={params.floors}
                  floorHeight={params.floorHeight}
                  width={params.buildingWidth}
                  length={params.buildingLength}
                  stressProfile={Array(params.floors).fill(0)}
                />
              )}
            </Suspense>

            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              autoRotate={!hasResults}
              autoRotateSpeed={0.3}
            />
          </Canvas>

          {/* Viewport controls overlay */}
          <div className="absolute top-3 right-3 flex gap-1">
            <button className="p-1.5 bg-slate-800/50 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
              <RotateCcw className="h-4 w-4" />
            </button>
            <button className="p-1.5 bg-slate-800/50 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
              <MousePointer className="h-4 w-4" />
            </button>
          </div>

          {/* View mode indicator */}
          <div className="absolute bottom-3 left-3 px-2 py-1 bg-slate-800/50 rounded text-xs text-slate-400">
            {hasResults ? 'Режим: анализ напряжений' : 'Режим: 3D-просмотр'}
          </div>
        </div>

        {/* Info Panel */}
        <div className="space-y-4 overflow-y-auto">
          {/* Material Info */}
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
            <h3 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <Building className="h-4 w-4 text-violet-400" />
              Деректілік ақпарат
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Материал:</span>
                <span className="text-white">{params.material}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Этаждар:</span>
                <span className="text-white">{params.floors}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Грунт:</span>
                <span className="text-white">Категория {params.soil}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Аймақ:</span>
                <span className="text-white">{params.region}</span>
              </div>
            </div>
          </div>

          {/* Stress Legend */}
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
            <h3 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
              <MousePointer className="h-4 w-4 text-amber-400" />
              Напряжение палетті (жүйегі)
            </h3>
            <div className="space-y-2">
              <div className="h-4 w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" />
              <div className="flex justify-between text-xs text-slate-500">
                <span>0</span>
                <span>0.3</span>
                <span>0.5</span>
                <span>0.7</span>
                <span>1.0</span>
              </div>
              <div className="space-y-1 mt-3">
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-slate-400">Сау (0.0 - 0.3)</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="text-slate-400">Жоғары (0.3 - 0.7)</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="text-slate-400">Критикалық (0.7+)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Floor Status */}
          {results && (
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
              <h3 className="text-sm font-medium text-slate-300 mb-3">Этаждар статусы</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {stressProfile.map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div
                      className="w-2 h-6 rounded-sm"
                      style={{ backgroundColor: stressToColor(s) }}
                    />
                    <span className="text-xs text-slate-400 w-16">{i + 1}-кабат</span>
                    <span
                      className={cn(
                        'text-xs',
                        s > 0.7 ? 'text-rose-400' : s > 0.3 ? 'text-amber-400' : 'text-emerald-400',
                      )}
                      title={floorStatusDescription(s)}
                    >
                      {s > 0.7 ? 'Критикалық' : s > 0.3 ? 'Жоғары' : 'Сау'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
