import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  RotateCw, ZoomIn, ZoomOut, Eye, RefreshCw, Info,
  Layers, Activity, AlertTriangle, Volume2, VolumeX,
  Sparkles, CheckCircle2, ShieldAlert, Crosshair, MapPin,
  Stethoscope, ArrowRight, X, ChevronRight, HeartPulse
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

// ==============================================================================
// 1. PROCEDURAL 3D MESHES: BRAIN & NEUROLOGY
// ==============================================================================
function BrainMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (isSelected && meshRef.current) {
      meshRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group
      ref={meshRef}
      position={[0, 1.85, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('brain');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('brain');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Left Hemisphere */}
      <group position={[-0.16, 0, 0]}>
        <mesh scale={[0.28, 0.35, 0.42]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial
            color={showPathology ? '#be185d' : isSelected ? '#f43f5e' : isHovered ? '#fb7185' : '#f472b6'}
            roughness={0.35}
            metalness={0.15}
            emissive={showPathology ? '#831843' : isSelected ? '#be123c' : isHovered ? '#fda4af' : '#701a75'}
            emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
          />
        </mesh>
        {[-0.1, 0.05, 0.18].map((z, i) => (
          <mesh key={i} position={[0.02, 0.1, z]} rotation={[0.2, 0.4 * i, 0]}>
            <torusGeometry args={[0.2, 0.035, 12, 24, Math.PI * 0.8]} />
            <meshStandardMaterial color="#db2777" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Right Hemisphere */}
      <group position={[0.16, 0, 0]}>
        <mesh scale={[0.28, 0.35, 0.42]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial
            color={showPathology ? '#9d174d' : isSelected ? '#f43f5e' : isHovered ? '#fb7185' : '#f472b6'}
            roughness={0.35}
            metalness={0.15}
            emissive={showPathology ? '#701a75' : isSelected ? '#be123c' : isHovered ? '#fda4af' : '#701a75'}
            emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
          />
        </mesh>
        {[-0.1, 0.05, 0.18].map((z, i) => (
          <mesh key={i} position={[-0.02, 0.1, z]} rotation={[-0.2, -0.4 * i, 0]}>
            <torusGeometry args={[0.2, 0.035, 12, 24, Math.PI * 0.8]} />
            <meshStandardMaterial color="#db2777" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Cerebellum & Brainstem */}
      <mesh position={[0, -0.28, -0.16]} scale={[0.32, 0.18, 0.22]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial color="#be185d" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.45, -0.05]} scale={[0.09, 0.22, 0.09]}>
        <cylinderGeometry args={[1, 0.8, 1, 16]} />
        <meshStandardMaterial color="#9d174d" roughness={0.4} />
      </mesh>

      {/* Pathology Indicator Ring */}
      {showPathology && (
        <mesh position={[0.2, 0.1, 0.2]}>
          <ringGeometry args={[0.08, 0.14, 24]} />
          <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

// ==============================================================================
// 2. PROCEDURAL 3D MESHES: CARDIOVASCULAR HEART
// ==============================================================================
function HeartMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  const heartGroupRef = useRef();

  useFrame((state) => {
    if (heartGroupRef.current) {
      const beatRate = showPathology ? 4.8 : 3.0;
      const s = 1 + Math.sin(state.clock.elapsedTime * beatRate) * 0.04;
      heartGroupRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group
      ref={heartGroupRef}
      position={[0.08, 0.75, 0.12]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('heart');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('heart');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Ventricles Body */}
      <mesh scale={[0.24, 0.32, 0.26]} rotation={[0.1, -0.15, -0.2]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color={showPathology ? '#b91c1c' : isSelected ? '#dc2626' : isHovered ? '#ef4444' : '#e11d48'}
          roughness={0.25}
          metalness={0.2}
          emissive={showPathology ? '#991b1b' : isSelected ? '#991b1b' : isHovered ? '#f87171' : '#881337'}
          emissiveIntensity={showPathology ? 0.8 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
        />
      </mesh>

      {/* Aortic Arch */}
      <mesh position={[0.02, 0.35, -0.04]} rotation={[0.4, 0.2, -0.4]}>
        <torusGeometry args={[0.15, 0.05, 16, 24, Math.PI * 0.9]} />
        <meshStandardMaterial color="#dc2626" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Pulmonary Trunk */}
      <mesh position={[-0.08, 0.28, 0.08]} rotation={[-0.2, 0, 0.3]} scale={[0.045, 0.2, 0.045]}>
        <cylinderGeometry args={[1, 1, 1, 16]} />
        <meshStandardMaterial color="#2563eb" roughness={0.3} />
      </mesh>

      {/* Superior Vena Cava */}
      <mesh position={[0.14, 0.32, -0.06]} scale={[0.04, 0.22, 0.04]}>
        <cylinderGeometry args={[1, 1, 1, 16]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.3} />
      </mesh>

      {/* Coronary Vessels */}
      <mesh position={[0.02, 0.05, 0.22]} rotation={[0.3, 0.1, 0.5]}>
        <tubeGeometry args={[new THREE.LineCurve3(new THREE.Vector3(-0.1, 0.15, 0), new THREE.Vector3(0.08, -0.18, 0)), 12, 0.012, 8, false]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
    </group>
  );
}

// ==============================================================================
// 3. PROCEDURAL 3D MESHES: RESPIRATORY LUNGS
// ==============================================================================
function LungsMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  const lungsRef = useRef();

  useFrame((state) => {
    if (lungsRef.current) {
      const breath = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.025;
      lungsRef.current.scale.set(breath, breath, breath);
    }
  });

  return (
    <group
      ref={lungsRef}
      position={[0, 0.72, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('lungs');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('lungs');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Trachea Windpipe */}
      <mesh position={[0, 0.55, 0.02]} scale={[0.045, 0.45, 0.045]}>
        <cylinderGeometry args={[1, 1, 1, 16]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.4} />
      </mesh>

      {/* Right Lung (3 lobes) */}
      <group position={[0.36, 0, 0]}>
        <mesh scale={[0.26, 0.46, 0.28]}>
          <capsuleGeometry args={[1, 0.8, 16, 24]} />
          <meshStandardMaterial
            color={showPathology ? '#0284c7' : isSelected ? '#0ea5e9' : isHovered ? '#38bdf8' : '#7dd3fc'}
            roughness={0.4}
            transparent
            opacity={0.88}
            emissive={showPathology ? '#0369a1' : isSelected ? '#0284c7' : isHovered ? '#38bdf8' : '#075985'}
            emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
          />
        </mesh>
        {/* Right Lower Lobe Pneumonia Patch (Pathology Mode) */}
        {showPathology && (
          <mesh position={[0.05, -0.25, 0.12]} scale={[0.14, 0.14, 0.12]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.2} emissive="#d97706" emissiveIntensity={0.8} />
          </mesh>
        )}
      </group>

      {/* Left Lung (2 lobes, cardiac notch) */}
      <group position={[-0.34, 0, 0]}>
        <mesh scale={[0.24, 0.44, 0.26]}>
          <capsuleGeometry args={[1, 0.8, 16, 24]} />
          <meshStandardMaterial
            color={showPathology ? '#0284c7' : isSelected ? '#0ea5e9' : isHovered ? '#38bdf8' : '#7dd3fc'}
            roughness={0.4}
            transparent
            opacity={0.88}
            emissive={showPathology ? '#0369a1' : isSelected ? '#0284c7' : isHovered ? '#38bdf8' : '#075985'}
            emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
          />
        </mesh>
      </group>
    </group>
  );
}

// ==============================================================================
// 4. PROCEDURAL 3D MESHES: HEPATIC LIVER & GALLBLADDER
// ==============================================================================
function LiverMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  return (
    <group
      position={[0.24, 0.38, 0.14]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('liver');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('liver');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Right & Left Hepatic Lobes */}
      <mesh scale={[0.38, 0.24, 0.26]} rotation={[0.1, -0.2, -0.15]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial
          color={showPathology ? '#d97706' : isSelected ? '#b45309' : isHovered ? '#d97706' : '#92400e'}
          roughness={0.3}
          metalness={0.1}
          emissive={showPathology ? '#b45309' : isSelected ? '#b45309' : isHovered ? '#f59e0b' : '#78350f'}
          emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
        />
      </mesh>

      {/* Gallbladder */}
      <mesh position={[-0.08, -0.16, 0.12]} scale={[0.07, 0.12, 0.07]} rotation={[0.2, 0, -0.3]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={showPathology ? '#65a30d' : '#84cc16'} roughness={0.3} />
      </mesh>
    </group>
  );
}

// ==============================================================================
// 5. PROCEDURAL 3D MESHES: GASTRIC STOMACH
// ==============================================================================
function StomachMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  return (
    <group
      position={[-0.18, 0.36, 0.16]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('stomach');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('stomach');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* J-Shaped Stomach Body */}
      <mesh scale={[0.22, 0.32, 0.22]} rotation={[0.2, 0.3, 0.4]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial
          color={showPathology ? '#059669' : isSelected ? '#10b981' : isHovered ? '#34d399' : '#059669'}
          roughness={0.35}
          emissive={showPathology ? '#047857' : isSelected ? '#059669' : isHovered ? '#6ee7b7' : '#064e3b'}
          emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
        />
      </mesh>
    </group>
  );
}

// ==============================================================================
// 6. PROCEDURAL 3D MESHES: PANCREAS
// ==============================================================================
function PancreasMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  return (
    <group
      position={[0.02, 0.24, 0.08]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('pancreas');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('pancreas');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Oblong lobular pancreatic gland */}
      <mesh scale={[0.32, 0.08, 0.1]} rotation={[0, 0, -0.15]}>
        <capsuleGeometry args={[1, 1, 12, 16]} />
        <meshStandardMaterial
          color={showPathology ? '#f59e0b' : isSelected ? '#fbbf24' : isHovered ? '#fde68a' : '#f59e0b'}
          roughness={0.4}
          metalness={0.1}
          emissive={showPathology ? '#d97706' : isSelected ? '#b45309' : isHovered ? '#fbbf24' : '#78350f'}
          emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.3 : 0.1}
        />
      </mesh>
      {/* Pancreatic duct accent */}
      <mesh position={[0, 0, 0.06]} scale={[0.28, 0.015, 0.015]} rotation={[0, 0, -0.15]}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color="#ffffff" opacity={0.7} transparent />
      </mesh>
    </group>
  );
}

// ==============================================================================
// 7. PROCEDURAL 3D MESHES: RENAL KIDNEYS
// ==============================================================================
function KidneysMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  return (
    <group
      position={[0, 0.22, -0.14]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('kidneys');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('kidneys');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Left Kidney */}
      <mesh position={[-0.32, 0, 0]} scale={[0.13, 0.22, 0.14]} rotation={[0, 0.2, 0.15]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial
          color={showPathology ? '#9333ea' : isSelected ? '#a855f7' : isHovered ? '#c084fc' : '#7e22ce'}
          roughness={0.3}
          emissive={showPathology ? '#7e22ce' : isSelected ? '#7e22ce' : isHovered ? '#e9d5ff' : '#581c87'}
          emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
        />
      </mesh>

      {/* Right Kidney (slightly lower) */}
      <mesh position={[0.32, -0.06, 0]} scale={[0.13, 0.22, 0.14]} rotation={[0, -0.2, -0.15]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial
          color={showPathology ? '#9333ea' : isSelected ? '#a855f7' : isHovered ? '#c084fc' : '#7e22ce'}
          roughness={0.3}
          emissive={showPathology ? '#7e22ce' : isSelected ? '#7e22ce' : isHovered ? '#e9d5ff' : '#581c87'}
          emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.6 : isHovered ? 0.4 : 0.15}
        />
      </mesh>

      {/* Ureters */}
      {[-0.32, 0.32].map((x, i) => (
        <mesh key={i} position={[x * 0.9, -0.32, 0.02]} scale={[0.018, 0.5, 0.018]}>
          <cylinderGeometry args={[1, 1, 1, 12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// ==============================================================================
// 8. PROCEDURAL 3D MESHES: INTESTINES & APPENDIX
// ==============================================================================
function IntestinesMesh({ isSelected, isHovered, onSelect, onHover, showPathology, language }) {
  return (
    <group
      position={[0, -0.14, 0.12]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('intestines');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover('intestines');
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Small Intestine Central Coils */}
      <group position={[0, -0.05, 0]}>
        {[-0.1, 0, 0.1].map((x, idx) => (
          <mesh key={idx} position={[x, -idx * 0.06, 0]} scale={[0.22, 0.16, 0.18]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial
              color={showPathology ? '#ea580c' : isSelected ? '#f97316' : isHovered ? '#fdba74' : '#fb923c'}
              roughness={0.4}
              emissive={showPathology ? '#c2410c' : isSelected ? '#ea580c' : '#7c2d12'}
              emissiveIntensity={showPathology ? 0.7 : isSelected ? 0.5 : 0.1}
            />
          </mesh>
        ))}
      </group>

      {/* Large Colon Arch: Ascending, Transverse, Descending */}
      {/* Transverse Colon */}
      <mesh position={[0, 0.18, 0.05]} scale={[0.42, 0.07, 0.08]}>
        <capsuleGeometry args={[1, 1, 12, 16]} />
        <meshStandardMaterial color="#ea580c" roughness={0.35} />
      </mesh>
      {/* Ascending Colon (Right) */}
      <mesh position={[0.38, -0.12, 0.02]} scale={[0.07, 0.32, 0.07]}>
        <cylinderGeometry args={[1, 1, 1, 12]} />
        <meshStandardMaterial color="#ea580c" roughness={0.35} />
      </mesh>
      {/* Descending Colon (Left) */}
      <mesh position={[-0.38, -0.14, 0.02]} scale={[0.07, 0.36, 0.07]}>
        <cylinderGeometry args={[1, 1, 1, 12]} />
        <meshStandardMaterial color="#ea580c" roughness={0.35} />
      </mesh>

      {/* Appendix (Right Lower Quadrant, acute red if pathology) */}
      <mesh position={[0.42, -0.36, 0.08]} scale={[0.025, 0.1, 0.025]} rotation={[0.3, 0, 0.4]}>
        <cylinderGeometry args={[1, 0.7, 1, 12]} />
        <meshStandardMaterial
          color={showPathology ? '#ef4444' : '#ea580c'}
          emissive={showPathology ? '#dc2626' : '#000000'}
          emissiveIntensity={showPathology ? 0.9 : 0}
        />
      </mesh>
    </group>
  );
}

// ==============================================================================
// 9. PROCEDURAL 3D MESHES: REALISTIC SKELETON & ANATOMICAL BONES
// ==============================================================================
function SkeletalMesh({ visible = true, isSelected, showPathology, onSelect }) {
  if (!visible) return null;

  // Realistic bone color palette: warm cortical ivory & joint cartilage
  const boneIvory = isSelected ? '#38bdf8' : '#f7f4ea';
  const jointIvory = isSelected ? '#0284c7' : '#ece4d6';
  const detailBone = isSelected ? '#7dd3fc' : '#ded5c5';
  const cartilageColor = isSelected ? '#bae6fd' : '#cbd5e1'; // Costal & articular hyaline cartilage
  const intervertebralDiscColor = isSelected ? '#7dd3fc' : '#94a3b8'; // Fibrocartilage disc
  const emissiveColor = showPathology && isSelected ? '#ef4444' : isSelected ? '#0284c7' : '#000000';
  const emissiveIntensity = showPathology && isSelected ? 0.8 : isSelected ? 0.35 : 0;
  const boneRoughness = 0.46;
  const boneMetalness = 0.04;
  const boneOpacity = isSelected ? 0.98 : 0.94;

  return (
    <group
      position={[0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (onSelect) onSelect('bones');
      }}
    >
      {/* ---------------- CRANIUM & FACIAL SKELETON ---------------- */}
      <group position={[0, 1.86, 0]}>
        {/* Neurocranium Vault (Frontal, Parietal, Occipital Dome) */}
        <mesh position={[0, 0.08, -0.02]} scale={[0.33, 0.38, 0.39]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial
            color={boneIvory}
            roughness={boneRoughness}
            metalness={boneMetalness}
            transparent
            opacity={boneOpacity}
            emissive={emissiveColor}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>

        {/* Forehead Brow Ridge (Superciliary Arch) */}
        <mesh position={[0, 0.08, 0.30]} scale={[0.30, 0.06, 0.09]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={detailBone} roughness={0.7} />
        </mesh>

        {/* Sunken Eye Orbits (Bilateral Orbital Cavities) */}
        {[-0.11, 0.11].map((x, i) => (
          <group key={i} position={[x, 0.03, 0.28]}>
            {/* Dark Orbital Recess */}
            <mesh scale={[0.085, 0.095, 0.06]}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
            {/* Orbital Rim */}
            <mesh rotation={[0, 0, 0]}>
              <ringGeometry args={[0.075, 0.095, 20]} />
              <meshStandardMaterial color={jointIvory} roughness={boneRoughness} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}

        {/* Zygomatic Arches (Cheekbones) */}
        {[-0.20, 0.20].map((x, i) => (
          <mesh key={i} position={[x, -0.04, 0.16]} scale={[0.07, 0.08, 0.18]} rotation={[0.15, x > 0 ? -0.25 : 0.25, 0]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
          </mesh>
        ))}

        {/* Nasal Aperture (Pyriform cavity) */}
        <mesh position={[0, -0.06, 0.34]} scale={[0.05, 0.09, 0.04]}>
          <coneGeometry args={[1, 1, 4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>

        {/* Maxilla (Upper Jaw with dental arcade) */}
        <mesh position={[0, -0.15, 0.28]} scale={[0.18, 0.08, 0.14]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
        </mesh>

        {/* Mandible (Lower Jawbone with Chin & Ascending Ramus) */}
        <group position={[0, -0.27, 0.22]}>
          {/* Mental Protuberance (Chin) */}
          <mesh position={[0, 0, 0.08]} scale={[0.15, 0.08, 0.12]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
          </mesh>
          {/* Mandibular Angle & Ramus (Upward to TMJ) */}
          {[-0.14, 0.14].map((x, i) => (
            <mesh key={i} position={[x, 0.10, -0.10]} scale={[0.035, 0.18, 0.10]} rotation={[0.2, 0, x > 0 ? -0.15 : 0.15]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={jointIvory} roughness={boneRoughness} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ---------------- SEGMENTED SPINAL COLUMN (VERTEBRAE & DISCS) ---------------- */}
      <group position={[0, 0, 0]}>
        {/* Cervical Vertebrae C1-C7 (Lordotic Forward Curve) */}
        {[1.64, 1.58, 1.52, 1.46, 1.40].map((y, idx) => (
          <group key={`c_${idx}`} position={[0, y, -0.06 + Math.sin(idx * 0.4) * 0.02]}>
            <mesh scale={[0.075, 0.024, 0.07]}>
              <cylinderGeometry args={[1, 1, 1, 16]} />
              <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
            </mesh>
            {/* Posterior Spinous Process */}
            <mesh position={[0, 0, -0.065]} scale={[0.02, 0.015, 0.05]} rotation={[-0.2, 0, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
            </mesh>
          </group>
        ))}
        {/* Cervical Intervertebral Discs */}
        {[1.61, 1.55, 1.49, 1.43, 1.36].map((y, idx) => (
          <mesh key={`cdisc_${idx}`} position={[0, y, -0.06 + Math.sin(idx * 0.4) * 0.02]} scale={[0.076, 0.016, 0.072]}>
            <cylinderGeometry args={[1, 1, 1, 16]} />
            <meshStandardMaterial color={intervertebralDiscColor} roughness={0.55} transparent opacity={0.9} />
          </mesh>
        ))}

        {/* Thoracic Vertebrae T1-T12 (Kyphotic Posterior Curve) */}
        {[1.32, 1.24, 1.16, 1.08, 1.00, 0.92, 0.84, 0.76, 0.68, 0.60].map((y, idx) => (
          <group key={`t_${idx}`} position={[0, y, -0.18 - Math.sin((idx / 9) * Math.PI) * 0.04]}>
            <mesh scale={[0.09, 0.035, 0.085]}>
              <cylinderGeometry args={[1, 1, 1, 16]} />
              <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
            </mesh>
            {/* Transverse Processes (Bilateral lateral bone spurs) */}
            {[-0.10, 0.10].map((x, i) => (
              <mesh key={i} position={[x, 0, 0]} scale={[0.06, 0.018, 0.03]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
              </mesh>
            ))}
            {/* Thoracic Spinous Process */}
            <mesh position={[0, -0.02, -0.08]} scale={[0.022, 0.02, 0.065]} rotation={[-0.4, 0, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={jointIvory} roughness={boneRoughness} />
            </mesh>
          </group>
        ))}
        {/* Thoracic Intervertebral Discs */}
        {[1.28, 1.20, 1.12, 1.04, 0.96, 0.88, 0.80, 0.72, 0.64, 0.55].map((y, idx) => (
          <mesh key={`tdisc_${idx}`} position={[0, y, -0.18 - Math.sin((idx / 9) * Math.PI) * 0.04]} scale={[0.092, 0.018, 0.088]}>
            <cylinderGeometry args={[1, 1, 1, 16]} />
            <meshStandardMaterial color={intervertebralDiscColor} roughness={0.55} transparent opacity={0.9} />
          </mesh>
        ))}

        {/* Lumbar Vertebrae L1-L5 (Heavy, Broad Lordotic Vertebrae) */}
        {[0.50, 0.40, 0.30, 0.20, 0.10].map((y, idx) => (
          <group key={`l_${idx}`} position={[0, y, -0.16 + Math.sin(idx * 0.4) * 0.03]}>
            <mesh scale={[0.13, 0.055, 0.11]}>
              <cylinderGeometry args={[1, 1, 1, 16]} />
              <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
            </mesh>
            {/* Lumbar Transverse Wings */}
            {[-0.15, 0.15].map((x, i) => (
              <mesh key={i} position={[x, 0, 0]} scale={[0.07, 0.025, 0.035]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Lumbar Intervertebral Discs (including L5-S1) */}
        {[0.45, 0.35, 0.25, 0.15, 0.04].map((y, idx) => (
          <mesh key={`ldisc_${idx}`} position={[0, y, -0.16 + Math.sin(idx * 0.4) * 0.03]} scale={[0.134, 0.024, 0.115]}>
            <cylinderGeometry args={[1, 1, 1, 16]} />
            <meshStandardMaterial color={intervertebralDiscColor} roughness={0.55} transparent opacity={0.92} />
          </mesh>
        ))}

        {/* Sacrum & Coccyx (Triangular fused bone basin) */}
        <group position={[0, -0.18, -0.14]}>
          <mesh scale={[0.22, 0.28, 0.12]} rotation={[-0.3, 0, 0]}>
            <coneGeometry args={[1, 1, 5]} />
            <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
          </mesh>
          {/* Coccyx tip */}
          <mesh position={[0, -0.22, -0.04]} scale={[0.04, 0.08, 0.04]}>
            <coneGeometry args={[1, 1, 4]} />
            <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
          </mesh>
        </group>
      </group>

      {/* ---------------- ANATOMICAL STERNUM & THORACIC CAGE ---------------- */}
      {/* Sternum (Breastbone) */}
      <group position={[0, 0.88, 0.35]}>
        {/* Manubrium Sterni (Top trapezoid) */}
        <mesh position={[0, 0.26, 0]} scale={[0.16, 0.12, 0.035]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={jointIvory} roughness={boneRoughness} />
        </mesh>
        {/* Sternal Body (Gladiolus) */}
        <mesh position={[0, 0.06, 0]} scale={[0.11, 0.26, 0.03]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
        </mesh>
        {/* Xiphoid Process (Pointed cartilage tip) */}
        <mesh position={[0, -0.14, -0.01]} scale={[0.04, 0.08, 0.025]}>
          <coneGeometry args={[1, 1, 3]} />
          <meshStandardMaterial color={cartilageColor} roughness={0.35} transparent opacity={0.88} />
        </mesh>
      </group>

      {/* 10 Pairs of Anatomically Sculpted Ribs */}
      {[
        { y: 1.28, rX: 0.44, rZ: 0.32, slant: 0.04 },
        { y: 1.18, rX: 0.54, rZ: 0.38, slant: 0.06 },
        { y: 1.08, rX: 0.62, rZ: 0.43, slant: 0.08 },
        { y: 0.98, rX: 0.68, rZ: 0.47, slant: 0.10 },
        { y: 0.88, rX: 0.72, rZ: 0.49, slant: 0.12 },
        { y: 0.78, rX: 0.74, rZ: 0.50, slant: 0.14 },
        { y: 0.68, rX: 0.72, rZ: 0.48, slant: 0.16 },
        { y: 0.58, rX: 0.68, rZ: 0.44, slant: 0.18 },
        { y: 0.48, rX: 0.62, rZ: 0.40, slant: 0.20 },
        { y: 0.38, rX: 0.52, rZ: 0.34, slant: 0.22 }
      ].map((rib, i) => (
        <group key={`rib_${i}`} position={[0, rib.y, 0]} rotation={[rib.slant, 0, 0]}>
          {/* Right Rib Half */}
          <mesh position={[0, 0, 0]} rotation={[0, 0, -0.06]}>
            <torusGeometry args={[rib.rX, 0.022, 10, 28, Math.PI * 0.94]} />
            <meshStandardMaterial
              color={boneIvory}
              roughness={boneRoughness}
              metalness={boneMetalness}
              transparent
              opacity={boneOpacity}
            />
          </mesh>
          {/* Left Rib Half */}
          <mesh position={[0, 0, 0]} rotation={[0, Math.PI, 0.06]}>
            <torusGeometry args={[rib.rX, 0.022, 10, 28, Math.PI * 0.94]} />
            <meshStandardMaterial
              color={boneIvory}
              roughness={boneRoughness}
              metalness={boneMetalness}
              transparent
              opacity={boneOpacity}
            />
          </mesh>
        </group>
      ))}

      {/* Costal Cartilage Bridges connecting Ribs to Sternum */}
      {[-1, 1].map((side) => (
        <group key={`costal_group_${side}`}>
          {/* True Ribs 1-7 connecting to Sternal Border */}
          {[
            { ribY: 1.28, sternumY: 1.14, startX: side * 0.22, endX: side * 0.08, z: 0.34 },
            { ribY: 1.18, sternumY: 1.06, startX: side * 0.26, endX: side * 0.06, z: 0.35 },
            { ribY: 1.08, sternumY: 0.98, startX: side * 0.28, endX: side * 0.06, z: 0.35 },
            { ribY: 0.98, sternumY: 0.90, startX: side * 0.30, endX: side * 0.06, z: 0.35 },
            { ribY: 0.88, sternumY: 0.82, startX: side * 0.31, endX: side * 0.06, z: 0.35 },
            { ribY: 0.78, sternumY: 0.74, startX: side * 0.31, endX: side * 0.06, z: 0.35 },
            { ribY: 0.68, sternumY: 0.68, startX: side * 0.29, endX: side * 0.06, z: 0.35 },
          ].map((c, cIdx) => (
            <mesh
              key={`cbar_${cIdx}`}
              position={[(c.startX + c.endX) / 2, (c.ribY + c.sternumY) / 2, c.z]}
              rotation={[0, 0, Math.atan2(c.sternumY - c.ribY, c.endX - c.startX)]}
              scale={[Math.hypot(c.endX - c.startX, c.sternumY - c.ribY), 0.02, 0.018]}
            >
              <capsuleGeometry args={[1, 1, 4, 8]} />
              <meshStandardMaterial color={cartilageColor} roughness={0.35} transparent opacity={0.88} />
            </mesh>
          ))}
          {/* False Ribs 8-10 connecting to the Costal Margin Arch */}
          {[
            { startY: 0.58, endY: 0.66, startX: side * 0.27, endX: side * 0.20, z: 0.34 },
            { startY: 0.48, endY: 0.56, startX: side * 0.24, endX: side * 0.18, z: 0.33 },
            { startY: 0.38, endY: 0.46, startX: side * 0.20, endX: side * 0.15, z: 0.31 },
          ].map((f, fIdx) => (
            <mesh
              key={`fbar_${fIdx}`}
              position={[(f.startX + f.endX) / 2, (f.startY + f.endY) / 2, f.z]}
              rotation={[0, 0, Math.atan2(f.endY - f.startY, f.endX - f.startX)]}
              scale={[Math.hypot(f.endX - f.startX, f.endY - f.startY), 0.018, 0.016]}
            >
              <capsuleGeometry args={[1, 1, 4, 8]} />
              <meshStandardMaterial color={cartilageColor} roughness={0.35} transparent opacity={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ---------------- PECTORAL GIRDLE & UPPER LIMBS ---------------- */}
      {/* Clavicles (Collarbones with Anatomical S-Curvature) */}
      {[-1, 1].map((dir, i) => (
        <group key={`clav_${i}`} position={[dir * 0.26, 1.25, 0.20]} rotation={[0, dir * 0.25, dir * -0.08]}>
          <mesh scale={[0.28, 0.032, 0.038]}>
            <capsuleGeometry args={[1, 1, 8, 16]} />
            <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
          </mesh>
        </group>
      ))}

      {/* Scapulae (Posterior Triangular Shoulder Blades) */}
      {[-0.38, 0.38].map((x, i) => (
        <group key={`scap_${i}`} position={[x, 0.98, -0.25]} rotation={[0.05, x > 0 ? -0.25 : 0.25, x > 0 ? -0.1 : 0.1]}>
          {/* Triangular Blade Plate */}
          <mesh scale={[0.22, 0.34, 0.03]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
          </mesh>
          {/* Spine of Scapula */}
          <mesh position={[0, 0.08, -0.02]} scale={[0.24, 0.03, 0.05]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={jointIvory} roughness={boneRoughness} />
          </mesh>
        </group>
      ))}

      {/* Bilateral Arms: Humerus, Forearm (Radius + Ulna), & Hand */}
      {[-0.82, 0.82].map((x, i) => {
        const isLeft = x > 0;
        return (
          <group key={`arm_${i}`} position={[x, 0.75, 0]}>
            {/* Glenohumeral Ball Joint */}
            <mesh position={[0, 0.42, 0]} scale={[0.07, 0.07, 0.07]}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color={jointIvory} roughness={0.5} />
            </mesh>

            {/* Humerus (Upper Arm Bone) */}
            <mesh position={[0, 0.12, 0]} scale={[0.052, 0.52, 0.052]} rotation={[0, 0, isLeft ? -0.06 : 0.06]}>
              <cylinderGeometry args={[0.9, 1, 1, 16]} />
              <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
            </mesh>

            {/* Elbow Articulation (Trochlea & Epicondyles) */}
            <mesh position={[0, -0.16, 0]} scale={[0.075, 0.05, 0.065]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={jointIvory} roughness={0.5} />
            </mesh>

            {/* Forearm: Radius (Lateral) and Ulna (Medial) Dual Bones */}
            <group position={[0, -0.46, 0]}>
              {/* Radius */}
              <mesh position={[isLeft ? 0.03 : -0.03, 0, 0]} scale={[0.026, 0.46, 0.026]}>
                <cylinderGeometry args={[1, 1, 1, 12]} />
                <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
              </mesh>
              {/* Ulna */}
              <mesh position={[isLeft ? -0.03 : 0.03, 0, -0.01]} scale={[0.028, 0.48, 0.028]}>
                <cylinderGeometry args={[1, 0.8, 1, 12]} />
                <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
              </mesh>
            </group>

            {/* Wrist Carpals & Metacarpal Hand Cluster */}
            <group position={[0, -0.74, 0]}>
              {/* Carpal Cluster */}
              <mesh scale={[0.065, 0.045, 0.03]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={jointIvory} roughness={0.6} />
              </mesh>
              {/* Metacarpals & Fingers */}
              <mesh position={[0, -0.08, 0]} scale={[0.06, 0.12, 0.022]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* ---------------- PELVIC GIRDLE (PELVIS) ---------------- */}
      <group position={[0, -0.28, 0]}>
        {/* Iliac Crest Wings (Bilateral curved pelvic plates) */}
        {[-0.28, 0.28].map((x, i) => (
          <group key={`iliac_${i}`} position={[x, 0.04, 0]} rotation={[0.1, x > 0 ? -0.35 : 0.35, x > 0 ? -0.15 : 0.15]}>
            <mesh scale={[0.34, 0.26, 0.04]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color={boneIvory}
                roughness={boneRoughness}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity * 0.5}
              />
            </mesh>
            {/* Iliac Crest Rim */}
            <mesh position={[0, 0.14, 0]} scale={[0.36, 0.04, 0.06]}>
              <capsuleGeometry args={[1, 1, 8, 12]} />
              <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
            </mesh>
          </group>
        ))}

        {/* Pubic Arch & Ischial Basin */}
        <mesh position={[0, -0.18, 0.10]} scale={[0.36, 0.16, 0.24]}>
          <torusGeometry args={[0.22, 0.055, 12, 24]} />
          <meshStandardMaterial color={jointIvory} roughness={boneRoughness} />
        </mesh>

        {/* Pubic Symphysis Cartilage Joint */}
        <mesh position={[0, -0.22, 0.16]} scale={[0.035, 0.07, 0.045]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={cartilageColor} roughness={0.4} transparent opacity={0.88} />
        </mesh>

        {/* Acetabula (Hip Sockets) */}
        {[-0.24, 0.24].map((x, i) => (
          <mesh key={`acet_${i}`} position={[x, -0.16, 0]} scale={[0.08, 0.08, 0.08]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color={detailBone} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* ---------------- LOWER EXTREMITIES (LEGS & FEET) ---------------- */}
      {[-0.26, 0.26].map((x, i) => {
        const isLeft = x > 0;
        return (
          <group key={`leg_${i}`} position={[x, -0.46, 0]}>
            {/* Spherical Femoral Head (Fits into Acetabulum) */}
            <mesh position={[isLeft ? -0.06 : 0.06, -0.04, 0]} scale={[0.065, 0.065, 0.065]}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color={jointIvory} roughness={0.4} />
            </mesh>

            {/* Femoral Neck & Greater Trochanter */}
            <mesh position={[0, -0.08, 0]} scale={[0.10, 0.05, 0.07]} rotation={[0, 0, isLeft ? 0.35 : -0.35]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
            </mesh>

            {/* Femur (Thigh Bone Shaft - Medially Converging) */}
            <group position={[0, -0.42, 0]} rotation={[0, 0, isLeft ? -0.04 : 0.04]}>
              <mesh scale={[0.068, 0.62, 0.068]}>
                <cylinderGeometry args={[0.9, 1, 1, 20]} />
                <meshStandardMaterial
                  color={showPathology && isSelected ? '#ef4444' : boneIvory}
                  roughness={boneRoughness}
                  metalness={boneMetalness}
                  transparent
                  opacity={boneOpacity}
                  emissive={showPathology && isSelected ? '#b91c1c' : emissiveColor}
                  emissiveIntensity={showPathology && isSelected ? 0.8 : emissiveIntensity}
                />
              </mesh>

              {/* Fracture Callout Line & Cortical Stress Zone (Pathology active on bones) */}
              {showPathology && isSelected && (
                <group position={[0, 0, 0.04]}>
                  {/* Glowing Fracture Callout Ring */}
                  <mesh>
                    <torusGeometry args={[0.11, 0.02, 12, 24]} />
                    <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.2} />
                  </mesh>
                  {/* Jagged Fracture Line */}
                  <mesh rotation={[0, 0, 0.4]} scale={[0.12, 0.015, 0.02]}>
                    <boxGeometry args={[1, 1, 1]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                </group>
              )}
            </group>

            {/* Distal Femoral Epiphysis & Dual Condyles (Medial & Lateral Knuckles) */}
            <group position={[0, -0.74, 0]}>
              {/* Medial Condyle */}
              <mesh position={[-0.036, 0, -0.01]} scale={[0.044, 0.056, 0.055]}>
                <sphereGeometry args={[1, 16, 16]} />
                <meshStandardMaterial color={jointIvory} roughness={0.42} />
              </mesh>
              {/* Lateral Condyle */}
              <mesh position={[0.036, 0, -0.01]} scale={[0.044, 0.056, 0.055]}>
                <sphereGeometry args={[1, 16, 16]} />
                <meshStandardMaterial color={jointIvory} roughness={0.42} />
              </mesh>
              {/* Articular Cartilage on Distal Condyles */}
              <mesh position={[0, -0.025, -0.01]} scale={[0.088, 0.014, 0.055]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={cartilageColor} roughness={0.3} transparent opacity={0.85} />
              </mesh>
              {/* Patellar Groove Bridge */}
              <mesh position={[0, 0.01, 0.02]} scale={[0.055, 0.048, 0.035]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
              </mesh>
            </group>

            {/* Patella (Floating Kneecap Bone) */}
            <mesh position={[0, -0.74, 0.09]} scale={[0.065, 0.075, 0.045]}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial
                color={detailBone}
                roughness={boneRoughness}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity * 0.4}
              />
            </mesh>

            {/* Lower Leg: Sturdy Tibia (Shin bone) & Slender Fibula */}
            <group position={[0, -1.14, 0]}>
              {/* Tibial Plateau (Medial and Lateral Plateau Condyles) */}
              <mesh position={[isLeft ? -0.015 : 0.015, 0.35, 0]} scale={[0.10, 0.028, 0.075]}>
                <cylinderGeometry args={[1, 0.9, 1, 16]} />
                <meshStandardMaterial color={jointIvory} roughness={0.45} />
              </mesh>
              {/* Tibial Tuberosity (Anterior ridge) */}
              <mesh position={[isLeft ? -0.015 : 0.015, 0.28, 0.04]} scale={[0.03, 0.055, 0.025]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
              </mesh>
              {/* Tibia Shaft */}
              <mesh position={[isLeft ? -0.015 : 0.015, 0, 0]} scale={[0.06, 0.68, 0.06]}>
                <cylinderGeometry args={[1.1, 0.85, 1, 18]} />
                <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
              </mesh>
              {/* Fibula (Lateral slender strut) */}
              <mesh position={[isLeft ? 0.065 : -0.065, -0.02, -0.01]} scale={[0.024, 0.64, 0.024]}>
                <cylinderGeometry args={[0.9, 0.8, 1, 12]} />
                <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
              </mesh>
            </group>

            {/* Ankle Mortise & Malleoli */}
            <mesh position={[0, -1.50, 0]} scale={[0.095, 0.05, 0.07]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={jointIvory} roughness={0.5} />
            </mesh>

            {/* Foot: Calcaneus Heel, Tarsal Arch, & Metatarsals */}
            <group position={[0, -1.56, 0.04]}>
              {/* Calcaneus (Heel bone extending backward) */}
              <mesh position={[0, 0, -0.08]} scale={[0.065, 0.065, 0.12]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={detailBone} roughness={boneRoughness} />
              </mesh>
              {/* Metatarsal Arch (Forward foot rays) */}
              <mesh position={[0, -0.02, 0.10]} scale={[0.085, 0.045, 0.18]} rotation={[-0.1, 0, 0]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={boneIvory} roughness={boneRoughness} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

// ==============================================================================
// 10. PROCEDURAL 3D MESHES: MUSCULAR SYSTEM
// ==============================================================================
function MusclesMesh({ visible = true }) {
  if (!visible) return null;
  return (
    <group position={[0, 0, 0]} raycast={() => null}>
      {/* Pectoralis Major (Bilateral Chest Muscles) */}
      {[-0.28, 0.28].map((x, i) => (
        <mesh key={i} position={[x, 0.82, 0.26]} scale={[0.26, 0.22, 0.08]} rotation={[0, x > 0 ? -0.2 : 0.2, 0]} raycast={() => null}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#991b1b" roughness={0.6} transparent opacity={0.35} />
        </mesh>
      ))}

      {/* Rectus Abdominis (Abdominal Core Plates) */}
      {[-0.1, 0.1].map((x, i) => (
        <group key={i} position={[x, 0.28, 0.26]} raycast={() => null}>
          {[0.12, 0, -0.12].map((y, j) => (
            <mesh key={j} position={[0, y, 0]} scale={[0.14, 0.1, 0.04]} raycast={() => null}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.6} transparent opacity={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Shoulder Deltoid Caps */}
      {[-0.68, 0.68].map((x, i) => (
        <mesh key={i} position={[x, 1.15, 0.08]} scale={[0.18, 0.24, 0.18]} raycast={() => null}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#991b1b" roughness={0.6} transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

// ==============================================================================
// 11. PROCEDURAL 3D MESHES: SKIN LAYER (OUTER FORM - HOLOGRAPHIC CAGE)
// ==============================================================================
function SkinMesh({ visible = false, opacity = 0.15 }) {
  if (!visible) return null;
  return (
    <group raycast={() => null}>
      {/* Head Silhouette */}
      <mesh position={[0, 1.86, 0]} scale={[0.42, 0.52, 0.46]} raycast={() => null}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={opacity}
          roughness={0.6}
          wireframe
        />
      </mesh>
      {/* Torso Silhouette */}
      <mesh position={[0, 0.5, 0]} scale={[0.62, 0.95, 0.4]} raycast={() => null}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#0284c7"
          transparent
          opacity={opacity * 0.7}
          roughness={0.6}
          wireframe
        />
      </mesh>
    </group>
  );
}

// ==============================================================================
// MAIN COMPONENT: Anatomy3DCanvas
// ==============================================================================
export default function Anatomy3DCanvas({
  selectedOrgan = 'heart',
  onSelectOrgan,
  pathologyData = null,
  highlightedOrgan = null,
  onFindDoctor = null
}) {
  const [hoveredOrgan, setHoveredOrgan] = useState(null);
  const [autoRotate, setAutoRotate] = useState(false);
  const [layers, setLayers] = useState({
    skin: false,
    muscles: false,
    bones: true,
    organs: true
  });
  const [skinOpacity, setSkinOpacity] = useState(0.18);
  const [showPathology, setShowPathology] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioContextRef = useRef(null);
  const audioIntervalRef = useRef(null);
  const controlsRef = useRef();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  // Active target organ: either from report highlight or user selection
  const effectiveOrgan = highlightedOrgan || selectedOrgan;

  // Stethoscope Heartbeat Synthesizer
  const toggleStethoscopeAudio = () => {
    if (audioPlaying) {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      setAudioPlaying(false);
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioContextRef.current) audioContextRef.current = new AudioCtx();
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const playBeats = () => {
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(58, ctx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.12);
        gain1.gain.setValueAtTime(0.5, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + 0.12);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(75, ctx.currentTime + 0.18);
        osc2.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 0.32);
        gain2.gain.setValueAtTime(0.4, ctx.currentTime + 0.18);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(ctx.currentTime + 0.18);
        osc2.stop(ctx.currentTime + 0.32);
      };

      playBeats();
      audioIntervalRef.current = setInterval(playBeats, 850);
      setAudioPlaying(true);
    } catch (err) {
      console.warn('Audio synthesis not supported:', err);
    }
  };

  useEffect(() => {
    return () => {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    };
  }, []);

  // Center camera on organ if highlighted
  useEffect(() => {
    if (effectiveOrgan && controlsRef.current) {
      const targets = {
        brain: [0, 1.85, 0],
        heart: [0.08, 0.75, 0.12],
        lungs: [0, 0.72, 0],
        liver: [0.24, 0.38, 0.14],
        stomach: [-0.18, 0.36, 0.16],
        pancreas: [0.02, 0.24, 0.08],
        kidneys: [0, 0.22, -0.14],
        intestines: [0, -0.14, 0.12],
        bones: [0, 0.0, 0]
      };
      const t = targets[effectiveOrgan] || [0, 0.6, 0];
      controlsRef.current.target.set(t[0], t[1], t[2]);
      controlsRef.current.update();
    }
  }, [effectiveOrgan]);

  const handleView = (x, y, z) => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(x, y, z);
      controlsRef.current.target.set(0, 0.6, 0);
      controlsRef.current.update();
    }
  };

  const handleZoom = (factor) => {
    if (controlsRef.current) {
      controlsRef.current.object.position.multiplyScalar(factor);
      controlsRef.current.update();
    }
  };

  const toggleLayer = (key) => {
    setLayers(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="relative w-full h-[620px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
      {/* 3D Scene Viewport */}
      <Canvas
        camera={{ position: [0, 0.8, 4.4], fov: 42 }}
        className="cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 8, 5]} intensity={1.3} />
        <directionalLight position={[-5, -4, -4]} intensity={0.7} color="#38bdf8" />
        <directionalLight position={[0, -2, 3]} intensity={0.45} color="#fef3c7" />
        <directionalLight position={[-3, 4, -3]} intensity={0.5} color="#e0f2fe" />
        <pointLight position={[0, 1.2, 2]} intensity={0.9} />

        <group position={[0, -0.2, 0]}>
          {/* Layer 1: Skin Outer Contour */}
          <SkinMesh visible={layers.skin} opacity={skinOpacity} />

          {/* Layer 2: Muscular System */}
          <MusclesMesh visible={layers.muscles} />

          {/* Layer 3: Skeletal Frame */}
          <SkeletalMesh
            visible={layers.bones}
            isSelected={effectiveOrgan === 'bones'}
            showPathology={showPathology}
            onSelect={onSelectOrgan}
          />

          {/* Layer 4: Internal Organs */}
          {layers.organs && (
            <>
              <BrainMesh
                isSelected={effectiveOrgan === 'brain'}
                isHovered={hoveredOrgan === 'brain'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'brain'}
                language={language}
              />
              <HeartMesh
                isSelected={effectiveOrgan === 'heart'}
                isHovered={hoveredOrgan === 'heart'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'heart'}
                language={language}
              />
              <LungsMesh
                isSelected={effectiveOrgan === 'lungs'}
                isHovered={hoveredOrgan === 'lungs'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'lungs'}
                language={language}
              />
              <LiverMesh
                isSelected={effectiveOrgan === 'liver'}
                isHovered={hoveredOrgan === 'liver'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'liver'}
                language={language}
              />
              <StomachMesh
                isSelected={effectiveOrgan === 'stomach'}
                isHovered={hoveredOrgan === 'stomach'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'stomach'}
                language={language}
              />
              <PancreasMesh
                isSelected={effectiveOrgan === 'pancreas'}
                isHovered={hoveredOrgan === 'pancreas'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'pancreas'}
                language={language}
              />
              <KidneysMesh
                isSelected={effectiveOrgan === 'kidneys'}
                isHovered={hoveredOrgan === 'kidneys'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'kidneys'}
                language={language}
              />
              <IntestinesMesh
                isSelected={effectiveOrgan === 'intestines'}
                isHovered={hoveredOrgan === 'intestines'}
                onSelect={onSelectOrgan}
                onHover={setHoveredOrgan}
                showPathology={showPathology && effectiveOrgan === 'intestines'}
                language={language}
              />
            </>
          )}
        </group>

        <OrbitControls
          ref={controlsRef}
          enablePan={true}
          autoRotate={autoRotate}
          autoRotateSpeed={1.8}
          minDistance={1.4}
          maxDistance={8}
          maxPolarAngle={Math.PI * 0.95}
          minPolarAngle={0.05}
          target={[0, 0.6, 0]}
        />
      </Canvas>

      {/* Top Left: 360 Rotation & Camera Controls */}
      <div className="absolute top-4 left-4 flex flex-wrap items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/80 shadow-lg text-xs text-white z-10">
        <button
          type="button"
          onClick={() => handleView(0, 0.8, 4.4)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-sky-600 transition-colors"
          title="Front View"
        >
          <Eye className="w-3.5 h-3.5 text-sky-400" />
          <span>Front</span>
        </button>
        <button
          type="button"
          onClick={() => handleView(0, 0.8, -4.4)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-sky-600 transition-colors"
          title="Back View"
        >
          <RotateCw className="w-3.5 h-3.5 text-sky-400" />
          <span>Back</span>
        </button>
        <button
          type="button"
          onClick={() => handleZoom(0.85)}
          className="p-1.5 rounded-xl bg-slate-800 hover:bg-sky-600 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5 text-emerald-400" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(1.15)}
          className="p-1.5 rounded-xl bg-slate-800 hover:bg-sky-600 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5 text-amber-400" />
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate(!autoRotate)}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors ${
            autoRotate ? 'bg-sky-600 text-white font-bold' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
          title="Auto Rotate 360"
        >
          <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
          <span>360°</span>
        </button>
        <button
          type="button"
          onClick={() => handleView(0, 0.8, 4.4)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Reset"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Top Right: Stethoscope & Pathology Simulation */}
      <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={toggleStethoscopeAudio}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md ${
            audioPlaying
              ? 'bg-rose-600 text-white animate-pulse'
              : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700'
          }`}
          title="Heartbeat & Stethoscope Sound"
        >
          {audioPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{audioPlaying ? 'Stethoscope ON' : 'Stethoscope Audio'}</span>
        </button>
      </div>

      {/* Anatomical Layer Switches: Skin | Muscles | Bones | Internal Organs */}
      <div className="absolute top-16 left-4 flex flex-wrap items-center gap-1.5 bg-slate-950/85 backdrop-blur-md p-1.5 rounded-2xl border border-slate-800 shadow-xl z-10 text-xs">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-2 flex items-center gap-1">
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          Layers:
        </span>
        <button
          type="button"
          onClick={() => toggleLayer('skin')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
            layers.skin ? 'bg-amber-500 text-slate-950 shadow-xs' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          🛡️ Skin
        </button>
        <button
          type="button"
          onClick={() => toggleLayer('muscles')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
            layers.muscles ? 'bg-rose-600 text-white shadow-xs' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          💪 Muscles
        </button>
        <button
          type="button"
          onClick={() => toggleLayer('bones')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
            layers.bones ? 'bg-sky-500 text-slate-950 shadow-xs' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          🦴 Skeleton & Bones
        </button>
        <button
          type="button"
          onClick={() => toggleLayer('organs')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
            layers.organs ? 'bg-emerald-500 text-slate-950 shadow-xs' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          🫀 Internal Organs
        </button>
      </div>

      {/* Pathology Report Overlay Card (when report finding is active) */}
      {pathologyData && (
        <div className="absolute top-28 right-4 w-80 max-w-[calc(100%-2rem)] bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500/80 shadow-2xl z-20 text-white animate-fade-in">
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black text-amber-400 tracking-wider">Report Finding</p>
                <h4 className="font-extrabold text-sm text-white line-clamp-1">
                  {pathologyData.condition_name || pathologyData.condition || pathologyData.title || 'Identified Finding'}
                </h4>
              </div>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase ${
              pathologyData.severity === 'Critical' ? 'bg-rose-600 text-white animate-pulse' :
              pathologyData.severity === 'Severe' ? 'bg-orange-600 text-white' :
              pathologyData.severity === 'Moderate' ? 'bg-amber-500 text-slate-950' : 'bg-sky-600 text-white'
            }`}>
              {pathologyData.severity || 'Moderate'}
            </span>
          </div>

          <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
            {typeof pathologyData.simple_explanation === 'object' && pathologyData.simple_explanation !== null
              ? (pathologyData.simple_explanation[language] || pathologyData.simple_explanation.en || Object.values(pathologyData.simple_explanation)[0])
              : (pathologyData.simple_explanation || pathologyData.primary_finding || pathologyData.guidance || 'Identified pathological area from clinical investigation.')}
          </p>

          {/* Biomarker Variance Pills: Exact measured value, unit, and status */}
          {Array.isArray(pathologyData.parameters) && pathologyData.parameters.length > 0 && (
            <div className="mt-2.5 space-y-1 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
              <p className="text-[10px] text-amber-400 font-black uppercase tracking-wider flex items-center gap-1">
                <Activity className="w-3 h-3 text-amber-400" />
                <span>Problem Biomarkers:</span>
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {pathologyData.parameters.map((p, idx) => (
                  <span
                    key={idx}
                    className={`text-[10px] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 ${
                      p.status === 'High' ? 'bg-rose-950/80 text-rose-300 border border-rose-800/80' :
                      p.status === 'Low' ? 'bg-amber-950/80 text-amber-300 border border-amber-800/80' :
                      'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    <span>{p.name}:</span>
                    <strong className="text-white">{p.value} {p.unit}</strong>
                    <span className="text-[9px] uppercase font-black">({p.status})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Recommended Specialist</p>
              <p className="text-xs font-bold text-sky-400">{pathologyData.specialist_recommended || 'General Physician'}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onFindDoctor) {
                  onFindDoctor(pathologyData);
                } else {
                  navigate(`/doctors?specialization=${encodeURIComponent(pathologyData.specialist_recommended || '')}&affected_organ=${effectiveOrgan}&severity=${pathologyData.severity || ''}`);
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 shadow-md transition-all hover:scale-105"
            >
              <span>Find Doctor</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom: Organ Quick Selector Badges */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-center gap-1.5 z-10">
        {[
          { code: 'brain', label: language === 'mr' ? 'मेंदू' : language === 'hi' ? 'मस्तिष्क' : 'Brain', color: 'bg-pink-600' },
          { code: 'heart', label: language === 'mr' ? 'हृदय' : language === 'hi' ? 'हृदय' : 'Heart', color: 'bg-red-600' },
          { code: 'lungs', label: language === 'mr' ? 'फुफ्फुसे' : language === 'hi' ? 'फेफड़े' : 'Lungs', color: 'bg-sky-600' },
          { code: 'liver', label: language === 'mr' ? 'यकृत' : language === 'hi' ? 'लिवर' : 'Liver', color: 'bg-amber-600' },
          { code: 'stomach', label: language === 'mr' ? 'जठर (पोट)' : language === 'hi' ? 'आमाशय' : 'Stomach', color: 'bg-emerald-600' },
          { code: 'pancreas', label: language === 'mr' ? 'स्वादुपिंड' : language === 'hi' ? 'पैंक्रियाज' : 'Pancreas', color: 'bg-yellow-600' },
          { code: 'kidneys', label: language === 'mr' ? 'मूत्रपिंड' : language === 'hi' ? 'किडनी' : 'Kidneys', color: 'bg-purple-600' },
          { code: 'intestines', label: language === 'mr' ? 'आतडी' : language === 'hi' ? 'आंतें' : 'Intestines', color: 'bg-orange-600' },
          { code: 'bones', label: language === 'mr' ? 'हाडे व सांगाडा' : language === 'hi' ? 'कंकाल' : 'Bones', color: 'bg-cyan-600' }
        ].map(item => (
          <button
            key={item.code}
            type="button"
            onClick={() => onSelectOrgan && onSelectOrgan(item.code)}
            className={`px-3 py-1 rounded-full text-xs font-bold text-white transition-all transform hover:scale-105 shadow-md flex items-center gap-1.5 ${
              effectiveOrgan === item.code
                ? `${item.color} ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-105`
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${item.color}`}></span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
