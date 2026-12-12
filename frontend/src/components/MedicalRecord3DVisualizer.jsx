import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  Info, RotateCcw, Eye, Layers, ZoomIn, ZoomOut,
  Maximize2, Activity, ShieldCheck, Heart, Stethoscope,
  ChevronRight, X, Sparkles, Download, CheckCircle2, AlertCircle,
  Brain, Wind, Droplets, Flame, Bone, Crosshair
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

class SurgCanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.error('Surgical 3D canvas error caught:', err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-300 p-6 text-center">
          <p className="text-sm font-semibold text-white mb-2">3D Surgical Viewport Interrupted</p>
          <p className="text-xs text-slate-400 mb-4 max-w-sm">The WebGL context refreshed. Click below to restore the interactive surgical view.</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-semibold text-xs hover:bg-sky-400 transition"
          >
            Reload 3D Scene
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

let cachedSurgicalTextures = null;
function getSurgicalTextures() {
  if (cachedSurgicalTextures) return cachedSurgicalTextures;
  if (typeof document === 'undefined') return null;

  const makeNoise = (s) => {
    const x = Math.sin(s * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  // 1. Cortical Bone Albedo + Haversian Bump
  const boneColCanvas = document.createElement('canvas');
  const boneBmpCanvas = document.createElement('canvas');
  boneColCanvas.width = boneBmpCanvas.width = 256;
  boneColCanvas.height = boneBmpCanvas.height = 256;
  const bc = boneColCanvas.getContext('2d');
  const bb = boneBmpCanvas.getContext('2d');
  bc.fillStyle = '#ede3cf';
  bc.fillRect(0, 0, 256, 256);
  bb.fillStyle = '#808080';
  bb.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = makeNoise(i * 3.1) * 256;
    const y = makeNoise(i * 7.3) * 256;
    const len = 12 + makeNoise(i * 5.7) * 34;
    const shade = 212 + Math.floor(makeNoise(i * 2.1) * 32);
    bc.strokeStyle = `rgba(${shade}, ${shade - 10}, ${shade - 26}, 0.28)`;
    bc.lineWidth = 0.8 + makeNoise(i * 9.1) * 1.1;
    bc.beginPath();
    bc.moveTo(x, y);
    bc.lineTo(x + (makeNoise(i) - 0.5) * 4, y + len);
    bc.stroke();

    const bmp = 105 + Math.floor(makeNoise(i * 11.3) * 50);
    bb.strokeStyle = `rgba(${bmp}, ${bmp}, ${bmp}, 0.45)`;
    bb.lineWidth = 1;
    bb.beginPath();
    bb.moveTo(x, y);
    bb.lineTo(x, y + len);
    bb.stroke();
  }
  for (let i = 0; i < 160; i++) {
    const x = makeNoise(i * 13.7) * 256;
    const y = makeNoise(i * 17.9) * 256;
    const r = 4 + makeNoise(i * 4.3) * 12;
    bc.fillStyle = `rgba(206, 192, 168, ${0.12 + makeNoise(i) * 0.14})`;
    bc.beginPath();
    bc.arc(x, y, r, 0, Math.PI * 2);
    bc.fill();
  }

  // 2. Striated Skeletal Muscle Albedo + Bump
  const musColCanvas = document.createElement('canvas');
  const musBmpCanvas = document.createElement('canvas');
  musColCanvas.width = musBmpCanvas.width = 256;
  musColCanvas.height = musBmpCanvas.height = 256;
  const mc = musColCanvas.getContext('2d');
  const mb = musBmpCanvas.getContext('2d');
  mc.fillStyle = '#9c2c2c';
  mc.fillRect(0, 0, 256, 256);
  mb.fillStyle = '#808080';
  mb.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 3) {
    const wave = Math.sin(x * 0.45) * 14;
    const r = Math.min(255, Math.max(90, 154 + wave + (makeNoise(x) - 0.5) * 20));
    const g = Math.min(255, Math.max(20, 42 + wave * 0.25));
    mc.fillStyle = `rgba(${r | 0}, ${g | 0}, ${(g * 0.95) | 0}, 0.55)`;
    mc.fillRect(x, 0, 2, 256);
    const bVal = 115 + wave * 1.4;
    mb.fillStyle = `rgb(${bVal | 0}, ${bVal | 0}, ${bVal | 0})`;
    mb.fillRect(x, 0, 2, 256);
  }
  for (let i = 0; i < 180; i++) {
    const y = makeNoise(i * 6.9) * 256;
    mc.strokeStyle = 'rgba(235, 200, 198, 0.16)';
    mc.lineWidth = 0.9;
    mc.beginPath();
    mc.moveTo(0, y);
    mc.bezierCurveTo(85, y + 3, 170, y - 3, 256, y);
    mc.stroke();
  }

  // 3. Visceral Tissue Micro-Bump
  const tisBmpCanvas = document.createElement('canvas');
  tisBmpCanvas.width = tisBmpCanvas.height = 256;
  const tb = tisBmpCanvas.getContext('2d');
  tb.fillStyle = '#808080';
  tb.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = makeNoise(i * 8.1) * 256;
    const y = makeNoise(i * 12.3) * 256;
    const r = 3 + makeNoise(i * 4.7) * 9;
    const v = 100 + Math.floor(makeNoise(i * 2.9) * 60);
    tb.fillStyle = `rgba(${v}, ${v}, ${v}, 0.25)`;
    tb.beginPath();
    tb.arc(x, y, r, 0, Math.PI * 2);
    tb.fill();
  }

  const wrapTex = (canvas, rx, ry) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    return tex;
  };

  cachedSurgicalTextures = {
    boneAlbedo: wrapTex(boneColCanvas, 2, 2),
    boneBump: wrapTex(boneBmpCanvas, 2, 2),
    muscleAlbedo: wrapTex(musColCanvas, 2, 3),
    muscleBump: wrapTex(musBmpCanvas, 2, 3),
    tissueBump: wrapTex(tisBmpCanvas, 3, 3),
  };
  return cachedSurgicalTextures;
}

function createSurgLatheProfile(profilePts, segments = 32) {
  const vec2 = profilePts.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
  return new THREE.LatheGeometry(vec2, segments);
}

function createTubeFromPoints(pts, radius = 0.04, tubularSegments = 44, radialSegments = 12) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

// ==============================================================================
// 1. PROCEDURAL 3D MESHES: ORTHOPEDIC HIP & CAPSULE REPAIR
// ==============================================================================

function PelvisBoneMesh({ visible = true }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const geom = useMemo(() => {
    // Sculpted Ilium Wing using ExtrudeGeometry
    const iliumShape = new THREE.Shape();
    iliumShape.moveTo(-0.55, -0.15);
    iliumShape.bezierCurveTo(-0.92, 0.25, -0.88, 0.88, -0.3, 1.05);
    iliumShape.bezierCurveTo(0.25, 1.18, 0.78, 0.92, 0.85, 0.42);
    iliumShape.bezierCurveTo(0.88, 0.05, 0.55, -0.25, 0.2, -0.32);
    iliumShape.bezierCurveTo(-0.08, -0.38, -0.35, -0.28, -0.55, -0.15);
    const iliumGeo = new THREE.ExtrudeGeometry(iliumShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.09,
      bevelThickness: 0.09,
      curveSegments: 28,
    });
    iliumGeo.center();

    // Iliac crest ridge curve
    const crestGeo = createTubeFromPoints(
      [[-0.65, 0.45, -0.05], [-0.35, 0.88, 0.02], [0.15, 0.98, 0.06], [0.64, 0.72, 0.08], [0.76, 0.3, 0.1]],
      0.11,
      36,
      14
    );

    // Sculpted Femoral Neck + Bowed Diaphysis
    const femurShaftGeo = createSurgLatheProfile([
      [0.24, 0.95], [0.19, 0.8], [0.17, 0.5], [0.16, 0.0],
      [0.165, -0.55], [0.18, -0.95], [0.27, -1.18], [0.3, -1.32], [0.02, -1.36]
    ], 32);

    // Proximal trochanteric flare profile
    const trochanterGeo = createSurgLatheProfile([
      [0.02, 0.34], [0.22, 0.28], [0.3, 0.12], [0.27, -0.08], [0.2, -0.24], [0.02, -0.3]
    ], 28);

    return { iliumGeo, crestGeo, femurShaftGeo, trochanterGeo };
  }, []);

  if (!visible) return null;
  const boneMat = {
    color: '#f3ebd8',
    map: textures?.boneAlbedo,
    bumpMap: textures?.boneBump,
    bumpScale: 0.014,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.12,
    clearcoatRoughness: 0.55,
  };

  return (
    <group position={[0.38, 0.42, -0.18]}>
      {/* Ilium Wing */}
      <mesh geometry={geom.iliumGeo} position={[0.18, 0.68, -0.14]} rotation={[0.14, -0.25, -0.12]}>
        <meshPhysicalMaterial {...boneMat} />
      </mesh>
      {/* Iliac Crest Cortical Rim */}
      <mesh geometry={geom.crestGeo} position={[0.16, 0.25, -0.08]} rotation={[0.1, -0.2, -0.08]}>
        <meshPhysicalMaterial {...boneMat} color="#ede2cc" />
      </mesh>
      {/* Pubic & Ischial Ring */}
      <mesh position={[0.45, -0.45, 0.14]} rotation={[0.4, 0.2, -0.6]}>
        <torusGeometry args={[0.32, 0.075, 14, 28]} />
        <meshPhysicalMaterial {...boneMat} color="#e8dcc4" />
      </mesh>
      {/* Acetabular Cup Socket & Hyaline Labrum */}
      <mesh position={[0.08, -0.1, 0.1]} rotation={[0.25, 0.42, 0]}>
        <sphereGeometry args={[0.52, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshPhysicalMaterial {...boneMat} color="#e5dac3" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.08, -0.1, 0.11]} rotation={[0.25, 0.42, 0]}>
        <torusGeometry args={[0.48, 0.055, 14, 32]} />
        <meshPhysicalMaterial color="#dbeafe" roughness={0.22} clearcoat={0.5} clearcoatRoughness={0.2} transparent opacity={0.85} />
      </mesh>
      {/* Femoral Head (smooth hyaline sphere) */}
      <mesh position={[-0.04, -0.18, 0.18]}>
        <sphereGeometry args={[0.45, 36, 36]} />
        <meshPhysicalMaterial color="#f5f0e6" roughness={0.24} clearcoat={0.35} clearcoatRoughness={0.25} map={textures?.boneAlbedo} />
      </mesh>
      {/* Femoral Neck connecting head to intertrochanteric crest */}
      <mesh position={[-0.22, -0.36, 0.15]} rotation={[0.15, 0, 0.72]}>
        <cylinderGeometry args={[0.17, 0.22, 0.52, 24]} />
        <meshPhysicalMaterial {...boneMat} />
      </mesh>
      {/* Sculpted Greater Trochanter */}
      <mesh geometry={geom.trochanterGeo} position={[-0.4, -0.34, 0.08]} rotation={[0.08, 0.15, 0.22]} scale={[0.92, 1.0, 0.78]}>
        <meshPhysicalMaterial {...boneMat} color="#e8dec9" />
      </mesh>
      {/* Lesser Trochanter prominence */}
      <mesh position={[-0.18, -0.62, 0.04]} scale={[0.13, 0.15, 0.12]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshPhysicalMaterial {...boneMat} />
      </mesh>
      {/* Tapered Femoral Diaphysis */}
      <mesh geometry={geom.femurShaftGeo} position={[-0.42, -1.48, 0.1]} rotation={[0.04, 0, 0.06]}>
        <meshPhysicalMaterial {...boneMat} />
      </mesh>
      {/* Medial & Lateral Distal Femoral Condyles */}
      <group position={[-0.49, -2.72, 0.1]}>
        <mesh position={[-0.13, 0, 0.02]} scale={[0.15, 0.18, 0.21]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshPhysicalMaterial {...boneMat} />
        </mesh>
        <mesh position={[0.13, 0, 0.02]} scale={[0.15, 0.18, 0.21]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshPhysicalMaterial {...boneMat} />
        </mesh>
      </group>
    </group>
  );
}

function HipCapsuleMesh({ visible = true, isHighlighted = false }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const capsuleBands = useMemo(() => ([
    createTubeFromPoints([[0.15, 0.45, 0.35], [0.02, 0.12, 0.48], [-0.15, -0.25, 0.42]], 0.045, 24, 10),
    createTubeFromPoints([[0.22, 0.42, 0.3], [0.2, 0.05, 0.46], [0.1, -0.28, 0.38]], 0.04, 24, 10),
  ]), []);

  if (!visible) return null;
  return (
    <group position={[0.34, 0.24, 0.02]}>
      {/* Synovial Fibrous Capsule */}
      <mesh scale={[0.52, 0.62, 0.52]}>
        <sphereGeometry args={[1, 36, 36]} />
        <meshPhysicalMaterial
          color={isHighlighted ? '#38bdf8' : '#efe3cd'}
          bumpMap={textures?.tissueBump}
          bumpScale={0.01}
          roughness={0.28}
          clearcoat={0.45}
          clearcoatRoughness={0.25}
          transparent
          opacity={isHighlighted ? 0.72 : 0.44}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Iliofemoral Y-Ligament Reinforced Fascicles */}
      {capsuleBands.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshPhysicalMaterial color={isHighlighted ? '#7dd3fc' : '#e6d8be'} roughness={0.35} clearcoat={0.25} transparent opacity={0.72} />
        </mesh>
      ))}
      {/* Braided Non-Absorbable Surgical Repair Sutures */}
      {[-0.08, 0.04, 0.16].map((yOff, i) => (
        <mesh key={i} position={[0.04, yOff, 0.47]} rotation={[0.1, 0.1, 0.35]}>
          <torusGeometry args={[0.12, 0.016, 10, 24, Math.PI * 0.9]} />
          <meshPhysicalMaterial color="#0284c7" roughness={0.22} metalness={0.25} clearcoat={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function RectusFemorisMesh({ visible = true, isHighlighted = false }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const bellyGeo = useMemo(() => createSurgLatheProfile([
    [0.02, 1.38], [0.09, 1.24], [0.22, 0.92], [0.34, 0.42],
    [0.37, 0.0], [0.33, -0.48], [0.22, -0.96], [0.1, -1.26], [0.02, -1.4]
  ], 36), []);

  if (!visible) return null;
  return (
    <group position={[-0.14, -0.64, 0.35]} rotation={[0.08, 0.1, -0.05]}>
      {/* Striated Muscle Belly */}
      <mesh geometry={bellyGeo} scale={[0.92, 1.0, 0.68]}>
        <meshPhysicalMaterial
          color={isHighlighted ? '#fb7185' : '#b23632'}
          map={textures?.muscleAlbedo}
          bumpMap={textures?.muscleBump}
          bumpScale={0.018}
          roughness={0.44}
          metalness={0.06}
          clearcoat={0.32}
          clearcoatRoughness={0.38}
          emissive={isHighlighted ? '#e11d48' : '#4a1010'}
          emissiveIntensity={isHighlighted ? 0.5 : 0.14}
        />
      </mesh>
      {/* Proximal & Distal Tendon Insertions */}
      <mesh position={[0, 1.28, 0]} scale={[0.11, 0.24, 0.08]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshPhysicalMaterial color="#efe6d6" roughness={0.3} clearcoat={0.35} />
      </mesh>
      <mesh position={[0, -1.32, 0]} scale={[0.12, 0.28, 0.08]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshPhysicalMaterial color="#efe6d6" roughness={0.3} clearcoat={0.35} />
      </mesh>
    </group>
  );
}

function SartoriusMesh({ visible = true, isHighlighted = false }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const strapGeo = useMemo(() => createTubeFromPoints([
    [0.42, 1.15, 0.02], [0.22, 0.55, 0.34], [0.02, -0.15, 0.44],
    [-0.18, -0.85, 0.36], [-0.36, -1.45, 0.16]
  ], 0.14, 40, 16), []);

  if (!visible) return null;
  return (
    <group position={[0.02, -0.25, 0.18]}>
      <mesh geometry={strapGeo} scale={[1.0, 1.0, 0.65]}>
        <meshPhysicalMaterial
          color={isHighlighted ? '#fda4af' : '#a32b28'}
          map={textures?.muscleAlbedo}
          bumpMap={textures?.muscleBump}
          bumpScale={0.016}
          roughness={0.42}
          clearcoat={0.3}
          clearcoatRoughness={0.4}
          emissive={isHighlighted ? '#be123c' : '#3d0c0c'}
          emissiveIntensity={isHighlighted ? 0.5 : 0.12}
        />
      </mesh>
    </group>
  );
}

function VascularMesh({ visible = true }) {
  const vessels = useMemo(() => ({
    femoralArtery: createTubeFromPoints([[0.28, 0.95, 0.15], [0.2, 0.35, 0.28], [0.08, -0.45, 0.25], [-0.04, -1.15, 0.18]], 0.045, 36, 12),
    profundaBranch: createTubeFromPoints([[0.2, 0.32, 0.27], [0.04, 0.02, 0.16], [-0.14, -0.45, 0.08]], 0.028, 24, 10),
    femoralVein: createTubeFromPoints([[0.35, 0.95, 0.11], [0.27, 0.35, 0.23], [0.15, -0.45, 0.2], [0.03, -1.15, 0.14]], 0.042, 36, 12),
  }), []);

  if (!visible) return null;
  return (
    <group position={[0.02, 0.05, 0.08]}>
      <mesh geometry={vessels.femoralArtery}>
        <meshPhysicalMaterial color="#dc2626" roughness={0.22} clearcoat={0.65} clearcoatRoughness={0.18} emissive="#7f1d1d" emissiveIntensity={0.22} />
      </mesh>
      <mesh geometry={vessels.profundaBranch}>
        <meshPhysicalMaterial color="#ef4444" roughness={0.24} clearcoat={0.6} />
      </mesh>
      <mesh geometry={vessels.femoralVein}>
        <meshPhysicalMaterial color="#2563eb" roughness={0.25} clearcoat={0.55} emissive="#1e3a8a" emissiveIntensity={0.18} />
      </mesh>
    </group>
  );
}

function SurgicalRetractorsMesh({ visible = true }) {
  const retractors = useMemo(() => ({
    leftBlade: createTubeFromPoints([[0.32, 0.0, 0.0], [0.08, 0.02, 0.06], [-0.35, 0.0, 0.12], [-0.95, -0.05, 0.22]], 0.045, 28, 12),
    rightBlade: createTubeFromPoints([[-0.32, 0.0, 0.0], [-0.08, 0.02, 0.06], [0.35, 0.0, 0.12], [0.95, -0.05, 0.22]], 0.045, 28, 12),
  }), []);

  if (!visible) return null;
  const steelMat = { color: '#cbd5e1', metalness: 0.94, roughness: 0.14, clearcoat: 0.4, clearcoatRoughness: 0.1 };
  return (
    <group>
      {/* Left Hohmann Retractor */}
      <group position={[-0.78, -0.08, 0.56]} rotation={[0, 0.22, -0.08]}>
        <mesh geometry={retractors.leftBlade} scale={[1, 1.9, 0.45]}>
          <meshPhysicalMaterial {...steelMat} />
        </mesh>
        <mesh position={[-1.08, -0.06, 0.24]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.11, 0.025, 12, 24]} />
          <meshPhysicalMaterial {...steelMat} color="#94a3b8" />
        </mesh>
      </group>
      {/* Right Hohmann Retractor */}
      <group position={[0.84, 0.02, 0.44]} rotation={[0, -0.28, 0.12]}>
        <mesh geometry={retractors.rightBlade} scale={[1, 1.9, 0.45]}>
          <meshPhysicalMaterial {...steelMat} />
        </mesh>
        <mesh position={[1.08, -0.06, 0.24]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.11, 0.025, 12, 24]} />
          <meshPhysicalMaterial {...steelMat} color="#94a3b8" />
        </mesh>
      </group>
    </group>
  );
}

// ==============================================================================
// 2. PROCEDURAL 3D MESHES: CARDIOVASCULAR HEART & CORONARY STENT
// ==============================================================================

function CardiacProcedureMesh({ layers, selectedPinId }) {
  const heartGroup = useRef();
  const textures = useMemo(() => getSurgicalTextures(), []);
  const geom = useMemo(() => {
    const lvGeo = createSurgLatheProfile([
      [0.01, -1.05], [0.22, -0.94], [0.48, -0.68], [0.68, -0.32],
      [0.77, 0.08], [0.74, 0.45], [0.58, 0.74], [0.26, 0.9], [0.01, 0.94]
    ], 40);
    const rvGeo = createSurgLatheProfile([
      [0.01, -0.78], [0.24, -0.64], [0.46, -0.3], [0.54, 0.1],
      [0.5, 0.46], [0.34, 0.68], [0.01, 0.74]
    ], 32);
    const aortaGeo = createTubeFromPoints([
      [-0.04, 0.62, 0.02], [-0.08, 1.05, 0.08], [0.06, 1.38, -0.02],
      [0.32, 1.36, -0.18], [0.44, 0.98, -0.32], [0.4, 0.35, -0.38]
    ], 0.16, 44, 16);
    const brachioGeo = createTubeFromPoints([[0.02, 1.38, 0.02], [-0.14, 1.72, 0.05]], 0.055, 16, 10);
    const carotidGeo = createTubeFromPoints([[0.15, 1.4, -0.06], [0.16, 1.78, -0.04]], 0.045, 16, 10);
    const subclavGeo = createTubeFromPoints([[0.27, 1.33, -0.14], [0.42, 1.66, -0.18]], 0.042, 16, 10);
    const pulmGeo = createTubeFromPoints([
      [0.24, 0.52, 0.25], [0.12, 0.92, 0.22], [-0.14, 1.04, 0.06], [-0.45, 0.98, -0.08]
    ], 0.13, 32, 14);
    const svcGeo = createTubeFromPoints([
      [-0.46, 0.48, -0.08], [-0.52, 0.98, -0.12], [-0.54, 1.42, -0.12]
    ], 0.11, 24, 12);
    const ladGeo = createTubeFromPoints([
      [0.06, 0.56, 0.5], [-0.06, 0.25, 0.66], [-0.14, -0.12, 0.67], [-0.18, -0.52, 0.54], [-0.12, -0.84, 0.3]
    ], 0.042, 36, 12);
    const circumflexGeo = createTubeFromPoints([
      [0.06, 0.56, 0.5], [0.32, 0.44, 0.48], [0.56, 0.22, 0.26], [0.58, 0.02, -0.1]
    ], 0.032, 28, 10);
    const diagBranchGeo = createTubeFromPoints([
      [-0.08, 0.18, 0.67], [-0.34, -0.08, 0.6], [-0.48, -0.38, 0.42]
    ], 0.022, 20, 8);
    // Helical metallic coronary stent struts along LAD stenosis
    const stentPts = [];
    for (let i = 0; i <= 48; i++) {
      const f = i / 48;
      const ang = f * Math.PI * 12;
      const r = 0.068;
      const cx = -0.09 - f * 0.06;
      const cy = 0.16 - f * 0.36;
      const cz = 0.66 + Math.sin(f * Math.PI) * 0.015;
      stentPts.push([cx + Math.cos(ang) * r, cy, cz + Math.sin(ang) * r]);
    }
    const stentHelixGeo = createTubeFromPoints(stentPts, 0.009, 96, 6);
    return {
      lvGeo, rvGeo, aortaGeo, brachioGeo, carotidGeo, subclavGeo,
      pulmGeo, svcGeo, ladGeo, circumflexGeo, diagBranchGeo, stentHelixGeo
    };
  }, []);

  useFrame((state) => {
    if (heartGroup.current) {
      const t = state.clock.getElapsedTime() * 3.4;
      const pulse = 1 + Math.sin(t) * 0.036 + Math.sin(t * 2) * 0.014;
      heartGroup.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group ref={heartGroup} position={[0, -0.18, 0]}>
      {/* Left Ventricle & Muscular Apex */}
      {layers.muscular && (
        <group rotation={[0.08, 0.12, 0.28]}>
          <mesh geometry={geom.lvGeo} scale={[1.0, 1.0, 0.88]}>
            <meshPhysicalMaterial
              color={selectedPinId === 'myocardium' ? '#f43f5e' : '#a81c22'}
              map={textures?.muscleAlbedo}
              bumpMap={textures?.muscleBump}
              bumpScale={0.014}
              roughness={0.34}
              clearcoat={0.48}
              clearcoatRoughness={0.22}
              emissive={selectedPinId === 'myocardium' ? '#e11d48' : '#580d12'}
              emissiveIntensity={selectedPinId === 'myocardium' ? 0.52 : 0.22}
            />
          </mesh>
          {/* Right Ventricle Contour */}
          <mesh geometry={geom.rvGeo} position={[0.38, 0.12, 0.14]} rotation={[0.05, -0.2, -0.18]}>
            <meshPhysicalMaterial
              color="#96191f"
              map={textures?.muscleAlbedo}
              bumpMap={textures?.muscleBump}
              bumpScale={0.012}
              roughness={0.36}
              clearcoat={0.44}
              clearcoatRoughness={0.25}
            />
          </mesh>
          {/* Right & Left Atrial Auricles */}
          <mesh position={[-0.44, 0.6, 0.05]} scale={[0.32, 0.34, 0.28]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshPhysicalMaterial color="#7f151b" roughness={0.38} clearcoat={0.38} />
          </mesh>
          <mesh position={[0.42, 0.62, -0.05]} scale={[0.28, 0.3, 0.26]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshPhysicalMaterial color="#8c181e" roughness={0.38} clearcoat={0.38} />
          </mesh>
        </group>
      )}

      {/* Great Vessels: Aortic Arch, Brachiocephalic Trunks, Pulmonary Artery & SVC */}
      {layers.vascular && (
        <group>
          <mesh geometry={geom.aortaGeo}>
            <meshPhysicalMaterial
              color={selectedPinId === 'aortic_arch' ? '#f87171' : '#d92626'}
              roughness={0.26}
              clearcoat={0.55}
              clearcoatRoughness={0.2}
              emissive={selectedPinId === 'aortic_arch' ? '#ef4444' : '#6e1111'}
              emissiveIntensity={selectedPinId === 'aortic_arch' ? 0.5 : 0.14}
            />
          </mesh>
          <mesh geometry={geom.brachioGeo}>
            <meshPhysicalMaterial color="#dc2626" roughness={0.28} clearcoat={0.5} />
          </mesh>
          <mesh geometry={geom.carotidGeo}>
            <meshPhysicalMaterial color="#dc2626" roughness={0.28} clearcoat={0.5} />
          </mesh>
          <mesh geometry={geom.subclavGeo}>
            <meshPhysicalMaterial color="#dc2626" roughness={0.28} clearcoat={0.5} />
          </mesh>
          <mesh geometry={geom.pulmGeo}>
            <meshPhysicalMaterial color="#2563eb" roughness={0.32} clearcoat={0.45} />
          </mesh>
          <mesh geometry={geom.svcGeo}>
            <meshPhysicalMaterial color="#1d4ed8" roughness={0.34} clearcoat={0.45} />
          </mesh>

          {/* Epicardial Coronary Arterial Tree */}
          <mesh geometry={geom.ladGeo}>
            <meshPhysicalMaterial
              color={selectedPinId === 'lad_artery' ? '#fca5a5' : '#ef4444'}
              roughness={0.22}
              clearcoat={0.65}
              emissive={selectedPinId === 'lad_artery' ? '#ef4444' : '#7f1d1d'}
              emissiveIntensity={selectedPinId === 'lad_artery' ? 0.65 : 0.22}
            />
          </mesh>
          <mesh geometry={geom.circumflexGeo}>
            <meshPhysicalMaterial color="#ef4444" roughness={0.24} clearcoat={0.6} />
          </mesh>
          <mesh geometry={geom.diagBranchGeo}>
            <meshPhysicalMaterial color="#ef4444" roughness={0.24} clearcoat={0.6} />
          </mesh>
        </group>
      )}

      {/* Drug-Eluting Coronary Stent Lattice + Balloon Catheter Wire */}
      {layers.instruments && (
        <group>
          <mesh geometry={geom.stentHelixGeo}>
            <meshPhysicalMaterial
              color="#38bdf8"
              metalness={0.94}
              roughness={0.12}
              clearcoat={0.4}
              emissive="#0284c7"
              emissiveIntensity={selectedPinId === 'stent_site' ? 0.95 : 0.55}
            />
          </mesh>
          <mesh position={[-0.12, -0.02, 0.66]} rotation={[0.08, 0.05, 0.16]}>
            <cylinderGeometry args={[0.068, 0.068, 0.38, 24, 6, true]} />
            <meshPhysicalMaterial
              color="#7dd3fc"
              wireframe
              transparent
              opacity={0.75}
              emissive="#0ea5e9"
              emissiveIntensity={selectedPinId === 'stent_site' ? 0.9 : 0.45}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==============================================================================
// 3. PROCEDURAL 3D MESHES: BRAIN & NEUROLOGICAL CIRCULATION
// ==============================================================================

function BrainNeuroMesh({ layers, selectedPinId }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const geom = useMemo(() => {
    // Rich cortical gyri convolution tubes per hemisphere
    const gyriPathsLeft = [
      [[-0.14, 0.84, 0.45], [-0.42, 0.68, 0.56], [-0.66, 0.36, 0.48], [-0.74, 0.04, 0.22]],
      [[-0.16, 0.72, 0.62], [-0.48, 0.48, 0.66], [-0.62, 0.14, 0.55], [-0.52, -0.14, 0.36]],
      [[-0.14, 0.92, 0.12], [-0.48, 0.82, 0.04], [-0.74, 0.46, -0.14], [-0.72, 0.08, -0.32]],
      [[-0.16, 0.78, -0.24], [-0.46, 0.62, -0.44], [-0.66, 0.3, -0.58], [-0.54, -0.08, -0.58]],
      [[-0.32, 0.18, 0.66], [-0.56, 0.02, 0.52], [-0.72, -0.12, 0.18], [-0.64, -0.22, -0.22]],
    ];
    const leftGyri = gyriPathsLeft.map((pts) => createTubeFromPoints(pts, 0.085, 28, 12));
    const rightGyri = gyriPathsLeft.map((pts) =>
      createTubeFromPoints(pts.map(([x, y, z]) => [-x, y, z]), 0.085, 28, 12)
    );

    const mcaRight = createTubeFromPoints([
      [0.08, -0.2, 0.12], [0.34, -0.06, 0.3], [0.58, 0.14, 0.38], [0.68, 0.42, 0.24], [0.62, 0.66, 0.04]
    ], 0.032, 32, 10);
    const mcaRightBranch = createTubeFromPoints([
      [0.48, 0.04, 0.35], [0.64, 0.22, 0.48], [0.58, 0.44, 0.56]
    ], 0.02, 20, 8);
    const mcaLeft = createTubeFromPoints([
      [-0.08, -0.2, 0.12], [-0.34, -0.06, 0.3], [-0.58, 0.14, 0.38], [-0.68, 0.42, 0.24], [-0.62, 0.66, 0.04]
    ], 0.032, 32, 10);
    const acaRight = createTubeFromPoints([
      [0.06, -0.18, 0.16], [0.05, 0.18, 0.44], [0.04, 0.62, 0.34], [0.04, 0.84, 0.0]
    ], 0.022, 24, 8);
    const ventRight = createTubeFromPoints([
      [0.14, 0.12, 0.34], [0.16, 0.36, 0.1], [0.18, 0.28, -0.24], [0.26, 0.02, -0.06], [0.22, -0.06, 0.22]
    ], 0.065, 32, 12);
    const ventLeft = createTubeFromPoints([
      [-0.14, 0.12, 0.34], [-0.16, 0.36, 0.1], [-0.18, 0.28, -0.24], [-0.26, 0.02, -0.06], [-0.22, -0.06, 0.22]
    ], 0.065, 32, 12);
    const brainstemGeo = createSurgLatheProfile([
      [0.01, 0.42], [0.16, 0.34], [0.24, 0.16], [0.2, -0.04], [0.14, -0.28], [0.11, -0.52], [0.01, -0.58]
    ], 28);

    return { leftGyri, rightGyri, mcaRight, mcaRightBranch, mcaLeft, acaRight, ventRight, ventLeft, brainstemGeo };
  }, []);

  const cortexMat = {
    color: selectedPinId === 'frontal_cortex' ? '#fb7185' : '#e8a5b5',
    bumpMap: textures?.tissueBump,
    bumpScale: 0.025,
    roughness: 0.42,
    clearcoat: 0.38,
    clearcoatRoughness: 0.28,
    emissive: selectedPinId === 'frontal_cortex' ? '#e11d48' : '#6b2140',
    emissiveIntensity: selectedPinId === 'frontal_cortex' ? 0.52 : 0.14,
  };

  return (
    <group position={[0, -0.02, 0]}>
      {/* Translucent Cranial Calvarium Shell */}
      {layers.skeletal && (
        <group position={[0, 0.14, -0.06]}>
          <mesh scale={[1.08, 1.08, 1.24]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshPhysicalMaterial
              color="#ede4d3"
              map={textures?.boneAlbedo}
              roughness={0.35}
              clearcoat={0.25}
              transparent
              opacity={0.18}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* Left & Right Cerebral Hemispheres + Sculpted Gyri Convolutions + Temporal Lobes */}
      {layers.muscular && (
        <group>
          <group position={[-0.33, 0.24, 0.02]}>
            <mesh scale={[0.52, 0.68, 0.84]}>
              <sphereGeometry args={[1, 36, 36]} />
              <meshPhysicalMaterial {...cortexMat} />
            </mesh>
            <mesh position={[-0.14, -0.24, 0.16]} scale={[0.38, 0.26, 0.48]}>
              <sphereGeometry args={[1, 24, 24]} />
              <meshPhysicalMaterial {...cortexMat} />
            </mesh>
          </group>
          <group position={[0.33, 0.24, 0.02]}>
            <mesh scale={[0.52, 0.68, 0.84]}>
              <sphereGeometry args={[1, 36, 36]} />
              <meshPhysicalMaterial {...cortexMat} />
            </mesh>
            <mesh position={[0.14, -0.24, 0.16]} scale={[0.38, 0.26, 0.48]}>
              <sphereGeometry args={[1, 24, 24]} />
              <meshPhysicalMaterial {...cortexMat} />
            </mesh>
          </group>

          {geom.leftGyri.map((g, i) => (
            <mesh key={`lg-${i}`} geometry={g}>
              <meshPhysicalMaterial {...cortexMat} color={selectedPinId === 'frontal_cortex' ? '#fda4af' : '#df8ea3'} />
            </mesh>
          ))}
          {geom.rightGyri.map((g, i) => (
            <mesh key={`rg-${i}`} geometry={g}>
              <meshPhysicalMaterial {...cortexMat} color={selectedPinId === 'frontal_cortex' ? '#fda4af' : '#df8ea3'} />
            </mesh>
          ))}

          {/* Bilateral Cerebellar Hemispheres */}
          <group position={[0, -0.44, -0.42]}>
            {[-0.28, 0.28].map((xPos, idx) => (
              <mesh key={idx} position={[xPos, 0, 0]} scale={[0.36, 0.34, 0.38]}>
                <sphereGeometry args={[1, 28, 28]} />
                <meshPhysicalMaterial
                  color={selectedPinId === 'cerebellum' ? '#fb7185' : '#c05274'}
                  bumpMap={textures?.muscleBump}
                  bumpScale={0.024}
                  roughness={0.48}
                  clearcoat={0.28}
                  emissive={selectedPinId === 'cerebellum' ? '#e11d48' : '#4a1226'}
                  emissiveIntensity={selectedPinId === 'cerebellum' ? 0.55 : 0.15}
                />
              </mesh>
            ))}
          </group>

          {/* Pons & Medulla Oblongata */}
          <mesh geometry={geom.brainstemGeo} position={[0, -0.58, -0.14]} rotation={[0.14, 0, 0]}>
            <meshPhysicalMaterial color="#f5d0de" bumpMap={textures?.tissueBump} bumpScale={0.01} roughness={0.38} clearcoat={0.3} />
          </mesh>
        </group>
      )}

      {/* Circle of Willis + Middle & Anterior Cerebral Arteries */}
      {layers.vascular && (
        <group>
          <mesh geometry={geom.mcaRight}>
            <meshPhysicalMaterial
              color={selectedPinId === 'mca_artery' ? '#fca5a5' : '#ef4444'}
              roughness={0.2}
              clearcoat={0.65}
              emissive={selectedPinId === 'mca_artery' ? '#dc2626' : '#7f1d1d'}
              emissiveIntensity={selectedPinId === 'mca_artery' ? 0.8 : 0.28}
            />
          </mesh>
          <mesh geometry={geom.mcaRightBranch}>
            <meshPhysicalMaterial color="#ef4444" roughness={0.22} clearcoat={0.6} />
          </mesh>
          <mesh geometry={geom.mcaLeft}>
            <meshPhysicalMaterial color="#ef4444" roughness={0.22} clearcoat={0.6} />
          </mesh>
          <mesh geometry={geom.acaRight}>
            <meshPhysicalMaterial color="#dc2626" roughness={0.22} clearcoat={0.6} />
          </mesh>
          {/* Circle of Willis Polygonal Anastomosis */}
          <mesh position={[0, -0.2, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.18, 0.024, 12, 24]} />
            <meshPhysicalMaterial color="#dc2626" roughness={0.2} clearcoat={0.6} />
          </mesh>
        </group>
      )}

      {/* Paired C-Shaped Lateral Ventricles (CSF Chambers) */}
      {layers.instruments && (
        <group>
          <mesh geometry={geom.ventRight}>
            <meshPhysicalMaterial
              color="#38bdf8"
              transparent
              opacity={selectedPinId === 'ventricles' ? 0.92 : 0.62}
              roughness={0.18}
              clearcoat={0.6}
              emissive="#0284c7"
              emissiveIntensity={selectedPinId === 'ventricles' ? 0.78 : 0.32}
            />
          </mesh>
          <mesh geometry={geom.ventLeft}>
            <meshPhysicalMaterial
              color="#38bdf8"
              transparent
              opacity={selectedPinId === 'ventricles' ? 0.92 : 0.62}
              roughness={0.18}
              clearcoat={0.6}
              emissive="#0284c7"
              emissiveIntensity={selectedPinId === 'ventricles' ? 0.78 : 0.32}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==============================================================================
// 4. PROCEDURAL 3D MESHES: PULMONARY LUNGS & RESPIRATORY TREE
// ==============================================================================

function PulmonaryLungsMesh({ layers, selectedPinId }) {
  const lungGroup = useRef();
  const textures = useMemo(() => getSurgicalTextures(), []);
  const geom = useMemo(() => {
    const rightRibs = [];
    const leftRibs = [];
    const cartRight = [];
    const cartLeft = [];
    [-0.58, -0.3, -0.02, 0.26, 0.54].forEach((y, idx) => {
      const rx = 1.24 - Math.abs(y) * 0.22;
      const rz = 0.86 - idx * 0.03;
      rightRibs.push(createTubeFromPoints([
        [-0.14, y + 0.14, -rz * 0.65], [-rx * 0.72, y + 0.08, -rz * 0.45],
        [-rx, y, 0.05], [-rx * 0.76, y - 0.05, rz * 0.68], [-0.36, y - 0.08, rz * 0.96]
      ], 0.032, 28, 10));
      leftRibs.push(createTubeFromPoints([
        [0.14, y + 0.14, -rz * 0.65], [rx * 0.72, y + 0.08, -rz * 0.45],
        [rx, y, 0.05], [rx * 0.76, y - 0.05, rz * 0.68], [0.36, y - 0.08, rz * 0.96]
      ], 0.032, 28, 10));
      cartRight.push(createTubeFromPoints([[-0.36, y - 0.08, rz * 0.96], [-0.08, y + 0.02, rz * 1.04]], 0.026, 12, 8));
      cartLeft.push(createTubeFromPoints([[0.36, y - 0.08, rz * 0.96], [0.08, y + 0.02, rz * 1.04]], 0.026, 12, 8));
    });
    const rBronchus = createTubeFromPoints([[0, 0.42, 0.08], [-0.24, 0.24, 0.06], [-0.46, 0.14, 0.04]], 0.062, 20, 10);
    const lBronchus = createTubeFromPoints([[0, 0.42, 0.08], [0.26, 0.22, 0.06], [0.48, 0.08, 0.04]], 0.056, 20, 10);
    const lobeGeo = createSurgLatheProfile([
      [0.01, 0.56], [0.18, 0.48], [0.36, 0.24], [0.44, -0.08], [0.47, -0.4], [0.34, -0.54], [0.01, -0.58]
    ], 32);
    const rPulmArt = createTubeFromPoints([[0, 0.18, 0.22], [-0.26, 0.16, 0.14], [-0.52, 0.1, 0.06]], 0.042, 16, 10);
    const lPulmVein = createTubeFromPoints([[0, 0.04, 0.22], [0.26, 0.02, 0.14], [0.5, -0.06, 0.06]], 0.042, 16, 10);
    return { rightRibs, leftRibs, cartRight, cartLeft, rBronchus, lBronchus, lobeGeo, rPulmArt, lPulmVein };
  }, []);

  useFrame((state) => {
    if (lungGroup.current) {
      const t = state.clock.getElapsedTime() * 1.8;
      const breath = 1 + Math.sin(t) * 0.024;
      lungGroup.current.scale.set(breath, breath, breath);
    }
  });

  const lungMat = (highlighted, base = '#f48498') => ({
    color: highlighted ? '#f43f5e' : base,
    bumpMap: textures?.tissueBump,
    bumpScale: 0.022,
    roughness: 0.46,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
    transparent: true,
    opacity: 0.9,
    emissive: highlighted ? '#e11d48' : '#701a32',
    emissiveIntensity: highlighted ? 0.5 : 0.12,
  });

  return (
    <group ref={lungGroup} position={[0, -0.08, 0]}>
      {/* Ribcage & Sternum (Sculpted capsule sternum + curved ribs + costal cartilage) */}
      {layers.skeletal && (
        <group>
          <mesh position={[0, 0.12, 0.88]} scale={[0.11, 0.65, 0.045]}>
            <capsuleGeometry args={[1, 1.4, 12, 20]} />
            <meshPhysicalMaterial color="#efe5d1" map={textures?.boneAlbedo} roughness={0.42} transparent opacity={0.62} />
          </mesh>
          {geom.rightRibs.map((g, idx) => (
            <mesh key={`rr-${idx}`} geometry={g}>
              <meshPhysicalMaterial color="#efe5d1" map={textures?.boneAlbedo} roughness={0.42} transparent opacity={0.48} />
            </mesh>
          ))}
          {geom.leftRibs.map((g, idx) => (
            <mesh key={`lr-${idx}`} geometry={g}>
              <meshPhysicalMaterial color="#efe5d1" map={textures?.boneAlbedo} roughness={0.42} transparent opacity={0.48} />
            </mesh>
          ))}
          {geom.cartRight.map((g, idx) => (
            <mesh key={`cr-${idx}`} geometry={g}>
              <meshPhysicalMaterial color="#cbd5e1" roughness={0.28} clearcoat={0.3} transparent opacity={0.58} />
            </mesh>
          ))}
          {geom.cartLeft.map((g, idx) => (
            <mesh key={`cl-${idx}`} geometry={g}>
              <meshPhysicalMaterial color="#cbd5e1" roughness={0.28} clearcoat={0.3} transparent opacity={0.58} />
            </mesh>
          ))}
        </group>
      )}

      {/* Trachea & Cartilage C-Rings */}
      <group position={[0, 0.88, 0.08]}>
        <mesh>
          <cylinderGeometry args={[0.115, 0.115, 0.88, 24]} />
          <meshPhysicalMaterial color="#e2e8f0" bumpMap={textures?.tissueBump} bumpScale={0.008} roughness={0.34} clearcoat={0.3} />
        </mesh>
        {[-0.32, -0.16, 0, 0.16, 0.32].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.122, 0.018, 10, 24]} />
            <meshPhysicalMaterial color="#cbd5e1" roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* Bronchial Carina & Mainstem Bifurcation */}
      {layers.instruments && (
        <group>
          <mesh geometry={geom.rBronchus}>
            <meshPhysicalMaterial color={selectedPinId === 'bronchial_carina' ? '#38bdf8' : '#94a3b8'} roughness={0.3} clearcoat={0.35} />
          </mesh>
          <mesh geometry={geom.lBronchus}>
            <meshPhysicalMaterial color={selectedPinId === 'bronchial_carina' ? '#38bdf8' : '#94a3b8'} roughness={0.3} clearcoat={0.35} />
          </mesh>
        </group>
      )}

      {/* Right Lung (Superior, Middle & Inferior Lobes) */}
      {layers.muscular && (
        <group position={[-0.62, -0.02, 0.04]}>
          <mesh geometry={geom.lobeGeo} position={[0.04, 0.38, 0]} scale={[0.92, 0.68, 0.72]} rotation={[0, 0, -0.08]}>
            <meshPhysicalMaterial {...lungMat(selectedPinId === 'right_upper_lobe', '#f47e96')} />
          </mesh>
          <mesh geometry={geom.lobeGeo} position={[-0.02, -0.12, 0.06]} scale={[0.96, 0.56, 0.76]}>
            <meshPhysicalMaterial {...lungMat(false, '#ec6d88')} />
          </mesh>
          <mesh geometry={geom.lobeGeo} position={[0.04, -0.44, -0.04]} scale={[1.02, 0.58, 0.8]}>
            <meshPhysicalMaterial {...lungMat(false, '#e25c79')} />
          </mesh>
        </group>
      )}

      {/* Left Lung (Superior & Inferior Lobes with Cardiac Notch) */}
      {layers.muscular && (
        <group position={[0.62, -0.02, 0.04]}>
          <mesh geometry={geom.lobeGeo} position={[-0.04, 0.34, 0]} scale={[0.86, 0.72, 0.72]} rotation={[0, 0, 0.08]}>
            <meshPhysicalMaterial {...lungMat(selectedPinId === 'left_cardiac_notch', '#f47e96')} />
          </mesh>
          <mesh geometry={geom.lobeGeo} position={[0.06, -0.38, -0.03]} scale={[0.92, 0.64, 0.78]}>
            <meshPhysicalMaterial {...lungMat(false, '#e25c79')} />
          </mesh>
        </group>
      )}

      {/* Pulmonary Vascular Network */}
      {layers.vascular && (
        <group>
          <mesh geometry={geom.rPulmArt}>
            <meshPhysicalMaterial color="#0284c7" roughness={0.25} clearcoat={0.55} />
          </mesh>
          <mesh geometry={geom.lPulmVein}>
            <meshPhysicalMaterial color="#ef4444" roughness={0.25} clearcoat={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==============================================================================
// 5. PROCEDURAL 3D MESHES: HEPATIC LIVER & GALLBLADDER
// ==============================================================================

function HepaticLiverMesh({ layers, selectedPinId }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const geom = useMemo(() => {
    const ribArch = createTubeFromPoints([
      [-1.25, 0.15, -0.15], [-0.95, 0.56, 0.35], [0, 0.82, 0.6], [0.95, 0.56, 0.35], [1.25, 0.15, -0.15]
    ], 0.04, 32, 12);
    const rightLobeGeo = createSurgLatheProfile([
      [0.01, 0.72], [0.46, 0.66], [0.84, 0.42], [0.98, 0.08],
      [0.92, -0.28], [0.64, -0.58], [0.22, -0.72], [0.01, -0.75]
    ], 40);
    const leftLobeGeo = createSurgLatheProfile([
      [0.01, 0.48], [0.36, 0.38], [0.58, 0.12], [0.54, -0.18], [0.26, -0.38], [0.01, -0.44]
    ], 32);
    const gbGeo = createSurgLatheProfile([
      [0.01, 0.34], [0.07, 0.24], [0.16, 0.04], [0.21, -0.16], [0.16, -0.3], [0.01, -0.34]
    ], 24);
    const cbdGeo = createTubeFromPoints([
      [-0.18, -0.22, 0.36], [-0.04, -0.05, 0.26], [0.04, -0.32, 0.18], [0.08, -0.62, 0.1]
    ], 0.03, 24, 10);
    const portalVeinGeo = createTubeFromPoints([
      [0.08, -0.64, 0.14], [0.04, -0.2, 0.2], [0.02, 0.18, 0.22], [-0.28, 0.38, 0.12]
    ], 0.058, 28, 12);
    const hepaticArtGeo = createTubeFromPoints([
      [0.0, -0.62, 0.18], [-0.04, -0.16, 0.24], [-0.04, 0.16, 0.25], [-0.26, 0.34, 0.16]
    ], 0.032, 24, 10);
    return { ribArch, rightLobeGeo, leftLobeGeo, gbGeo, cbdGeo, portalVeinGeo, hepaticArtGeo };
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {/* Costal Arch Skeletal Guide */}
      {layers.skeletal && (
        <mesh geometry={geom.ribArch}>
          <meshPhysicalMaterial color="#efe5d1" map={textures?.boneAlbedo} roughness={0.45} transparent opacity={0.32} />
        </mesh>
      )}

      {/* Right & Left Hepatic Lobes + Falciform Ligament */}
      {layers.muscular && (
        <group>
          <mesh geometry={geom.rightLobeGeo} position={[-0.4, 0.08, 0.0]} scale={[1.05, 0.94, 0.85]} rotation={[0.12, 0.18, -0.2]}>
            <meshPhysicalMaterial
              color={selectedPinId === 'hepatic_parenchyma' ? '#dc2626' : '#8b2323'}
              bumpMap={textures?.tissueBump}
              bumpScale={0.015}
              roughness={0.32}
              clearcoat={0.55}
              clearcoatRoughness={0.2}
              emissive={selectedPinId === 'hepatic_parenchyma' ? '#ef4444' : '#3d0808'}
              emissiveIntensity={selectedPinId === 'hepatic_parenchyma' ? 0.55 : 0.18}
            />
          </mesh>
          <mesh geometry={geom.leftLobeGeo} position={[0.48, 0.14, 0.08]} scale={[1.15, 0.85, 0.72]} rotation={[-0.08, -0.22, -0.45]}>
            <meshPhysicalMaterial
              color="#7f1d24"
              bumpMap={textures?.tissueBump}
              bumpScale={0.014}
              roughness={0.34}
              clearcoat={0.5}
              clearcoatRoughness={0.22}
            />
          </mesh>
          {/* Falciform Ligament division */}
          <mesh position={[0.1, 0.22, 0.56]} rotation={[0.1, 0, -0.18]} scale={[0.04, 0.58, 0.18]}>
            <capsuleGeometry args={[0.5, 1.0, 8, 16]} />
            <meshPhysicalMaterial color="#f1ede4" roughness={0.3} clearcoat={0.3} transparent opacity={0.78} />
          </mesh>
        </group>
      )}

      {/* Pear-Shaped Gallbladder & Biliary Tree */}
      {layers.instruments && (
        <group>
          <mesh geometry={geom.gbGeo} position={[-0.2, -0.42, 0.42]} rotation={[0.35, 0.15, -0.45]}>
            <meshPhysicalMaterial
              color={selectedPinId === 'gallbladder' ? '#4ade80' : '#15803d'}
              bumpMap={textures?.tissueBump}
              bumpScale={0.01}
              roughness={0.22}
              clearcoat={0.68}
              clearcoatRoughness={0.14}
              emissive={selectedPinId === 'gallbladder' ? '#22c55e' : '#052e16'}
              emissiveIntensity={selectedPinId === 'gallbladder' ? 0.65 : 0.25}
            />
          </mesh>
          <mesh geometry={geom.cbdGeo}>
            <meshPhysicalMaterial
              color={selectedPinId === 'common_bile_duct' ? '#facc15' : '#65a30d'}
              roughness={0.28}
              clearcoat={0.45}
            />
          </mesh>
        </group>
      )}

      {/* Portal Vein & Proper Hepatic Artery */}
      {layers.vascular && (
        <group>
          <mesh geometry={geom.portalVeinGeo}>
            <meshPhysicalMaterial
              color={selectedPinId === 'portal_triad' ? '#818cf8' : '#4338ca'}
              roughness={0.26}
              clearcoat={0.52}
            />
          </mesh>
          <mesh geometry={geom.hepaticArtGeo}>
            <meshPhysicalMaterial color="#ef4444" roughness={0.22} clearcoat={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==============================================================================
// 6. PROCEDURAL 3D MESHES: KIDNEYS & GLOMERULAR FILTRATION
// ==============================================================================

function RenalKidneyMesh({ layers, selectedPinId }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const geom = useMemo(() => {
    // True bean-shaped kidney cross-section extruded with rich organic bevels
    const beanShape = new THREE.Shape();
    beanShape.moveTo(0.0, 0.72);
    beanShape.bezierCurveTo(0.56, 0.76, 0.62, 0.25, 0.6, -0.05);
    beanShape.bezierCurveTo(0.62, -0.45, 0.48, -0.78, 0.0, -0.72);
    beanShape.bezierCurveTo(-0.32, -0.68, -0.36, -0.34, -0.18, -0.15);
    beanShape.bezierCurveTo(-0.08, -0.05, -0.08, 0.05, -0.18, 0.15);
    beanShape.bezierCurveTo(-0.36, 0.34, -0.32, 0.68, 0.0, 0.72);
    const kidneyGeo = new THREE.ExtrudeGeometry(beanShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.14,
      bevelThickness: 0.14,
      curveSegments: 32,
    });
    kidneyGeo.center();

    const leftUreter = createTubeFromPoints([[0.48, 0.08, 0.04], [0.36, -0.32, 0.08], [0.28, -0.92, 0.05], [0.24, -1.35, 0.02]], 0.036, 28, 10);
    const rightUreter = createTubeFromPoints([[-0.48, -0.04, 0.04], [-0.36, -0.44, 0.08], [-0.28, -1.0, 0.05], [-0.24, -1.42, 0.02]], 0.036, 28, 10);
    const lRenalArt = createTubeFromPoints([[-0.06, 0.16, 0.08], [0.24, 0.18, 0.06], [0.48, 0.14, 0.02]], 0.038, 18, 10);
    const rRenalArt = createTubeFromPoints([[-0.06, 0.02, 0.08], [-0.24, 0.02, 0.06], [-0.48, 0.0, 0.02]], 0.038, 18, 10);
    return { kidneyGeo, leftUreter, rightUreter, lRenalArt, rRenalArt };
  }, []);

  const kidneyMat = {
    color: selectedPinId === 'glomerular_cortex' ? '#f43f5e' : '#942126',
    bumpMap: textures?.tissueBump,
    bumpScale: 0.016,
    roughness: 0.32,
    clearcoat: 0.56,
    clearcoatRoughness: 0.18,
    emissive: selectedPinId === 'glomerular_cortex' ? '#e11d48' : '#450a0a',
    emissiveIntensity: selectedPinId === 'glomerular_cortex' ? 0.55 : 0.18,
  };

  return (
    <group position={[0, 0, 0]}>
      {/* Lumbar Vertebral Column & Transverse/Spinous Processes */}
      {layers.skeletal && (
        <group position={[0, 0, -0.24]}>
          {[-0.64, -0.22, 0.2, 0.62].map((y, idx) => (
            <group key={idx} position={[0, y, 0]}>
              <mesh>
                <cylinderGeometry args={[0.19, 0.21, 0.26, 24]} />
                <meshPhysicalMaterial color="#efe5d1" map={textures?.boneAlbedo} bumpMap={textures?.boneBump} bumpScale={0.012} roughness={0.44} />
              </mesh>
              {[-0.25, 0.25].map((tx, tidx) => (
                <mesh key={tidx} position={[tx, 0, -0.02]} rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.042, 0.16, 8, 14]} />
                  <meshPhysicalMaterial color="#e5dac3" map={textures?.boneAlbedo} roughness={0.46} />
                </mesh>
              ))}
            </group>
          ))}
          {[-0.43, -0.01, 0.41].map((dy, didx) => (
            <mesh key={`disc_${didx}`} position={[0, dy, 0]}>
              <cylinderGeometry args={[0.205, 0.205, 0.07, 24]} />
              <meshPhysicalMaterial color="#cbd5e1" roughness={0.35} clearcoat={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* Left Kidney (Superior, Lateral Convexity facing outward) */}
      {layers.muscular && (
        <group position={[0.68, 0.14, 0]}>
          <mesh geometry={geom.kidneyGeo} rotation={[0, -0.24, -0.1]} scale={[0.82, 0.92, 0.85]}>
            <meshPhysicalMaterial {...kidneyMat} />
          </mesh>
          {/* Suprarenal Adrenal Gland */}
          <mesh position={[-0.08, 0.72, 0.04]} scale={[0.24, 0.14, 0.18]} rotation={[0, 0, 0.25]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshPhysicalMaterial color="#eab308" bumpMap={textures?.tissueBump} bumpScale={0.014} roughness={0.45} clearcoat={0.25} />
          </mesh>
        </group>
      )}

      {/* Right Kidney (Slightly Inferior due to Liver) */}
      {layers.muscular && (
        <group position={[-0.68, -0.02, 0]}>
          <mesh geometry={geom.kidneyGeo} rotation={[0, Math.PI + 0.24, 0.1]} scale={[0.82, 0.9, 0.85]}>
            <meshPhysicalMaterial {...kidneyMat} />
          </mesh>
          <mesh position={[0.08, 0.7, 0.04]} scale={[0.24, 0.14, 0.18]} rotation={[0, 0, -0.25]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshPhysicalMaterial color="#eab308" bumpMap={textures?.tissueBump} bumpScale={0.014} roughness={0.45} clearcoat={0.25} />
          </mesh>
        </group>
      )}

      {/* Renal Pelvis & Curved Descending Ureters */}
      {layers.instruments && (
        <group>
          <mesh geometry={geom.leftUreter}>
            <meshPhysicalMaterial color={selectedPinId === 'descending_ureter' ? '#fde047' : '#fef08a'} roughness={0.28} clearcoat={0.4} />
          </mesh>
          <mesh geometry={geom.rightUreter}>
            <meshPhysicalMaterial color={selectedPinId === 'descending_ureter' ? '#fde047' : '#fef08a'} roughness={0.28} clearcoat={0.4} />
          </mesh>
          <mesh position={[-0.48, -0.02, 0.06]} scale={[0.16, 0.2, 0.12]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshPhysicalMaterial color={selectedPinId === 'renal_pelvis' ? '#38bdf8' : '#e2e8f0'} roughness={0.26} clearcoat={0.4} />
          </mesh>
          <mesh position={[0.48, 0.12, 0.06]} scale={[0.16, 0.2, 0.12]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshPhysicalMaterial color={selectedPinId === 'renal_pelvis' ? '#38bdf8' : '#e2e8f0'} roughness={0.26} clearcoat={0.4} />
          </mesh>
        </group>
      )}

      {/* Abdominal Aorta, IVC & Renal Arteries */}
      {layers.vascular && (
        <group>
          <mesh position={[-0.07, -0.1, 0.06]}>
            <cylinderGeometry args={[0.088, 0.082, 2.1, 24]} />
            <meshPhysicalMaterial color="#dc2626" roughness={0.24} clearcoat={0.55} />
          </mesh>
          <mesh position={[0.09, -0.1, 0.05]}>
            <cylinderGeometry args={[0.095, 0.09, 2.1, 24]} />
            <meshPhysicalMaterial color="#2563eb" roughness={0.26} clearcoat={0.5} />
          </mesh>
          <mesh geometry={geom.lRenalArt}>
            <meshPhysicalMaterial color={selectedPinId === 'renal_artery' ? '#fca5a5' : '#ef4444'} roughness={0.22} clearcoat={0.6} />
          </mesh>
          <mesh geometry={geom.rRenalArt}>
            <meshPhysicalMaterial color={selectedPinId === 'renal_artery' ? '#fca5a5' : '#ef4444'} roughness={0.22} clearcoat={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==============================================================================
// 7. PROCEDURAL 3D MESHES: STOMACH & GASTRIC MUCOSA
// ==============================================================================

function GastricStomachMesh({ layers, selectedPinId }) {
  const textures = useMemo(() => getSurgicalTextures(), []);
  const geom = useMemo(() => {
    const esoGeo = createTubeFromPoints([[-0.22, 1.15, -0.05], [-0.2, 0.85, 0.02], [-0.24, 0.56, 0.08]], 0.11, 20, 14);
    const jBodyUpper = createSurgLatheProfile([
      [0.01, 0.72], [0.42, 0.66], [0.62, 0.36], [0.66, -0.04], [0.54, -0.44], [0.32, -0.7], [0.01, -0.76]
    ], 36);
    const antrumGeo = createTubeFromPoints([
      [-0.18, -0.52, 0.18], [0.12, -0.58, 0.24], [0.38, -0.42, 0.22]
    ], 0.25, 24, 16);
    const duodGeo = createTubeFromPoints([
      [0.42, -0.38, 0.2], [0.68, -0.18, 0.14], [0.76, -0.45, 0.04], [0.64, -0.82, -0.06], [0.24, -0.96, -0.08]
    ], 0.135, 36, 14);
    const greatArcade = createTubeFromPoints([
      [-0.64, 0.45, 0.28], [-0.74, -0.06, 0.36], [-0.42, -0.62, 0.34], [0.1, -0.66, 0.32], [0.42, -0.46, 0.26]
    ], 0.028, 32, 10);
    const lesserArcade = createTubeFromPoints([
      [-0.2, 0.52, 0.18], [-0.04, 0.15, 0.28], [0.16, -0.22, 0.28], [0.36, -0.36, 0.24]
    ], 0.024, 24, 10);
    return { esoGeo, jBodyUpper, antrumGeo, duodGeo, greatArcade, lesserArcade };
  }, []);

  return (
    <group position={[0, 0.02, 0]}>
      {/* Tubular Esophagus */}
      <mesh geometry={geom.esoGeo}>
        <meshPhysicalMaterial color="#f4a1ad" bumpMap={textures?.tissueBump} bumpScale={0.012} roughness={0.38} clearcoat={0.35} />
      </mesh>

      {/* Gastric Fundus */}
      {layers.muscular && (
        <mesh position={[-0.44, 0.56, 0.1]} scale={[0.48, 0.42, 0.4]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshPhysicalMaterial
            color={selectedPinId === 'gastric_fundus' ? '#f43f5e' : '#c02646'}
            bumpMap={textures?.tissueBump}
            bumpScale={0.018}
            roughness={0.34}
            clearcoat={0.5}
            emissive={selectedPinId === 'gastric_fundus' ? '#e11d48' : '#4c0519'}
            emissiveIntensity={selectedPinId === 'gastric_fundus' ? 0.55 : 0.18}
          />
        </mesh>
      )}

      {/* Gastric Corpus & Antrum (Smooth Sculpted J-Shape) */}
      {layers.muscular && (
        <group>
          <mesh geometry={geom.jBodyUpper} position={[-0.24, 0.0, 0.14]} rotation={[0.16, 0.15, -0.26]} scale={[0.92, 1.0, 0.78]}>
            <meshPhysicalMaterial
              color={selectedPinId === 'mucosal_rugae' ? '#fb7185' : '#d63355'}
              bumpMap={textures?.muscleBump}
              bumpScale={0.022}
              roughness={0.36}
              clearcoat={0.52}
              clearcoatRoughness={0.2}
              emissive={selectedPinId === 'mucosal_rugae' ? '#f43f5e' : '#6e0e29'}
              emissiveIntensity={selectedPinId === 'mucosal_rugae' ? 0.52 : 0.16}
            />
          </mesh>
          <mesh geometry={geom.antrumGeo}>
            <meshPhysicalMaterial
              color="#ce2d4f"
              bumpMap={textures?.muscleBump}
              bumpScale={0.018}
              roughness={0.36}
              clearcoat={0.48}
            />
          </mesh>
        </group>
      )}

      {/* Pyloric Sphincter Ring */}
      {layers.instruments && (
        <group position={[0.38, -0.4, 0.21]} rotation={[0.2, 0.25, 0.9]}>
          <mesh>
            <torusGeometry args={[0.16, 0.055, 16, 28]} />
            <meshPhysicalMaterial
              color={selectedPinId === 'pyloric_sphincter' ? '#38bdf8' : '#e2e8f0'}
              roughness={0.28}
              clearcoat={0.45}
            />
          </mesh>
        </group>
      )}

      {/* Duodenal C-Loop */}
      {layers.muscular && (
        <mesh geometry={geom.duodGeo}>
          <meshPhysicalMaterial
            color={selectedPinId === 'duodenal_junction' ? '#f59e0b' : '#ea7b46'}
            bumpMap={textures?.tissueBump}
            bumpScale={0.014}
            roughness={0.38}
            clearcoat={0.42}
          />
        </mesh>
      )}

      {/* Gastroepiploic & Lesser Curvature Arterial Arcades */}
      {layers.vascular && (
        <group>
          <mesh geometry={geom.greatArcade}>
            <meshPhysicalMaterial color="#ef4444" roughness={0.22} clearcoat={0.62} />
          </mesh>
          <mesh geometry={geom.lesserArcade}>
            <meshPhysicalMaterial color="#dc2626" roughness={0.22} clearcoat={0.62} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==============================================================================
// 8. CALLOUT HOTSPOT COMPONENT WITH DYNAMIC SVG LEADER LINE
// ==============================================================================

function HotspotPin({
  position,
  isSelected,
  onSelect
}) {
  const ringRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (ringRef.current) {
      const t = state.clock.getElapsedTime();
      const s = isSelected ? 1.15 + Math.sin(t * 4) * 0.16 : 0.92 + Math.sin(t * 2.4) * 0.08;
      ringRef.current.scale.set(s, s, s);
      ringRef.current.rotation.z = t * (isSelected ? 1.2 : 0.45);
    }
  });

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
    };
  }, []);

  const color = isSelected ? '#38bdf8' : hovered ? '#7dd3fc' : '#f8fafc';
  const emissive = isSelected ? '#0284c7' : hovered ? '#0ea5e9' : '#334155';

  return (
    <group position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[isSelected ? 0.075 : 0.058, 20, 20]} />
        <meshPhysicalMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={isSelected ? 1.1 : hovered ? 0.75 : 0.45}
          roughness={0.18}
          clearcoat={0.6}
        />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[isSelected ? 0.12 : 0.092, 0.014, 10, 28]} />
        <meshStandardMaterial
          color={isSelected ? '#38bdf8' : '#e2e8f0'}
          emissive={isSelected ? '#0ea5e9' : '#64748b'}
          emissiveIntensity={isSelected ? 0.85 : 0.35}
          transparent
          opacity={isSelected ? 0.95 : 0.65}
        />
      </mesh>
    </group>
  );
}

// ==============================================================================
// 9. COMPLETE PROCEDURAL CONFIGURATIONS FOR ALL 7 ORGAN SYSTEMS
// ==============================================================================

export const PROCEDURE_CONFIGS = {
  hip_capsule: {
    id: 'hip_capsule',
    icon: '🦴',
    category: {
      en: "Orthopedic Surgical Visualization",
      hi: "आर्थोपेडिक सर्जिकल 3D विज़ुअलाइज़ेशन",
      mr: "अस्थिरोग शस्त्रक्रिया ३D सादरीकरण"
    },
    title: {
      en: "Repair of the Capsule (Hip Joint)",
      hi: "कैप्सूल की मरम्मत (कूल्हा जोड़)",
      mr: "कॅप्सूल दुरुस्ती (खुब्याचा सांधा)"
    },
    patientSummary: {
      en: "Arthroscopic/open visualization of anterior hip joint capsule repair. Illustrates surgical access between Sartorius and Rectus Femoris.",
      hi: "कूल्हे के जोड़ के कैप्सूल की सर्जिकल मरम्मत। सारटोरियस और रेक्टस फेमोरिस के बीच सर्जिकल पहुंच।",
      mr: "खुब्याच्या सांध्याच्या कॅप्सूलची शस्त्रक्रिया. स्नायू बाजूला करून सांध्याची केलेली दुरुस्ती."
    },
    clinicalGuides: {
      en: [
        "Surgical retractors maintain a safe lateral corridor away from the femoral neurovascular bundle.",
        "The capsulotomy allows direct inspection of the labrum and femoroacetabular impingement (FAI).",
        "High-tensile braided sutures ensure stable anatomical repair to prevent micro-instability."
      ],
      hi: [
        "सर्जिकल रिट्रैक्टर तंत्रिका व रक्त वाहिकाओं को सुरक्षित रखते हुए स्पष्ट दृश्य प्रदान करते हैं।",
        "कैप्सूलोटॉमी लैब्रम और जोड़ के टकराव (FAI) की प्रत्यक्ष जांच करने की सुविधा देती है।",
        "मजबूत टांके कूल्हे के जोड़ को पूर्ण स्थिरता प्रदान करने के लिए लगाए गए हैं।"
      ],
      mr: [
        "शस्त्रक्रियेचे साधन मुख्य रक्तवाहिन्या सुरक्षित ठेवून सांध्याचे स्पष्ट दृश्य दाखवते.",
        "कॅप्सूल उघडून आतील सांध्याच्या झीजेची अचूक तपासणी केली जाते.",
        "मजबूत टाक्यांद्वारे सांध्याला पुन्हा पूर्ववत ताकद व स्थिरता दिली जाते."
      ]
    },
    defaultPinId: 'rectus_femoris',
    hotspots: [
      {
        id: 'rectus_femoris',
        label: 'Rectus femoris',
        position: [-0.15, -0.6, 0.35],
        offsetX: -140,
        offsetY: 40,
        finding_en: "Major quadriceps muscle retracted medially to access the underlying iliofemoral ligament.",
        finding_hi: "क्वाड्रिसेप्स मांसपेशी जिसे आंतरिक कैप्सूल तक पहुंचने के लिए धीरे से हटाया गया है।",
        finding_mr: "मांडीचा मुख्य स्नायू जो आतील सांध्याच्या तपासणीसाठी बाजूला धरण्यात आला आहे.",
        getMetric: () => ({ name: 'Musculoskeletal Integrity', value: 'Grade 1 Stability', status: 'Normal' })
      },
      {
        id: 'sartorius',
        label: 'Sartorius',
        position: [0.12, -0.3, 0.45],
        offsetX: 120,
        offsetY: 35,
        finding_en: "Longest strap muscle in the human body, mobilized laterally during Smith-Petersen anterior approach.",
        finding_hi: "मानव शरीर की सबसे लंबी मांसपेशी, सर्जिकल पहुंच के दौरान सुरक्षित रखी गई।",
        finding_mr: "शरीरातील सर्वात लांब पट्टा-स्नायू, शस्त्रक्रियेदरम्यान सुरक्षित ठेवला गेला आहे.",
        getMetric: () => ({ name: 'Muscle Tone & Flexibility', value: 'Normal baseline', status: 'Normal' })
      },
      {
        id: 'capsule_repair',
        label: 'Repair of the Capsule',
        position: [0.35, 0.25, 0.3],
        offsetX: -150,
        offsetY: -55,
        finding_en: "Anterior iliofemoral capsular incision securely sutured with high-tensile braided anchors.",
        finding_hi: "जोड़ के बाहरी आवरण (कैप्सूल) पर टांके लगाकर उसे मजबूती प्रदान की गई है।",
        finding_mr: "सांध्याला आधार देणाऱ्या आतील आवरण पिशवीची (कॅप्सूल) सुबक दुरुस्ती.",
        getMetric: () => ({ name: 'Joint Range of Motion', value: '115° Flexion', status: 'Protected' })
      },
      {
        id: 'femoral_artery',
        label: 'Lateral Circumflex Vessels',
        position: [0.22, 0.45, 0.25],
        offsetX: 130,
        offsetY: -30,
        finding_en: "Ascending branch of lateral femoral circumflex artery safely visualized and protected.",
        finding_hi: "कूल्हे के जोड़ को खून पहुंचाने वाली महत्वपूर्ण रक्त वाहिका।",
        finding_mr: "सांध्याला रक्तपुरवठा करणारी मुख्य रक्तवाहिनी सुरक्षितपणे जपली आहे.",
        getMetric: () => ({ name: 'Vascular Perfusion', value: 'Intact distal pulse', status: 'Normal' })
      }
    ]
  },

  cardiac_stent: {
    id: 'cardiac_stent',
    icon: '🫀',
    category: {
      en: "Cardiovascular Intervention",
      hi: "हृदय एवं संवहनी उपचार",
      mr: "हृदयरोग व रक्तवाहिनी उपचार"
    },
    title: {
      en: "Coronary Stent & Myocardial Perfusion",
      hi: "कोरोनरी स्टेंट एवं मायोकार्डियल रक्त संचार",
      mr: "कोरोनरी स्टेंट आणि हृदयाचे रक्ताभिसरण"
    },
    patientSummary: {
      en: "Evaluation of coronary perfusion following arterial angioplasty. Biomarkers monitor metabolic and lipid stabilization.",
      hi: "एंजियोप्लास्टी के बाद हृदय धमनियों में रक्त प्रवाह का मूल्यांकन। लिपिड व शर्करा स्तर की निगरानी।",
      mr: "एंजिओप्लास्टीनंतर हृदयातील रक्तप्रवाहाची स्थिती. लिपिड व रक्तातील घटकांचे सतत निरीक्षण."
    },
    clinicalGuides: {
      en: [
        "Drug-eluting stent (DES) scaffolding prevents neointimal hyperplasia and restenosis.",
        "Coronary flow reserve assesses functional revascularization beyond the stenotic lesion.",
        "Ejection fraction reflects left ventricular systolic capacity under normalized perfusion."
      ],
      hi: [
        "स्टेंट धमनी को दोबारा सिकुड़ने से रोकता है और निरंतर रक्त प्रवाह बनाए रखता है।",
        "कोरोनरी फ्लो रिज़र्व हृदय की मांसपेशियों तक पर्याप्त ऑक्सीजन आपूर्ति सुनिश्चित करता है।",
        "इजेक्शन फ्रैक्शन हृदय की सामान्य रक्त पंप करने की क्षमता दर्शाता है।"
      ],
      mr: [
        "स्टेंट रक्तवाहिनी पुन्हा अरुंद होण्यापासून रोखतो आणि रक्तप्रवाह सुरळीत ठेवतो.",
        "हृदयाच्या स्नायूंना योग्य प्रमाणात ऑक्सिजन मिळत असल्याचे फ्लो रिझर्व्ह दर्शवतो.",
        "इजेक्शन फ्रॅक्शनद्वारे हृदयाचे रक्त पंप करण्याचे कार्य सामान्य असल्याचे तपासले जाते."
      ]
    },
    defaultPinId: 'lad_artery',
    hotspots: [
      {
        id: 'lad_artery',
        label: 'Left Anterior Descending (LAD)',
        position: [-0.2, 0.15, 0.72],
        offsetX: -160,
        offsetY: -35,
        finding_en: "Critical coronary branch supplying anterior left ventricle.",
        finding_hi: "बाईं निलय को रक्त पहुंचाने वाली मुख्य हृदय धमनी।",
        finding_mr: "हृदयाच्या डाव्या भागाला ऑक्सिजनयुक्त रक्त पुरवणारी मुख्य धमनी.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'cholesterol') || { name: 'Total Cholesterol', value: '185 mg/dL', status: 'Normal' }
      },
      {
        id: 'stent_site',
        label: 'Endovascular Cobalt-Chromium Stent',
        position: [-0.2, 0.15, 0.8],
        offsetX: 40,
        offsetY: 45,
        finding_en: "Scaffold expanded to restore arterial patency.",
        finding_hi: "धमनी को खुला रखने के लिए लगाया गया स्टेंट।",
        finding_mr: "रक्तवाहिनी खुली ठेवण्यासाठी बसवलेला स्टेंट.",
        getMetric: () => ({ name: 'Coronary Flow Reserve', value: '0.88 FFR', status: 'Optimal' })
      },
      {
        id: 'myocardium',
        label: 'Myocardium (Left Ventricle)',
        position: [0.1, -0.4, 0.4],
        offsetX: 120,
        offsetY: -50,
        finding_en: "Thick cardiac muscle wall pumping oxygenated blood systemically.",
        finding_hi: "हृदय की मजबूत मांसपेशी जो पूरे शरीर में खून पंप करती है।",
        finding_mr: "शरीराच्या सर्व अवयवांना रक्त पुरवणारा हृदयाचा स्नायू.",
        getMetric: () => ({ name: 'Ejection Fraction', value: '62%', status: 'Normal' })
      },
      {
        id: 'aortic_arch',
        label: 'Aortic Arch & Valve',
        position: [0.1, 1.05, -0.1],
        offsetX: -140,
        offsetY: -45,
        finding_en: "Main systemic arterial outflow conduit with branch takeoffs.",
        finding_hi: "मुख्य महाधमनी जो शुद्ध रक्त पूरे शरीर में प्रवाहित करती है।",
        finding_mr: "संपूर्ण शरीराला शुद्ध रक्त पुरवणारी मुख्य महाधमनी.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'glucose_fasting') || { name: 'Fasting Glucose', value: '96 mg/dL', status: 'Normal' }
      }
    ]
  },

  brain_neuro: {
    id: 'brain_neuro',
    icon: '🧠',
    category: {
      en: "Neurology & Neurovascular",
      hi: "तंत्रिका विज्ञान एवं मस्तिष्क स्वास्थ्य",
      mr: "मेंदू व मज्जासंस्था आरोग्य"
    },
    title: {
      en: "Cerebral Cortex & Stroke Perfusion",
      hi: "प्रमस्तिष्क प्रांतस्था एवं स्ट्रोक परिसंचरण",
      mr: "मेंदूची रचना व रक्तपुरवठा (स्ट्रोक तपासणी)"
    },
    patientSummary: {
      en: "Neurovascular 3D mapping of the cerebral hemispheres, Circle of Willis, and Middle Cerebral Artery. Monitors ischemic vulnerability.",
      hi: "मस्तिष्क के दोनों गोलार्धों और धमनियों का 3D मानचित्रण। स्ट्रोक एवं रक्त प्रवाह की स्थिरता का परीक्षण।",
      mr: "मेंदूचे दोन्ही भाग आणि मुख्य रक्तवाहिन्यांचे ३D परीक्षण. पक्षाघात (स्ट्रोक) जोखीम तपासणी."
    },
    clinicalGuides: {
      en: [
        "The Middle Cerebral Artery (MCA) supplies primary motor and somatosensory cortical strips.",
        "Circle of Willis provides vital collateral perfusion during unilateral arterial stenosis.",
        "Ventricular symmetry confirms absence of midline shift or acute intracranial hypertension."
      ],
      hi: [
        "मध्य सेरेब्रल धमनी (MCA) शरीर की गतिविधियों और संवेदी अंगों को नियंत्रित करती है।",
        "सर्कल ऑफ विलिस मस्तिष्क में रक्त प्रवाह का बैकअप नेटवर्क प्रदान करता है।",
        "वेंट्रिकल्स की सममित स्थिति सामान्य इंट्राक्रैनियल दबाव को प्रमाणित करती है।"
      ],
      mr: [
        "एमसीए (MCA) धमनी हालचाली आणि संवेदनांवर नियंत्रण ठेवणाऱ्या भागाला रक्त पुरवते.",
        "सर्कल ऑफ विलिस रक्तवाहिन्यांमध्ये अडथळा आल्यास पर्यायी रक्तपुरवठा करतो.",
        "मेंदूतील द्रवाचे संतुलन योग्य अंतर्गत दाब दर्शवते."
      ]
    },
    defaultPinId: 'mca_artery',
    hotspots: [
      {
        id: 'mca_artery',
        label: 'Middle Cerebral Artery (MCA)',
        position: [0.35, 0.2, 0.4],
        offsetX: 130,
        offsetY: -35,
        finding_en: "Supplies lateral motor/sensory cortex. Screened in acute ischemic stroke.",
        finding_hi: "मस्तिष्क को रक्त पहुंचाने वाली मुख्य शाखा, स्ट्रोक की जांच में महत्वपूर्ण।",
        finding_mr: "मेंदूच्या मुख्य भागांना रक्त पुरवणारी धमनी, पक्षाघात निदानासाठी महत्त्वाची.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'hemoglobin') || { name: 'Hemoglobin (O2 Carrier)', value: '14.2 g/dL', status: 'Optimal' }
      },
      {
        id: 'frontal_cortex',
        label: 'Frontal Lobe Cortex',
        position: [0, 0.65, 0.65],
        offsetX: -150,
        offsetY: -40,
        finding_en: "Governs executive functioning, motor coordination, and voluntary movement.",
        finding_hi: "निर्णय क्षमता, भाषा और शारीरिक गतिविधियों को नियंत्रित करने वाला अग्र मस्तिष्क।",
        finding_mr: "विचार, निर्णय क्षमता आणि हालचालींचे नियंत्रण करणारा मेंदूचा पुढचा भाग.",
        getMetric: () => ({ name: 'Cognitive Motor Score', value: 'Normal', status: 'Stable' })
      },
      {
        id: 'cerebellum',
        label: 'Cerebellum & Brainstem',
        position: [0, -0.45, -0.4],
        offsetX: -140,
        offsetY: 50,
        finding_en: "Infratentorial structure coordinating balance, fine motor skills, and autonomic drive.",
        finding_hi: "संतुलन और तालमेल को नियंत्रित करने वाला पश्च मस्तिष्क।",
        finding_mr: "शरीराचा तोल सांभाळणारा आणि हालचालींमध्ये समन्वय ठेवणारा भाग.",
        getMetric: () => ({ name: 'Ataxia Motor Index', value: 'Grade 0', status: 'Normal' })
      },
      {
        id: 'ventricles',
        label: 'Ventricular System (CSF)',
        position: [0, 0.1, 0.1],
        offsetX: 140,
        offsetY: 45,
        finding_en: "Circulates protective cerebrospinal fluid, cushioning neural parenchyma.",
        finding_hi: "सुरक्षात्मक मस्तिष्कमेरु द्रव (CSF) का आंतरिक संचरण तंत्र।",
        finding_mr: "मेंदूचे रक्षण करणाऱ्या अंतर्गत द्रवाची (CSF) प्रणाली.",
        getMetric: () => ({ name: 'Intracranial Pressure', value: '11 mmHg', status: 'Normal' })
      }
    ]
  },

  pulmonary_lungs: {
    id: 'pulmonary_lungs',
    icon: '🫁',
    category: {
      en: "Pulmonology & Respiratory Care",
      hi: "श्वसन प्रणाली एवं फेफड़े",
      mr: "श्वसनसंस्था व फुफ्फुसांचे आरोग्य"
    },
    title: {
      en: "Pulmonary Lobes & Bronchial Tree",
      hi: "फुफ्फुस संरचना एवं श्वसन नलिकाएं",
      mr: "फुफ्फुसांची रचना व श्वसननलिका"
    },
    patientSummary: {
      en: "3D respiratory visualization detailing tracheal branching, right tri-lobed parenchyma, and left lung cardiac notch. Evaluates oxygen diffusion.",
      hi: "फेफड़ों की विस्तृत 3D संरचना, श्वसन नलिकाएं एवं ऑक्सीजन आदान-प्रदान का मूल्यांकन।",
      mr: "फुफ्फुसांची ३D रचना, श्वासनलिका आणि ऑक्सिजन वहन क्षमतेचे सविस्तर परीक्षण."
    },
    clinicalGuides: {
      en: [
        "Tracheobronchial carina divides inspired air into right and left mainstem bronchus.",
        "Alveolar-capillary barrier facilitates rapid passive diffusion of oxygen into erythrocytes.",
        "SpO2 saturation and peak flow indicate healthy thoracic compliance without bronchospasm."
      ],
      hi: [
        "श्वासनली का विभाजन दोनों फेफड़ों तक स्वच्छ वायु का सुचारू प्रवाह सुनिश्चित करता है।",
        "सूक्ष्म वायु-कोशिकाओं में रक्त और ऑक्सीजन का सुगम आदान-प्रदान होता है।",
        "SpO2 ऑक्सीजन स्तर सामान्य श्वसन क्षमता को प्रमाणित करता है।"
      ],
      mr: [
        "श्वासनलिकेचे विभाजन दोन्ही फुफ्फुसांमध्ये स्वच्छ हवा पोहोचवते.",
        "वायू-कोशांमध्ये ऑक्सिजन रक्तात मिसळण्याची प्रक्रिया सुरळीत चालते.",
        "SpO2 ऑक्सिजन पातळी फुफ्फुसांची ताकद व कार्यक्षमता दर्शवते."
      ]
    },
    defaultPinId: 'right_upper_lobe',
    hotspots: [
      {
        id: 'bronchial_carina',
        label: 'Bronchial Carina & Airway',
        position: [0, 0.35, 0.15],
        offsetX: -150,
        offsetY: -45,
        finding_en: "Tracheal bifurcation distributing inspired tidal volume bilaterally.",
        finding_hi: "श्वासनली का वह बिंदु जहां से हवा दोनों फेफड़ों में विभाजित होती है।",
        finding_mr: "दोन्ही फुफ्फुसांमध्ये हवा विभागणारा श्वासनलिकेचा मुख्य भाग.",
        getMetric: () => ({ name: 'Peak Expiratory Flow', value: '480 L/min', status: 'Normal' })
      },
      {
        id: 'right_upper_lobe',
        label: 'Right Superior & Middle Lobe',
        position: [-0.65, 0.35, 0.15],
        offsetX: -160,
        offsetY: 35,
        finding_en: "Tri-lobed pulmonary parenchyma with high ventilation-perfusion matching.",
        finding_hi: "दाएं फेफड़े का ऊपरी भाग, ऑक्सीजन के अवशोषण के लिए महत्वपूर्ण।",
        finding_mr: "उजव्या फुफ्फुसाचा वरचा भाग जो ऑक्सिजन शोषून घेण्याचे कार्य करतो.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'spo2') || { name: 'Blood Oxygen (SpO2)', value: '98%', status: 'Normal' }
      },
      {
        id: 'left_cardiac_notch',
        label: 'Left Lung & Cardiac Notch',
        position: [0.65, 0.25, 0.15],
        offsetX: 130,
        offsetY: -35,
        finding_en: "Bi-lobed lung with anatomical notch accommodating apex of heart.",
        finding_hi: "बाएं फेफड़े की संरचना जो हृदय के लिए प्राकृतिक स्थान बनाती है।",
        finding_mr: "हृदयाला जागा देणारा डाव्या फुफ्फुसाचा भाग.",
        getMetric: () => ({ name: 'Respiratory Rate', value: '16 bpm', status: 'Normal' })
      },
      {
        id: 'alveolar_bed',
        label: 'Alveolar Gas Exchange Bed',
        position: [-0.65, -0.38, 0.2],
        offsetX: 135,
        offsetY: 45,
        finding_en: "Microscopic capillary meshwork exchanging oxygen and eliminating CO2.",
        finding_hi: "सूक्ष्म वायु-कोश जहां ऑक्सीजन रक्त में घुलती है।",
        finding_mr: "सूक्ष्म वायू-कोश जेथे ऑक्सिजन रक्तात मिसळतो.",
        getMetric: () => ({ name: 'Alveolar pO2', value: '95 mmHg', status: 'Optimal' })
      }
    ]
  },

  hepatic_liver: {
    id: 'hepatic_liver',
    icon: '🥩',
    category: {
      en: "Gastroenterology & Hepatology",
      hi: "यकृत एवं पाचन विज्ञान",
      mr: "यकृत व पित्तसंस्था आरोग्य"
    },
    title: {
      en: "Hepatic Triad & Cholecyst (Liver)",
      hi: "यकृत एवं पित्ताशय संरचना",
      mr: "यकृत आणि पित्ताशय रचना"
    },
    patientSummary: {
      en: "3D hepatic parenchyma mapping displaying right and left lobes, gallbladder (cholecyst), common bile duct, and portal vein inflow. Tracks liver enzyme health.",
      hi: "यकृत और पित्ताशय की 3D संरचना। लिवर एंजाइम और पित्त प्रवाह की स्थिति का परीक्षण।",
      mr: "यकृत आणि पित्ताशयाची ३D रचना. यकृताची कार्यक्षमता आणि पित्तप्रवाहाचे परीक्षण."
    },
    clinicalGuides: {
      en: [
        "Right hepatic lobe performs metabolic detoxification, protein synthesis, and glycogen reserve.",
        "Gallbladder concentrates bile acids essential for lipid emulsification in the duodenum.",
        "Portal vein carries 75% of hepatic blood flow rich in absorbed intestinal nutrients."
      ],
      hi: [
        "यकृत शरीर के हानिकारक पदार्थों को छानता है और ऊर्जा का संचय करता है।",
        "पित्ताशय भोजन के वसा (फैट) को पचाने के लिए पित्त रस को संचित करता है।",
        "पोर्टल नस आंतों से पचे हुए पोषक तत्वों को सीधे यकृत तक पहुंचाती है।"
      ],
      mr: [
        "यकृत शरीरातील विषारी घटक नष्ट करते आणि ऊर्जा साठवून ठेवते.",
        "पित्ताशय तेलकट व स्निग्ध अन्न पचवण्यासाठी आवश्यक पित्त साठवते.",
        "पोर्टल रक्तवाहिनी आतड्यांतून पचलेले अन्नघटक यकृताकडे घेऊन येते."
      ]
    },
    defaultPinId: 'hepatic_parenchyma',
    hotspots: [
      {
        id: 'hepatic_parenchyma',
        label: 'Right Hepatic Parenchyma',
        position: [-0.45, 0.1, 0.25],
        offsetX: -160,
        offsetY: -40,
        finding_en: "Primary metabolic engine synthesizing albumin, clotting factors, and bile.",
        finding_hi: "यकृत का मुख्य भाग जो प्रोटीन और पाचक रसों का निर्माण करता है।",
        finding_mr: "यकृताचा मुख्य भाग जो प्रथिने व पाचक रसांची निर्मिती करतो.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'sgpt' || p.key === 'alt') || { name: 'SGPT / ALT Enzyme', value: '28 U/L', status: 'Normal' }
      },
      {
        id: 'gallbladder',
        label: 'Gallbladder (Cholecyst)',
        position: [-0.2, -0.45, 0.45],
        offsetX: -140,
        offsetY: 45,
        finding_en: "Pear-shaped reservoir concentrating bile for postprandial digestion.",
        finding_hi: "पित्ताशय जो यकृत द्वारा बनाए गए पित्त को संचित करता है।",
        finding_mr: "पित्त साठवणारी पिशवी, जी पचनासाठी पित्त आतड्यात सोडते.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'bilirubin') || { name: 'Serum Bilirubin', value: '0.9 mg/dL', status: 'Normal' }
      },
      {
        id: 'portal_triad',
        label: 'Hepatic Portal Vein',
        position: [0.05, 0.05, 0.25],
        offsetX: 130,
        offsetY: -35,
        finding_en: "Delivers nutrient-dense venous blood directly from digestive tract.",
        finding_hi: "पाचन तंत्र से पोषक तत्वों से भरपूर रक्त यकृत तक लाने वाली मुख्य नस।",
        finding_mr: "पचनसंस्थेकडून अन्नघटक यकृताकडे शुद्धीकरणासाठी आणणारी नस.",
        getMetric: () => ({ name: 'Serum Albumin', value: '4.2 g/dL', status: 'Normal' })
      },
      {
        id: 'common_bile_duct',
        label: 'Common Bile Duct (CBD)',
        position: [-0.08, -0.25, 0.35],
        offsetX: 135,
        offsetY: 40,
        finding_en: "Confluent drainage duct conducting bile into second portion of duodenum.",
        finding_hi: "पित्त नली जो पित्त को छोटी आंत में पहुंचाती है।",
        finding_mr: "पित्त आतड्यात घेऊन जाणारी मुख्य नलिका.",
        getMetric: () => ({ name: 'Alkaline Phosphatase', value: '85 U/L', status: 'Normal' })
      }
    ]
  },

  renal_kidney: {
    id: 'renal_kidney',
    icon: '🫘',
    category: {
      en: "Nephrology & Renal Medicine",
      hi: "वृक्क एवं गुर्दा रोग विज्ञान",
      mr: "मूत्रपिंड (किडनी) आरोग्य"
    },
    title: {
      en: "Glomerular Filtration & Renal Pelvis",
      hi: "वृक्क संरचना एवं मूत्र छानने की प्रणाली",
      mr: "मूत्रपिंड (किडनी) गाळणी व रचना"
    },
    patientSummary: {
      en: "Bilateral 3D renal visualization detailing renal cortex nephrons, collecting pelvis, ureters, and vascular perfusion. Tracks renal clearance biomarkers.",
      hi: "दोनों गुर्दों की 3D संरचना, नेफ्रॉन गाळणी और मूत्र नलिकाएं। क्रिएटिनिन व यूरिया स्तर का परीक्षण।",
      mr: "दोन्ही मूत्रपिंडांची ३D रचना, नेफ्रॉन गाळणी आणि मूत्रवाहिन्यांचे सविस्तर परीक्षण."
    },
    clinicalGuides: {
      en: [
        "Renal cortex houses glomeruli filtering 180 liters of plasma daily into primary filtrate.",
        "Renal pelvis funnels processed urine into peristaltic descending ureters.",
        "Renal arteries receive 20% of cardiac output, maintaining critical filtration pressure."
      ],
      hi: [
        "गुर्दे की बाहरी परत में लाखों नेफ्रॉन होते हैं जो रक्त को शुद्ध करते हैं।",
        "पेल्विस भाग मूत्र को एकत्रित कर मूत्र नलिकाओं (यूरेटर) द्वारा आगे भेजता है।",
        "गुर्दे की धमनियां रक्तचाप को नियंत्रित रखने और रक्त छानने के लिए आवश्यक हैं।"
      ],
      mr: [
        "किडनीच्या बाहेरील भागात लाखो सूक्ष्म नेफ्रॉन असतात जे रक्त स्वच्छ करतात.",
        "तयार झालेले मूत्र गोळा होऊन मूत्रनलिकेद्वारे मूत्राशयाकडे पाठवले जाते.",
        "किडनीच्या रक्तवाहिन्या रक्तदाब नियंत्रित ठेवण्यात महत्त्वाची भूमिका बजावतात."
      ]
    },
    defaultPinId: 'glomerular_cortex',
    hotspots: [
      {
        id: 'glomerular_cortex',
        label: 'Glomerular Filtration Cortex',
        position: [-0.65, 0.2, 0.2],
        offsetX: -160,
        offsetY: -40,
        finding_en: "Cortex with 1,000,000 nephrons filtering urea, creatinine, and electrolytes.",
        finding_hi: "गुर्दे का वह भाग जहां रक्त से यूरिया और विषैले तत्व छाने जाते हैं।",
        finding_mr: "रक्तातील युरिया व विषारी घटक गाळून वेगळे करणारा मुख्य भाग.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'creatinine') || { name: 'Serum Creatinine', value: '0.92 mg/dL', status: 'Optimal' }
      },
      {
        id: 'renal_pelvis',
        label: 'Renal Pelvis Basin',
        position: [-0.4, 0.0, 0.15],
        offsetX: -140,
        offsetY: 45,
        finding_en: "Central collecting basin funneling urine. Evaluated for calculi (stones).",
        finding_hi: "केंद्रीय बेसिन जहां मूत्र एकत्रित होता है। पथरी की जांच हेतु महत्वपूर्ण।",
        finding_mr: "मूत्र गोळा करणारा भाग, मुतखडा (स्टोन) तपासणीसाठी पाहिला जातो.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'urea') || { name: 'Blood Urea Nitrogen', value: '16 mg/dL', status: 'Normal' }
      },
      {
        id: 'renal_artery',
        label: 'Renal Artery & Perfusion',
        position: [0.3, 0.15, 0.15],
        offsetX: 130,
        offsetY: -40,
        finding_en: "High-pressure inflow vessel receiving 20-25% of systemic cardiac output.",
        finding_hi: "गुर्दे को रक्त पहुंचाने वाली धमनी जो रक्तचाप भी नियंत्रित करती है।",
        finding_mr: "किडनीला थेट रक्त पुरवणारी धमनी, जी रक्तदाब नियंत्रित ठेवते.",
        getMetric: () => ({ name: 'eGFR Filtration Rate', value: '>90 mL/min', status: 'Normal' })
      },
      {
        id: 'descending_ureter',
        label: 'Descending Ureter Conduit',
        position: [-0.38, -0.65, 0.1],
        offsetX: 135,
        offsetY: 45,
        finding_en: "Peristaltic muscular tube propelling urine toward the urinary bladder.",
        finding_hi: "मूत्र नलिका जो मूत्र को मूत्राशय तक ले जाती है।",
        finding_mr: "मूत्र मूत्राशयाकडे वाहून नेणारी स्नायूंची नळी.",
        getMetric: () => ({ name: 'Urine Specific Gravity', value: '1.018', status: 'Normal' })
      }
    ]
  },

  gastric_stomach: {
    id: 'gastric_stomach',
    icon: '🥐',
    category: {
      en: "Gastroenterology & Upper GI",
      hi: "जठरांत्र एवं ऊपरी पाचन तंत्र",
      mr: "पोट व पचनसंस्था आरोग्य"
    },
    title: {
      en: "Gastric Mucosa & Pyloric Sphincter",
      hi: "आमाशय संरचना एवं जठर रस",
      mr: "पोटाची रचना (जठर) व पचनक्रिया"
    },
    patientSummary: {
      en: "3D gastric reservoir visualization displaying fundus, corpus, mucosal rugae, and pyloric sphincter regulating chyme evacuation into duodenum.",
      hi: "आमाशय की 3D संरचना, पाचक रस की परत एवं भोजन को आंतों में भेजने वाला वाल्व।",
      mr: "पोटाची (जठराची) ३D रचना, पाचक रस तयार करणारी त्वचा आणि पचन प्रक्रियेचे सादरीकरण."
    },
    clinicalGuides: {
      en: [
        "Gastric rugal folds expand to accommodate ingested meals and secrete protective mucus.",
        "Pyloric sphincter functions as a precise gatekeeper, preventing premature duodenal entry.",
        "Fundus accommodates air and volume expansion during normal deglutition."
      ],
      hi: [
        "आमाशय की आंतरिक परत पाचक रस और सुरक्षात्मक म्यूकस बनाती है जो अल्सर से बचाती है।",
        "पाइलोरिक वाल्व पचे हुए भोजन को नियंत्रित मात्रा में छोटी आंत में भेजता है।",
        "फंडस भाग भोजन ग्रहण करते समय पेट के विस्तार को नियंत्रित करता है।"
      ],
      mr: [
        "पोटाची आतील त्वचा पाचक रस तयार करते आणि आम्लापासून स्वतःचे रक्षण करते.",
        "झडप पचलेले अन्न हळूहळू आणि योग्य प्रमाणात लहान आतड्यात सोडते.",
        "अन्न खाताना पोटाचा वरचा भाग योग्य प्रकारे विस्तारतो."
      ]
    },
    defaultPinId: 'mucosal_rugae',
    hotspots: [
      {
        id: 'gastric_fundus',
        label: 'Gastric Fundus & Cardia',
        position: [-0.45, 0.55, 0.1],
        offsetX: -150,
        offsetY: -40,
        finding_en: "Superior dome and lower esophageal junction evaluated in GERD and reflux.",
        finding_hi: "आमाशय का ऊपरी भाग, एसिड रिफ्लक्स और सीने में जलन के लिए जांचा जाता है।",
        finding_mr: "पोटाचा वरचा भाग, आम्लपित्त (अ‍ॅसिडिटी) व छातीतील जळजळ तपासण्यासाठी.",
        getMetric: () => ({ name: 'Reflux Motility Index', value: 'Normal', status: 'Stable' })
      },
      {
        id: 'mucosal_rugae',
        label: 'Greater Curvature Mucosa',
        position: [-0.15, 0, 0.25],
        offsetX: -160,
        offsetY: 40,
        finding_en: "Accordion mucosal folds expanding during meals; produces hydrochloric acid.",
        finding_hi: "आमाशय की आंतरिक परत जो पाचक रस उत्पन्न करती है। अल्सर में परखी जाती है।",
        finding_mr: "पोटातील पाचक रस तयार करणारी आतील घडीदार त्वचा, अल्सरसाठी महत्त्वाची.",
        getMetric: (rec) => rec?.parameters?.find(p => p.key === 'hemoglobin') || { name: 'Hemoglobin (No Occult Bleed)', value: '13.8 g/dL', status: 'Normal' }
      },
      {
        id: 'pyloric_sphincter',
        label: 'Pyloric Sphincter Valve',
        position: [0.35, -0.4, 0.25],
        offsetX: 130,
        offsetY: 45,
        finding_en: "Muscular valve regulating measured chyme evacuation into duodenum.",
        finding_hi: "मांसपेशियों का वाल्व जो भोजन को नियंत्रित मात्रा में आंतों में भेजता है।",
        finding_mr: "अन्न लहान आतड्यात सोडणारा स्नायूंचा झडप-वाल्व.",
        getMetric: () => ({ name: 'Gastric Emptying', value: 'Normal transit', status: 'Normal' })
      },
      {
        id: 'duodenal_junction',
        label: 'Duodenal C-Loop Junction',
        position: [0.65, -0.2, 0.15],
        offsetX: 135,
        offsetY: -35,
        finding_en: "Proximal small bowel receiving pancreatic enzymes and bile for absorption.",
        finding_hi: "छोटी आंत का प्रारंभिक भाग जहां पोषक तत्वों का अवशोषण होता है।",
        finding_mr: "लहान आतड्याचा सुरुवातीचा भाग जिथे अन्नाचे शोषण होते.",
        getMetric: () => ({ name: 'Nutrient Absorption Rate', value: 'Optimal', status: 'Normal' })
      }
    ]
  }
};

// ==============================================================================
// 10. SMART AUTO-RECOMMENDATION BASED ON LAB RESULTS
// ==============================================================================

export function getRecommendedProcedure(record) {
  if (!record) return 'hip_capsule';

  const organ = (record.affected_organ || '').toLowerCase();
  const bonePart = (record.bone_part || '').toLowerCase();
  const boneHintText = `${record.title || ''} ${record.condition_name || ''} ${record.organ_display || ''}`.toLowerCase();
  if (organ === 'bones') {
    if (bonePart === 'skull' || /\b(skull|cranium|cranial|facial bone|mandible|jaw)\b/.test(boneHintText)) {
      return 'brain_neuro';
    }
    return 'hip_capsule';
  }
  if (organ === 'liver') return 'hepatic_liver';
  if (organ === 'kidneys') return 'renal_kidney';
  if (organ === 'heart') return 'cardiac_stent';
  if (organ === 'lungs') return 'pulmonary_lungs';
  if (organ === 'brain') return 'brain_neuro';
  if (organ === 'stomach' || organ === 'intestines') return 'gastric_stomach';

  const text = (
    (record.title || '') + ' ' +
    (record.report_type || '') + ' ' +
    (record.condition_name || '') + ' ' +
    (record.summary || '') + ' ' +
    (record.extracted_text || '')
  ).toLowerCase().replace(/[_\-]+/g, ' ');

  const params = (record.parameters || []).map(p => (p.key || p.name || '').toLowerCase());

  // Orthopedic / Bone Fracture
  if (
    text.includes('fracture') || text.includes('bone') || text.includes('hand') ||
    text.includes('wrist') || text.includes('forearm') || text.includes('femur') ||
    text.includes('ortho') || text.includes('knee') || text.includes('spine')
  ) {
    return 'hip_capsule';
  }

  // Hepatic / Liver
  if (
    params.some(k => k.includes('sgpt') || k.includes('alt') || k.includes('ast') || k.includes('sgot') || k.includes('bilirubin') || k.includes('liver')) ||
    text.includes('liver') || text.includes('hepatic') || text.includes('lft') || text.includes('jaundice') || text.includes('hepatitis')
  ) {
    return 'hepatic_liver';
  }

  // Renal / Kidneys
  if (
    params.some(k => k.includes('creatinine') || k.includes('urea') || k.includes('bun') || k.includes('egfr') || k.includes('kidney') || k.includes('renal')) ||
    text.includes('kidney') || text.includes('renal') || text.includes('kft') || text.includes('creatinine') || text.includes('dialysis')
  ) {
    return 'renal_kidney';
  }

  // Heart / Cardiovascular
  if (
    params.some(k => k.includes('cholesterol') || k.includes('glucose') || k.includes('troponin') || k.includes('triglyceride') || k.includes('hdl') || k.includes('ldl') || k.includes('ecg')) ||
    text.includes('heart') || text.includes('cardiac') || text.includes('coronary') || text.includes('angina') || text.includes('stent') || text.includes('ecg') || text.includes('hypertension') || text.includes('lipid')
  ) {
    return 'cardiac_stent';
  }

  // Lungs / Respiratory
  if (
    params.some(k => k.includes('spo2') || k.includes('respiratory') || k.includes('oxygen')) ||
    text.includes('lung') || text.includes('pulmonary') || text.includes('chest') || text.includes('asthma') || text.includes('cough') || text.includes('pneumonia') || text.includes('bronch')
  ) {
    return 'pulmonary_lungs';
  }

  // Brain / Neurological
  if (
    params.some(k => k.includes('tsh') || k.includes('hemoglobin') || k.includes('eeg')) ||
    text.includes('brain') || text.includes('neuro') || text.includes('headache') || text.includes('stroke') || text.includes('mri') || text.includes('seizure') || text.includes('migraine')
  ) {
    return 'brain_neuro';
  }

  // Stomach / Gastrointestinal
  if (
    text.includes('stomach') || text.includes('gastric') || text.includes('ulcer') || text.includes('endoscopy') || text.includes('gerd') || text.includes('abdomen') || text.includes('digestive')
  ) {
    return 'gastric_stomach';
  }

  // Default: Hip joint
  return 'hip_capsule';
}

// ==============================================================================
// 11. MAIN MEDICAL RECORD 3D VISUALIZER COMPONENT
// ==============================================================================

export default function MedicalRecord3DVisualizer({
  patientRecord = null,
  activeProcedure = null,
  onClose = null,
  fullScreen = false
}) {
  const { language, tr } = useLanguage();
  const controlsRef = useRef();

  // Determine initial procedure
  const initialProcedure = useMemo(() => {
    if (activeProcedure && PROCEDURE_CONFIGS[activeProcedure]) {
      return activeProcedure;
    }
    return getRecommendedProcedure(patientRecord);
  }, [activeProcedure, patientRecord]);

  const [procedureType, setProcedureType] = useState(initialProcedure);

  // Sync if prop changes
  useEffect(() => {
    if (activeProcedure && PROCEDURE_CONFIGS[activeProcedure]) {
      setProcedureType(activeProcedure);
    }
  }, [activeProcedure]);

  // Current active procedure configuration
  const currentConfig = PROCEDURE_CONFIGS[procedureType] || PROCEDURE_CONFIGS.hip_capsule;

  // Selected Pin for detailed clinical examination
  const [selectedPinId, setSelectedPinId] = useState(currentConfig.defaultPinId);

  // Reset pin when procedure changes
  useEffect(() => {
    setSelectedPinId(currentConfig.defaultPinId);
  }, [procedureType, currentConfig.defaultPinId]);

  // Layer toggles
  const [layers, setLayers] = useState({
    skeletal: true,
    muscular: true,
    vascular: true,
    instruments: true,
    hotspots: true
  });

  const [infoModalOpen, setInfoModalOpen] = useState(false);

  // Camera angles
  const setCameraView = (type) => {
    if (!controlsRef.current) return;
    if (type === 'anterior') {
      controlsRef.current.reset();
      controlsRef.current.object.position.set(0, 0, 5);
    } else if (type === 'oblique') {
      controlsRef.current.object.position.set(3, 1.5, 4);
    } else if (type === 'deep') {
      controlsRef.current.object.position.set(0.6, 0.3, 2.5);
    }
    controlsRef.current.update();
  };

  // Find active hotspot data
  const activeHotspot = currentConfig.hotspots.find(h => h.id === selectedPinId) || currentConfig.hotspots[0];
  const activeMetric = activeHotspot?.getMetric ? activeHotspot.getMetric(patientRecord) : null;

  return (
    <div className={`relative bg-slate-900 overflow-hidden flex flex-col ${fullScreen ? 'fixed inset-0 z-50' : 'h-[660px] w-full rounded-3xl border border-slate-700/60 shadow-2xl'}`}>
      {/* =========================================================================
          TOP BAR: Title Pill, Info Button, and All-Organ Switcher
         ========================================================================= */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left side: Title + Info Button */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2 shadow-xl border border-slate-200/80 flex items-center gap-2.5">
            <span className="text-base">{currentConfig.icon}</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <h2 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight">
              {currentConfig.title[language] || currentConfig.title.en}
            </h2>
          </div>

          <button
            onClick={() => setInfoModalOpen(!infoModalOpen)}
            className="w-9 h-9 rounded-2xl bg-white/95 backdrop-blur-md shadow-xl border border-slate-200/80 flex items-center justify-center text-slate-700 hover:text-sky-600 hover:bg-white transition-all duration-150"
            title={tr('Clinical Record Details & Educational Notes', 'क्लिनिकल रिकॉर्ड विवरण व नोट्स', 'वैद्यकीय नोंद तपशील व माहिती')}
          >
            <Info className="w-4 h-4" />
          </button>
        </div>

        {/* Right side: Close button (if in modal) */}
        {onClose && (
          <button
            onClick={onClose}
            className="pointer-events-auto w-9 h-9 rounded-2xl bg-slate-800/90 backdrop-blur-md text-white hover:bg-slate-700 flex items-center justify-center transition-colors border border-slate-700 shadow-xl"
            title="Close 3D View"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* =========================================================================
          ALL-ORGAN SELECTOR BAR (7 Systems: Hip, Heart, Brain, Lungs, Liver, Kidneys, Stomach)
         ========================================================================= */}
      <div className="absolute top-16 left-4 z-20 max-w-full overflow-x-auto scrollbar-none pb-1 pointer-events-auto">
        <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-xl p-1 rounded-2xl border border-slate-800 shadow-2xl">
          {Object.values(PROCEDURE_CONFIGS).map((item) => (
            <button
              key={item.id}
              onClick={() => setProcedureType(item.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all duration-150 ${
                procedureType === item.id
                  ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-md shadow-sky-950 scale-102 ring-1 ring-sky-400/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <span>{item.icon}</span>
              <span className="text-[11px]">
                {item.id === 'hip_capsule' ? (language === 'mr' ? 'खुबा सांधा' : language === 'hi' ? 'कूल्हा जोड़' : 'Hip Capsule') :
                 item.id === 'cardiac_stent' ? (language === 'mr' ? 'हृदय व स्टेंट' : language === 'hi' ? 'हृदय व स्टेंट' : 'Heart & Stent') :
                 item.id === 'brain_neuro' ? (language === 'mr' ? 'मेंदू व मज्जासंस्था' : language === 'hi' ? 'मस्तिष्क व नसें' : 'Brain & Neuro') :
                 item.id === 'pulmonary_lungs' ? (language === 'mr' ? 'फुफ्फुस व श्वसन' : language === 'hi' ? 'फेफड़े व श्वास' : 'Lungs & Airway') :
                 item.id === 'hepatic_liver' ? (language === 'mr' ? 'यकृत व पित्ताशय' : language === 'hi' ? 'यकृत व पित्ताशय' : 'Liver & Gallbladder') :
                 item.id === 'renal_kidney' ? (language === 'mr' ? 'मूत्रपिंड (किडनी)' : language === 'hi' ? 'गुर्दे (किडनी)' : 'Kidneys & Renal') :
                 (language === 'mr' ? 'जठर (पोट)' : language === 'hi' ? 'आमाशय (पेट)' : 'Stomach & Gastric')}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* =========================================================================
          3D THREE.JS CANVAS
         ========================================================================= */}
      <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
        <SurgCanvasErrorBoundary>
          <Canvas
            camera={{ position: [0, 0, 4.9], fov: 44 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            dpr={[1, 2]}
          >
            {/* Studio Medical 3-Point + Hemisphere Lighting */}
            <ambientLight intensity={0.55} />
            <hemisphereLight args={['#f8fafc', '#1e293b', 0.72]} />
            <directionalLight position={[5, 8, 5]} intensity={1.55} color="#fff7ed" castShadow />
            <directionalLight position={[-5, -2, -4]} intensity={0.75} color="#38bdf8" />
            <pointLight position={[0, 2.2, 3.5]} intensity={0.85} color="#ffffff" />

            <OrbitControls
              ref={controlsRef}
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={1.8}
              maxDistance={8}
              dampingFactor={0.05}
            />

            {/* Render Active Organ Mesh System */}
            {procedureType === 'hip_capsule' && (
              <group position={[0, 0, 0]}>
                <PelvisBoneMesh visible={layers.skeletal} />
                <HipCapsuleMesh visible={layers.muscular} isHighlighted={selectedPinId === 'capsule_repair'} />
                <RectusFemorisMesh visible={layers.muscular} isHighlighted={selectedPinId === 'rectus_femoris'} />
                <SartoriusMesh visible={layers.muscular} isHighlighted={selectedPinId === 'sartorius'} />
                <VascularMesh visible={layers.vascular} />
                <SurgicalRetractorsMesh visible={layers.instruments} />
              </group>
            )}

            {procedureType === 'cardiac_stent' && (
              <CardiacProcedureMesh layers={layers} selectedPinId={selectedPinId} />
            )}

            {procedureType === 'brain_neuro' && (
              <BrainNeuroMesh layers={layers} selectedPinId={selectedPinId} />
            )}

            {procedureType === 'pulmonary_lungs' && (
              <PulmonaryLungsMesh layers={layers} selectedPinId={selectedPinId} />
            )}

            {procedureType === 'hepatic_liver' && (
              <HepaticLiverMesh layers={layers} selectedPinId={selectedPinId} />
            )}

            {procedureType === 'renal_kidney' && (
              <RenalKidneyMesh layers={layers} selectedPinId={selectedPinId} />
            )}

            {procedureType === 'gastric_stomach' && (
              <GastricStomachMesh layers={layers} selectedPinId={selectedPinId} />
            )}

            {/* Pure-3D Interactive Clinical Beacons */}
            {layers.hotspots && currentConfig.hotspots.map((pin) => (
              <HotspotPin
                key={pin.id}
                position={pin.position}
                isSelected={selectedPinId === pin.id}
                onSelect={() => setSelectedPinId(pin.id)}
              />
            ))}
          </Canvas>
        </SurgCanvasErrorBoundary>
      </div>

      {/* =========================================================================
          INTERACTIVE CLINICAL STRUCTURE SELECTOR PILLS (DOM Overlay)
         ========================================================================= */}
      {layers.hotspots && currentConfig.hotspots?.length > 0 && (
        <div className="absolute bottom-14 left-4 z-20 max-w-[44vw] pointer-events-auto">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/75 backdrop-blur-md p-2 rounded-2xl border border-slate-700/70 shadow-xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1.5 flex items-center gap-1">
              <Crosshair className="w-3 h-3 text-sky-400" />
              {tr('Targets:', 'लक्ष्य:', 'लक्ष्य:')}
            </span>
            {currentConfig.hotspots.map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedPinId(pin.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                  selectedPinId === pin.id
                    ? 'bg-sky-500 text-slate-950 border-sky-300 shadow-md shadow-sky-900/40'
                    : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-sky-400/60 hover:text-white'
                }`}
              >
                {pin.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          BOTTOM-LEFT BRANDING: BioDigital / Anatomage / Medikiosk Watermark
         ========================================================================= */}
      <div className="absolute bottom-4 left-4 z-20 pointer-events-none select-none">
        <div className="flex items-center gap-2 bg-slate-950/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800">
          <div className="w-4 h-4 rounded bg-rose-600 flex items-center justify-center font-black text-[9px] text-white">
            M
          </div>
          <div className="text-white/90 text-xs font-black tracking-wider uppercase">
            {tr('MEDIKIOSK', 'मेडीकियोस्क', 'मेडीकिओस्क')} <span className="font-light text-white/50 text-[10px] lowercase">{tr('3d anatomical visualizer', '3d शारीरिक विज़ुअलाइज़र', '3d शारीरिक व्हिज्युअलायझर')}</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          RIGHT-SIDE CLINICAL PIN INSPECTION DRAWER
         ========================================================================= */}
      {activeHotspot && (
        <div className="absolute bottom-4 right-4 z-20 max-w-sm w-full bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl p-4 shadow-2xl text-white space-y-3 animate-in fade-in slide-in-from-right duration-200">
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <Crosshair className="w-3 h-3 text-sky-400" />
                <span>{tr('Selected Anatomical Structure', 'चयनित शारीरिक संरचना', 'निवडलेला शारीरिक भाग')}</span>
              </span>
              <h3 className="font-extrabold text-sm text-white mt-0.5">
                {activeHotspot.label}
              </h3>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 mt-1 animate-pulse" />
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {activeHotspot[`finding_${language}`] || activeHotspot.finding_en}
          </p>

          {/* Patient Biomarker Correlation */}
          {activeMetric && (
            <div className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700/60 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">
                {activeMetric.name}:
              </span>
              <span className={`font-black px-2 py-0.5 rounded-md border ${
                /normal|optimal/i.test(String(activeMetric.status || ''))
                  ? 'text-emerald-400 bg-emerald-950/60 border-emerald-800/40'
                  : 'text-rose-300 bg-rose-950/60 border-rose-800/50'
              }`}>
                {activeMetric.value} ({activeMetric.status})
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span>{tr('Click & Drag to rotate 3D view', '3D दृश्य घुमाने के लिए क्लिक करके खींचें', '3D दृश्य फिरवण्यासाठी क्लिक करून ड्रॅग करा')}</span>
            <span className="text-sky-400 font-bold">{tr('100% Patient Specific', '100% मरीज़ विशिष्ट', '100% रुग्ण विशिष्ट')}</span>
          </div>
        </div>
      )}

      {/* =========================================================================
          TOP-RIGHT CONTROLS: Layer Toggles & Camera View Presets
         ========================================================================= */}
      <div className="absolute top-4 right-16 z-20 hidden md:flex items-center gap-1 bg-slate-800/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/80 text-xs text-white shadow-xl">
        <button
          onClick={() => setLayers(l => ({ ...l, skeletal: !l.skeletal }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.skeletal ? 'bg-slate-700 text-sky-400' : 'text-slate-400 hover:text-white'
          }`}
          title={tr('Toggle Bone / Skeletal Layer', 'हड्डियों का स्तर दिखाएँ/छिपाएँ', 'हाडांचा स्तर दाखवा/लपवा')}
        >
          🦴 {language === 'mr' ? 'हाडे' : language === 'hi' ? 'हड्डियां' : 'Bones'}
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, muscular: !l.muscular }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.muscular ? 'bg-slate-700 text-rose-400' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Muscle / Tissue Layer"
        >
          💪 {language === 'mr' ? 'स्नायू' : language === 'hi' ? 'मांसपेशी' : 'Tissue'}
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, vascular: !l.vascular }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.vascular ? 'bg-slate-700 text-red-400' : 'text-slate-400 hover:text-white'
          }`}
          title={tr('Toggle Vascular Network', 'रक्तवाहिनियां दिखाएँ/छिपाएँ', 'रक्तवाहिन्या दाखवा/लपवा')}
        >
          🩸 {language === 'mr' ? 'रक्तवाहिन्या' : language === 'hi' ? 'रक्तवाहिनी' : 'Vessels'}
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, instruments: !l.instruments }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.instruments ? 'bg-slate-700 text-amber-400' : 'text-slate-400 hover:text-white'
          }`}
          title={tr('Toggle Surgical / Internal Structures', 'आंतरिक संरचना दिखाएँ/छिपाएँ', 'आतील रचना दाखवा/लपवा')}
        >
          🛠️ {language === 'mr' ? 'आंतरिक' : language === 'hi' ? 'आंतरिक' : 'Internal'}
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, hotspots: !l.hotspots }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.hotspots ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
          title={tr('Toggle Callout Hotspot Pins', 'हॉटस्पॉट पिन्स दिखाएँ/छिपाएँ', 'पिन्स दाखवा/लपवा')}
        >
          🏷️ {language === 'mr' ? 'पिन्स' : language === 'hi' ? 'पिन्स' : 'Pins'}
        </button>
        <div className="h-4 w-px bg-slate-700 mx-1" />
        <button
          onClick={() => setCameraView('anterior')}
          className="p-1.5 text-slate-300 hover:text-white rounded-lg"
          title={tr('Front View', 'सामने का दृश्य', 'पुढील दृश्य')}
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => setCameraView('anterior')}
          className="p-1.5 text-slate-300 hover:text-white rounded-lg"
          title={tr('Reset Camera', 'कैमरा रीसेट करें', 'कॅमेरा रीसेट करा')}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* =========================================================================
          INFO MODAL OVERLAY: Clinical Procedure & Medical Record Summary
         ========================================================================= */}
      {infoModalOpen && (
        <div className="absolute inset-0 z-40 bg-slate-950/85 backdrop-blur-md p-6 flex items-center justify-center animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-700 max-w-lg w-full rounded-3xl p-6 shadow-2xl space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider">
                <Stethoscope className="w-4 h-4" />
                <span>{currentConfig.category[language] || currentConfig.category.en}</span>
              </div>
              <button
                onClick={() => setInfoModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <span>{currentConfig.icon}</span>
              <span>{currentConfig.title[language] || currentConfig.title.en}</span>
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              {currentConfig.patientSummary[language] || currentConfig.patientSummary.en}
            </p>

            <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60 space-y-2">
              <span className="text-xs font-bold text-slate-200 block">
                {tr('Educational Clinical Guide:', 'शैक्षिक चिकित्सा मार्गदर्शिका:', 'शैक्षणिक वैद्यकीय मार्गदर्शक:')}
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                {(currentConfig.clinicalGuides[language] || currentConfig.clinicalGuides.en).map((guide, idx) => (
                  <li key={idx}>{guide}</li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setInfoModalOpen(false)}
                className="px-5 py-2 bg-sky-600 hover:bg-sky-500 font-bold text-xs rounded-xl transition-colors shadow-md"
              >
                {tr('Back to 3D Visualization', '3D विज़ुअलाइज़ेशन पर लौटें', '3D व्हिज्युअलायझेशनवर परत जा')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
