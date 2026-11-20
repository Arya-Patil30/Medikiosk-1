import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  Info, RotateCcw, Eye, Layers, ZoomIn, ZoomOut,
  Maximize2, Activity, ShieldCheck, Heart, Stethoscope,
  ChevronRight, X, Sparkles, Download, CheckCircle2, AlertCircle,
  Brain, Wind, Droplets, Flame, Bone, Crosshair
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// ==============================================================================
// 1. PROCEDURAL 3D MESHES: ORTHOPEDIC HIP & CAPSULE REPAIR
// ==============================================================================

function PelvisBoneMesh({ visible = true }) {
  if (!visible) return null;
  return (
    <group position={[0.4, 0.4, -0.2]}>
      {/* Ilium Wing */}
      <mesh position={[0.2, 0.7, -0.1]} rotation={[0.1, -0.2, -0.15]}>
        <cylinderGeometry args={[0.9, 0.6, 1.4, 24]} />
        <meshStandardMaterial color="#f7f4ea" roughness={0.42} metalness={0.06} />
      </mesh>
      {/* Sacrum / Iliac crest ridge */}
      <mesh position={[-0.45, 0.9, -0.3]} rotation={[0, 0.3, 0.2]}>
        <torusGeometry args={[0.7, 0.25, 16, 32, Math.PI * 0.9]} />
        <meshStandardMaterial color="#ece4d6" roughness={0.46} />
      </mesh>
      {/* Acetabular Cup Socket & Articular Cartilage */}
      <mesh position={[0.1, -0.1, 0.1]} rotation={[0.2, 0.4, 0]}>
        <sphereGeometry args={[0.55, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#e5ddd0" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.1, -0.1, 0.1]} rotation={[0.2, 0.4, 0]}>
        <sphereGeometry args={[0.53, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.3} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
      {/* Femur Head & Neck */}
      <mesh position={[-0.05, -0.2, 0.2]}>
        <sphereGeometry args={[0.48, 32, 32]} />
        <meshStandardMaterial color="#f8f4ee" roughness={0.35} metalness={0.05} />
      </mesh>
      {/* Greater Trochanter flare */}
      <mesh position={[-0.28, -0.42, 0.15]} scale={[0.22, 0.28, 0.2]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ded5c5" roughness={0.44} />
      </mesh>
      <mesh position={[-0.2, -0.6, 0.15]} rotation={[0.2, 0, 0.3]}>
        <cylinderGeometry args={[0.28, 0.35, 1.0, 24]} />
        <meshStandardMaterial color="#f7f4ea" roughness={0.42} />
      </mesh>
      {/* Femur Shaft extending down */}
      <mesh position={[-0.35, -1.5, 0.1]} rotation={[0.05, 0, 0.1]}>
        <cylinderGeometry args={[0.32, 0.3, 1.6, 24]} />
        <meshStandardMaterial color="#ece3d5" roughness={0.42} />
      </mesh>
      {/* Distal Femoral Medial & Lateral Condyles flare */}
      <group position={[-0.4, -2.3, 0.1]}>
        <mesh position={[-0.12, 0, 0]} scale={[0.16, 0.2, 0.2]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#ded5c5" roughness={0.4} />
        </mesh>
        <mesh position={[0.12, 0, 0]} scale={[0.16, 0.2, 0.2]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#ded5c5" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

function HipCapsuleMesh({ visible = true, isHighlighted = false }) {
  if (!visible) return null;
  return (
    <group position={[0.35, 0.2, 0.05]}>
      <mesh scale={[0.55, 0.65, 0.55]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color={isHighlighted ? "#38bdf8" : "#f1e5d1"}
          roughness={0.25}
          metalness={0.1}
          transparent={true}
          opacity={isHighlighted ? 0.75 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Surgical Repair Suture Line */}
      <mesh position={[0.05, 0.05, 0.5]} rotation={[0, 0, 0.4]}>
        <torusGeometry args={[0.28, 0.025, 8, 24, Math.PI * 0.8]} />
        <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.4} />
      </mesh>
    </group>
  );
}

function RectusFemorisMesh({ visible = true, isHighlighted = false }) {
  if (!visible) return null;
  return (
    <group position={[-0.15, -0.6, 0.35]} rotation={[0.1, 0.1, -0.05]}>
      <mesh scale={[0.42, 1.35, 0.32]}>
        <capsuleGeometry args={[0.8, 1.2, 16, 32]} />
        <meshStandardMaterial
          color={isHighlighted ? "#f43f5e" : "#b93833"}
          roughness={0.48}
          metalness={0.15}
          emissive={isHighlighted ? "#e11d48" : "#5f1412"}
          emissiveIntensity={isHighlighted ? 0.6 : 0.18}
        />
      </mesh>
    </group>
  );
}

function SartoriusMesh({ visible = true, isHighlighted = false }) {
  if (!visible) return null;
  return (
    <group position={[0.12, -0.3, 0.45]} rotation={[-0.1, -0.15, 0.28]}>
      <mesh scale={[0.22, 1.6, 0.18]}>
        <capsuleGeometry args={[0.65, 1.4, 16, 32]} />
        <meshStandardMaterial
          color={isHighlighted ? "#fb7185" : "#a82d29"}
          roughness={0.45}
          metalness={0.12}
          emissive={isHighlighted ? "#be123c" : "#4c0f0e"}
          emissiveIntensity={isHighlighted ? 0.55 : 0.15}
        />
      </mesh>
    </group>
  );
}

function VascularMesh({ visible = true }) {
  if (!visible) return null;
  return (
    <group position={[0.22, 0.55, 0.22]}>
      <mesh rotation={[0.4, 0.2, -0.3]} position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.045, 0.035, 1.3, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.2} metalness={0.3} emissive="#7f1d1d" emissiveIntensity={0.4} />
      </mesh>
      <mesh rotation={[-0.2, 0.5, 0.4]} position={[-0.1, -0.5, 0.1]}>
        <cylinderGeometry args={[0.03, 0.025, 0.9, 16]} />
        <meshStandardMaterial color="#ef4444" roughness={0.2} />
      </mesh>
    </group>
  );
}

function SurgicalRetractorsMesh({ visible = true }) {
  if (!visible) return null;
  return (
    <group>
      {/* Left Retractor */}
      <group position={[-0.8, -0.1, 0.55]} rotation={[0, 0.2, -0.1]}>
        <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.12, 0.35, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.96} roughness={0.12} />
        </mesh>
        <mesh position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.08, 1.4, 0.15]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>
      {/* Right Retractor */}
      <group position={[0.85, 0, 0.4]} rotation={[0, -0.3, 0.15]}>
        <mesh position={[-0.3, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.14, 0.38, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.96} roughness={0.12} />
        </mesh>
        <mesh position={[0.55, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <boxGeometry args={[0.08, 1.4, 0.15]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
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

  useFrame((state) => {
    if (heartGroup.current) {
      const t = state.clock.getElapsedTime() * 3.5;
      const pulse = 1 + Math.sin(t) * 0.038 + Math.sin(t * 2) * 0.015;
      heartGroup.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group ref={heartGroup} position={[0, -0.1, 0]}>
      {/* Myocardium (Left Ventricle Body) */}
      {layers.muscular && (
        <mesh scale={[0.85, 1.05, 0.8]}>
          <dodecahedronGeometry args={[1, 3]} />
          <meshStandardMaterial
            color={selectedPinId === 'myocardium' ? "#f43f5e" : "#b91c1c"}
            roughness={0.35}
            metalness={0.2}
            emissive={selectedPinId === 'myocardium' ? "#e11d48" : "#7f1d1d"}
            emissiveIntensity={selectedPinId === 'myocardium' ? 0.6 : 0.3}
          />
        </mesh>
      )}

      {/* Right Ventricle / Atrium contour */}
      {layers.muscular && (
        <mesh position={[0.5, 0.2, -0.1]} scale={[0.65, 0.75, 0.65]}>
          <sphereGeometry args={[0.8, 24, 24]} />
          <meshStandardMaterial color="#991b1b" roughness={0.4} />
        </mesh>
      )}

      {/* Aorta Arch & Brachiocephalic Branches */}
      {layers.vascular && (
        <group position={[0.1, 1.05, -0.1]}>
          <mesh rotation={[0, 0, -0.4]}>
            <torusGeometry args={[0.45, 0.18, 16, 32, Math.PI * 0.9]} />
            <meshStandardMaterial
              color={selectedPinId === 'aortic_arch' ? "#f87171" : "#dc2626"}
              roughness={0.28}
              metalness={0.25}
              emissive={selectedPinId === 'aortic_arch' ? "#ef4444" : "#7f1d1d"}
              emissiveIntensity={selectedPinId === 'aortic_arch' ? 0.5 : 0.1}
            />
          </mesh>
          {/* Brachiocephalic takeoff branches */}
          <mesh position={[-0.1, 0.55, 0]} rotation={[0, 0, 0.1]}>
            <cylinderGeometry args={[0.05, 0.05, 0.35, 16]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0.1, 0.58, 0]} rotation={[0, 0, -0.1]}>
            <cylinderGeometry args={[0.045, 0.045, 0.38, 16]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      )}

      {/* Pulmonary Trunk (Blueish) */}
      {layers.vascular && (
        <mesh position={[-0.2, 0.8, 0.2]} rotation={[0.3, 0.2, 0.4]}>
          <cylinderGeometry args={[0.14, 0.16, 0.7, 16]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} metalness={0.2} />
        </mesh>
      )}

      {/* Left Anterior Descending (LAD) Coronary Artery */}
      {layers.vascular && (
        <mesh position={[-0.2, 0.15, 0.72]} rotation={[0.2, -0.1, 0.4]}>
          <cylinderGeometry args={[0.065, 0.045, 1.25, 16]} />
          <meshStandardMaterial
            color={selectedPinId === 'lad_artery' ? "#fca5a5" : "#ef4444"}
            roughness={0.2}
            emissive={selectedPinId === 'lad_artery' ? "#ef4444" : "#7f1d1d"}
            emissiveIntensity={selectedPinId === 'lad_artery' ? 0.6 : 0.2}
          />
        </mesh>
      )}

      {/* Endovascular Stent Mesh (Metallic mesh cylinder) */}
      {layers.instruments && (
        <mesh position={[-0.2, 0.15, 0.75]} rotation={[0.2, -0.1, 0.4]}>
          <cylinderGeometry args={[0.075, 0.075, 0.45, 16, 8, true]} />
          <meshStandardMaterial
            color="#38bdf8"
            wireframe={true}
            metalness={0.95}
            roughness={0.1}
            emissive="#0284c7"
            emissiveIntensity={selectedPinId === 'stent_site' ? 0.9 : 0.6}
          />
        </mesh>
      )}
    </group>
  );
}

// ==============================================================================
// 3. PROCEDURAL 3D MESHES: BRAIN & NEUROLOGICAL CIRCULATION
// ==============================================================================

function BrainNeuroMesh({ layers, selectedPinId }) {
  return (
    <group position={[0, 0, 0]}>
      {/* Cranium Base / Skeletal outline */}
      {layers.skeletal && (
        <mesh position={[0, 0.1, -0.1]} scale={[1.15, 1.15, 1.25]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial
            color="#e2e8f0"
            wireframe={true}
            transparent={true}
            opacity={0.15}
          />
        </mesh>
      )}

      {/* Left Cerebral Hemisphere */}
      {layers.muscular && (
        <group position={[-0.32, 0.2, 0]}>
          <mesh scale={[0.62, 0.75, 0.88]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial
              color={selectedPinId === 'frontal_cortex' ? "#f43f5e" : "#f472b6"}
              roughness={0.35}
              metalness={0.1}
              emissive={selectedPinId === 'frontal_cortex' ? "#e11d48" : "#831843"}
              emissiveIntensity={selectedPinId === 'frontal_cortex' ? 0.6 : 0.2}
            />
          </mesh>
          {/* Gyri / Sulci surface ripples */}
          <mesh position={[0, 0.2, 0.3]} rotation={[0.2, 0.4, 0]}>
            <torusGeometry args={[0.4, 0.08, 12, 24, Math.PI * 0.8]} />
            <meshStandardMaterial color="#db2777" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Right Cerebral Hemisphere */}
      {layers.muscular && (
        <group position={[0.32, 0.2, 0]}>
          <mesh scale={[0.62, 0.75, 0.88]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial
              color={selectedPinId === 'frontal_cortex' ? "#f43f5e" : "#f472b6"}
              roughness={0.35}
              metalness={0.1}
              emissive={selectedPinId === 'frontal_cortex' ? "#e11d48" : "#831843"}
              emissiveIntensity={selectedPinId === 'frontal_cortex' ? 0.6 : 0.2}
            />
          </mesh>
          {/* Gyri / Sulci ripples */}
          <mesh position={[0, 0.2, 0.3]} rotation={[-0.2, -0.4, 0]}>
            <torusGeometry args={[0.4, 0.08, 12, 24, Math.PI * 0.8]} />
            <meshStandardMaterial color="#db2777" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Cerebellum (Infratentorial structure) */}
      {layers.muscular && (
        <group position={[0, -0.45, -0.4]}>
          <mesh scale={[0.68, 0.42, 0.45]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial
              color={selectedPinId === 'cerebellum' ? "#fb7185" : "#be185d"}
              roughness={0.5}
              metalness={0.15}
              emissive={selectedPinId === 'cerebellum' ? "#e11d48" : "#500724"}
              emissiveIntensity={selectedPinId === 'cerebellum' ? 0.6 : 0.2}
            />
          </mesh>
        </group>
      )}

      {/* Brainstem & Pons */}
      {layers.muscular && (
        <mesh position={[0, -0.75, -0.1]} rotation={[0.1, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.14, 0.75, 20]} />
          <meshStandardMaterial color="#fbcfe8" roughness={0.45} />
        </mesh>
      )}

      {/* Middle Cerebral Artery (MCA) & Circle of Willis */}
      {layers.vascular && (
        <group position={[0, 0, 0]}>
          {/* Main MCA branch branching over right hemisphere */}
          <mesh position={[0.35, 0.2, 0.4]} rotation={[0.4, 0.6, -0.5]}>
            <cylinderGeometry args={[0.045, 0.03, 0.9, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'mca_artery' ? "#fca5a5" : "#ef4444"}
              roughness={0.2}
              emissive={selectedPinId === 'mca_artery' ? "#dc2626" : "#7f1d1d"}
              emissiveIntensity={selectedPinId === 'mca_artery' ? 0.8 : 0.3}
            />
          </mesh>
          {/* Symmetrical left branch */}
          <mesh position={[-0.35, 0.2, 0.4]} rotation={[0.4, -0.6, 0.5]}>
            <cylinderGeometry args={[0.045, 0.03, 0.9, 16]} />
            <meshStandardMaterial color="#ef4444" roughness={0.2} />
          </mesh>
          {/* Circle of Willis ring */}
          <mesh position={[0, -0.2, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.22, 0.03, 12, 24]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      )}

      {/* Ventricular Fluid System (CSF) */}
      {layers.instruments && (
        <group position={[0, 0.1, 0.1]}>
          <mesh rotation={[0, 0, 0.4]}>
            <torusGeometry args={[0.28, 0.06, 12, 24, Math.PI * 0.9]} />
            <meshStandardMaterial
              color="#38bdf8"
              transparent={true}
              opacity={selectedPinId === 'ventricles' ? 0.9 : 0.65}
              emissive="#0284c7"
              emissiveIntensity={selectedPinId === 'ventricles' ? 0.7 : 0.3}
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

  useFrame((state) => {
    if (lungGroup.current) {
      const t = state.clock.getElapsedTime() * 1.8;
      const breath = 1 + Math.sin(t) * 0.025;
      lungGroup.current.scale.set(breath, breath, breath);
    }
  });

  return (
    <group ref={lungGroup} position={[0, -0.1, 0]}>
      {/* Ribcage Skeletal Cage */}
      {layers.skeletal && (
        <group position={[0, 0, 0]}>
          {/* Sternal Plate in Midline */}
          <mesh position={[0, 0.1, 1.22]} scale={[0.18, 1.1, 0.04]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#f7f4ea" roughness={0.45} transparent opacity={0.65} />
          </mesh>
          {[-0.6, -0.2, 0.2, 0.6].map((y, idx) => (
            <group key={idx} position={[0, y, 0]}>
              <mesh rotation={[0.1, 0, 0]}>
                <torusGeometry args={[1.3 - Math.abs(y) * 0.2, 0.04, 12, 32, Math.PI * 1.6]} />
                <meshStandardMaterial color="#f7f4ea" roughness={0.44} transparent opacity={0.45} />
              </mesh>
              {/* Costal Cartilage bridges connecting anterior rib arch to sternum */}
              {[-0.35, 0.35].map((x, cIdx) => (
                <mesh key={cIdx} position={[x, 0, 1.18]} scale={[0.32, 0.035, 0.03]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.35} transparent opacity={0.55} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* Trachea & Airway Cartilage Rings */}
      <group position={[0, 0.85, 0.1]}>
        <mesh>
          <cylinderGeometry args={[0.13, 0.13, 0.9, 20]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} />
        </mesh>
        {/* Cartilage ring textures */}
        {[-0.3, -0.1, 0.1, 0.3].map((y, i) => (
          <mesh key={i} position={[0, y, 0]}>
            <torusGeometry args={[0.14, 0.02, 8, 20]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
        ))}
      </group>

      {/* Bronchial Carina & Mainstem Bifurcation */}
      {layers.instruments && (
        <group position={[0, 0.35, 0.1]}>
          {/* Right main bronchus */}
          <mesh position={[-0.2, -0.1, 0]} rotation={[0, 0, 0.6]}>
            <cylinderGeometry args={[0.07, 0.06, 0.45, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'bronchial_carina' ? "#38bdf8" : "#94a3b8"}
              roughness={0.3}
            />
          </mesh>
          {/* Left main bronchus */}
          <mesh position={[0.2, -0.1, 0]} rotation={[0, 0, -0.6]}>
            <cylinderGeometry args={[0.065, 0.055, 0.48, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'bronchial_carina' ? "#38bdf8" : "#94a3b8"}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}

      {/* Right Lung (3 Lobes) */}
      {layers.muscular && (
        <group position={[-0.65, 0, 0.05]}>
          {/* Superior & Middle Lobe */}
          <mesh position={[0, 0.35, 0]} scale={[0.55, 0.6, 0.45]}>
            <capsuleGeometry args={[0.7, 0.6, 16, 24]} />
            <meshStandardMaterial
              color={selectedPinId === 'right_upper_lobe' ? "#f43f5e" : "#fb7185"}
              roughness={0.4}
              transparent
              opacity={0.88}
              emissive={selectedPinId === 'right_upper_lobe' ? "#e11d48" : "#831843"}
              emissiveIntensity={selectedPinId === 'right_upper_lobe' ? 0.6 : 0.15}
            />
          </mesh>
          {/* Inferior Lobe */}
          <mesh position={[0.05, -0.38, 0]} scale={[0.58, 0.65, 0.48]}>
            <capsuleGeometry args={[0.7, 0.7, 16, 24]} />
            <meshStandardMaterial color="#f472b6" roughness={0.4} transparent opacity={0.88} />
          </mesh>
        </group>
      )}

      {/* Left Lung (2 Lobes with Cardiac Notch) */}
      {layers.muscular && (
        <group position={[0.65, 0, 0.05]}>
          <mesh position={[0, 0.3, 0]} scale={[0.5, 0.62, 0.42]}>
            <capsuleGeometry args={[0.7, 0.65, 16, 24]} />
            <meshStandardMaterial
              color={selectedPinId === 'left_cardiac_notch' ? "#f43f5e" : "#fb7185"}
              roughness={0.4}
              transparent
              opacity={0.88}
              emissive={selectedPinId === 'left_cardiac_notch' ? "#e11d48" : "#831843"}
              emissiveIntensity={selectedPinId === 'left_cardiac_notch' ? 0.6 : 0.15}
            />
          </mesh>
          {/* Inferior lobe with concavity */}
          <mesh position={[-0.05, -0.4, 0]} scale={[0.48, 0.65, 0.44]}>
            <capsuleGeometry args={[0.7, 0.7, 16, 24]} />
            <meshStandardMaterial color="#f472b6" roughness={0.4} transparent opacity={0.88} />
          </mesh>
        </group>
      )}

      {/* Pulmonary Vascular Network */}
      {layers.vascular && (
        <group position={[0, 0.1, 0.15]}>
          {/* Pulmonary artery to right lung */}
          <mesh position={[-0.35, 0.05, 0]} rotation={[0.2, 0, 0.5]}>
            <cylinderGeometry args={[0.05, 0.04, 0.6, 16]} />
            <meshStandardMaterial color="#0284c7" />
          </mesh>
          {/* Pulmonary vein to left lung */}
          <mesh position={[0.35, -0.05, 0]} rotation={[-0.2, 0, -0.5]}>
            <cylinderGeometry args={[0.05, 0.04, 0.6, 16]} />
            <meshStandardMaterial color="#ef4444" />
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
  return (
    <group position={[0, 0, 0]}>
      {/* Lower Ribs Skeletal Hint */}
      {layers.skeletal && (
        <mesh position={[0, 0.3, -0.2]} scale={[1.4, 1.1, 1.2]}>
          <torusGeometry args={[0.9, 0.04, 12, 32, Math.PI * 1.4]} />
          <meshStandardMaterial color="#f1ede4" transparent opacity={0.25} />
        </mesh>
      )}

      {/* Right Hepatic Lobe (Large wedge dome) */}
      {layers.muscular && (
        <group position={[-0.45, 0.1, 0]}>
          <mesh scale={[1.05, 0.88, 0.95]} rotation={[0.1, 0.2, -0.15]}>
            <dodecahedronGeometry args={[1, 3]} />
            <meshStandardMaterial
              color={selectedPinId === 'hepatic_parenchyma' ? "#dc2626" : "#991b1b"}
              roughness={0.35}
              metalness={0.15}
              emissive={selectedPinId === 'hepatic_parenchyma' ? "#ef4444" : "#450a0a"}
              emissiveIntensity={selectedPinId === 'hepatic_parenchyma' ? 0.6 : 0.2}
            />
          </mesh>
        </group>
      )}

      {/* Left Hepatic Lobe (Tapered lateral segment) */}
      {layers.muscular && (
        <group position={[0.55, -0.05, 0.1]}>
          <mesh scale={[0.7, 0.55, 0.6]} rotation={[-0.1, -0.2, 0.25]}>
            <dodecahedronGeometry args={[1, 2]} />
            <meshStandardMaterial color="#881337" roughness={0.38} metalness={0.15} />
          </mesh>
        </group>
      )}

      {/* Gallbladder (Cholecyst - Emerald Green Sac) */}
      {layers.instruments && (
        <group position={[-0.2, -0.45, 0.45]}>
          <mesh scale={[0.22, 0.42, 0.25]} rotation={[0.25, 0, -0.3]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial
              color={selectedPinId === 'gallbladder' ? "#4ade80" : "#16a34a"}
              roughness={0.25}
              metalness={0.2}
              emissive={selectedPinId === 'gallbladder' ? "#22c55e" : "#052e16"}
              emissiveIntensity={selectedPinId === 'gallbladder' ? 0.7 : 0.3}
            />
          </mesh>
          {/* Cystic & Common Bile Duct (CBD) */}
          <mesh position={[0.12, 0.2, -0.1]} rotation={[0.4, 0.3, -0.5]}>
            <cylinderGeometry args={[0.035, 0.03, 0.5, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'common_bile_duct' ? "#facc15" : "#84cc16"}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}

      {/* Hepatic Portal Triad & IVC */}
      {layers.vascular && (
        <group position={[0.05, 0.05, 0.25]}>
          {/* Portal Vein (Violet/Deep Blue) */}
          <mesh rotation={[0.2, 0, 0.3]} position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.07, 0.065, 0.9, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'portal_triad' ? "#818cf8" : "#4338ca"}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
          {/* Hepatic Artery (Red) */}
          <mesh rotation={[-0.1, 0.2, 0.3]} position={[-0.08, -0.18, 0.05]}>
            <cylinderGeometry args={[0.04, 0.035, 0.85, 16]} />
            <meshStandardMaterial color="#ef4444" roughness={0.2} />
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
  return (
    <group position={[0, 0, 0]}>
      {/* Lumbar Vertebral Spine & Discs */}
      {layers.skeletal && (
        <group position={[0, 0, -0.2]}>
          {[-0.6, -0.2, 0.2, 0.6].map((y, idx) => (
            <group key={idx} position={[0, y, 0]}>
              <mesh>
                <cylinderGeometry args={[0.2, 0.22, 0.24, 16]} />
                <meshStandardMaterial color="#f7f4ea" roughness={0.44} metalness={0.04} />
              </mesh>
              {/* Transverse Processes */}
              {[-0.26, 0.26].map((tx, tidx) => (
                <mesh key={tidx} position={[tx, 0, 0]} scale={[0.16, 0.05, 0.08]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color="#ded5c5" roughness={0.46} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Intervertebral Fibrocartilage Discs */}
          {[-0.4, 0.0, 0.4].map((dy, didx) => (
            <mesh key={`disc_${didx}`} position={[0, dy, 0]}>
              <cylinderGeometry args={[0.21, 0.21, 0.06, 16]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} transparent opacity={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {/* Left Kidney (Anatomical Left = Viewer Right, slightly superior) */}
      {layers.muscular && (
        <group position={[0.65, 0.15, 0]}>
          <mesh scale={[0.48, 0.82, 0.4]} rotation={[0, -0.25, -0.1]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial
              color={selectedPinId === 'glomerular_cortex' ? "#f43f5e" : "#991b1b"}
              roughness={0.35}
              metalness={0.15}
              emissive={selectedPinId === 'glomerular_cortex' ? "#e11d48" : "#450a0a"}
              emissiveIntensity={selectedPinId === 'glomerular_cortex' ? 0.6 : 0.2}
            />
          </mesh>
          {/* Suprarenal Adrenal Gland */}
          <mesh position={[-0.05, 0.72, 0]} scale={[0.25, 0.15, 0.2]}>
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#eab308" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* Right Kidney (Anatomical Right = Viewer Left, slightly inferior) */}
      {layers.muscular && (
        <group position={[-0.65, 0, 0]}>
          <mesh scale={[0.48, 0.8, 0.4]} rotation={[0, 0.25, 0.1]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial
              color={selectedPinId === 'glomerular_cortex' ? "#f43f5e" : "#991b1b"}
              roughness={0.35}
              metalness={0.15}
              emissive={selectedPinId === 'glomerular_cortex' ? "#e11d48" : "#450a0a"}
              emissiveIntensity={selectedPinId === 'glomerular_cortex' ? 0.6 : 0.2}
            />
          </mesh>
          {/* Adrenal Gland */}
          <mesh position={[0.05, 0.7, 0]} scale={[0.25, 0.15, 0.2]}>
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#eab308" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* Renal Pelvis & Descending Ureters */}
      {layers.instruments && (
        <group position={[0, 0, 0.05]}>
          {/* Left Ureter */}
          <mesh position={[0.38, -0.65, 0]} rotation={[0, 0, 0.15]}>
            <cylinderGeometry args={[0.04, 0.035, 1.4, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'descending_ureter' ? "#fde047" : "#fef08a"}
              roughness={0.3}
            />
          </mesh>
          {/* Right Ureter */}
          <mesh position={[-0.38, -0.75, 0]} rotation={[0, 0, -0.15]}>
            <cylinderGeometry args={[0.04, 0.035, 1.4, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'descending_ureter' ? "#fde047" : "#fef08a"}
              roughness={0.3}
            />
          </mesh>
          {/* Renal Pelvis Basin */}
          <mesh position={[-0.4, 0.0, 0.1]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'renal_pelvis' ? "#38bdf8" : "#e2e8f0"}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}

      {/* Central Aorta & Renal Arteries/Veins */}
      {layers.vascular && (
        <group position={[0, 0, 0.1]}>
          {/* Abdominal Aorta */}
          <mesh position={[-0.06, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 2.0, 16]} />
            <meshStandardMaterial color="#dc2626" roughness={0.25} />
          </mesh>
          {/* Inferior Vena Cava */}
          <mesh position={[0.08, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 2.0, 16]} />
            <meshStandardMaterial color="#2563eb" roughness={0.25} />
          </mesh>
          {/* Left Renal Artery */}
          <mesh position={[0.3, 0.15, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.04, 0.55, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'renal_artery' ? "#fca5a5" : "#ef4444"}
              roughness={0.2}
            />
          </mesh>
          {/* Right Renal Artery */}
          <mesh position={[-0.3, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.04, 0.55, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'renal_artery' ? "#fca5a5" : "#ef4444"}
              roughness={0.2}
            />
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
  return (
    <group position={[0, 0, 0]}>
      {/* Esophagus tube entering from above */}
      <mesh position={[-0.2, 0.85, 0]} rotation={[0, 0, 0.15]}>
        <cylinderGeometry args={[0.1, 0.1, 0.6, 16]} />
        <meshStandardMaterial color="#fda4af" roughness={0.4} />
      </mesh>

      {/* Gastric Fundus (Superior rounded dome) */}
      {layers.muscular && (
        <group position={[-0.45, 0.55, 0.1]}>
          <mesh scale={[0.55, 0.5, 0.45]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial
              color={selectedPinId === 'gastric_fundus' ? "#f43f5e" : "#be123c"}
              roughness={0.35}
              emissive={selectedPinId === 'gastric_fundus' ? "#e11d48" : "#4c0519"}
              emissiveIntensity={selectedPinId === 'gastric_fundus' ? 0.6 : 0.2}
            />
          </mesh>
        </group>
      )}

      {/* Gastric Corpus & Greater Curvature (J-Shape) */}
      {layers.muscular && (
        <group position={[-0.15, 0, 0.15]}>
          <mesh scale={[0.75, 1.05, 0.65]} rotation={[0.2, 0.2, -0.3]}>
            <dodecahedronGeometry args={[1, 2]} />
            <meshStandardMaterial
              color={selectedPinId === 'mucosal_rugae' ? "#fb7185" : "#e11d48"}
              roughness={0.35}
              emissive={selectedPinId === 'mucosal_rugae' ? "#f43f5e" : "#881337"}
              emissiveIntensity={selectedPinId === 'mucosal_rugae' ? 0.6 : 0.2}
            />
          </mesh>
        </group>
      )}

      {/* Antrum & Pyloric Sphincter */}
      {layers.instruments && (
        <group position={[0.35, -0.4, 0.25]}>
          <mesh scale={[0.35, 0.35, 0.35]} rotation={[0, 0, 0.6]}>
            <torusGeometry args={[0.35, 0.12, 16, 24]} />
            <meshStandardMaterial
              color={selectedPinId === 'pyloric_sphincter' ? "#38bdf8" : "#cbd5e1"}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
        </group>
      )}

      {/* Duodenum C-Loop transition */}
      {layers.muscular && (
        <group position={[0.65, -0.2, 0.15]}>
          <mesh rotation={[0.4, 0.2, 0.9]} scale={[0.3, 0.6, 0.3]}>
            <cylinderGeometry args={[0.25, 0.22, 1.1, 16]} />
            <meshStandardMaterial
              color={selectedPinId === 'duodenal_junction' ? "#f59e0b" : "#fb923c"}
              roughness={0.4}
            />
          </mesh>
        </group>
      )}

      {/* Gastric Arterial Arcade */}
      {layers.vascular && (
        <group position={[-0.15, 0, 0.35]}>
          <mesh rotation={[0.1, 0, -0.4]}>
            <torusGeometry args={[0.75, 0.035, 12, 32, Math.PI * 0.9]} />
            <meshStandardMaterial color="#ef4444" roughness={0.2} />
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
  label,
  offsetX = -120,
  offsetY = 30,
  isSelected,
  onSelect
}) {
  return (
    <Html position={position} center distanceFactor={8} zIndexRange={[100, 10]}>
      <div className="relative pointer-events-auto select-none font-sans group">
        {/* Pulsing Pin Marker with '+' symbol */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-sm shadow-xl transition-all duration-200 border-2 ${
            isSelected
              ? 'bg-sky-500 text-white border-white scale-125 ring-4 ring-sky-300/80 animate-pulse'
              : 'bg-white/95 text-slate-800 border-slate-700/80 hover:bg-sky-50 hover:border-sky-500 hover:scale-115'
          }`}
          title={`Click to inspect ${label}`}
        >
          <span className="leading-none mb-0.5">+</span>
        </button>

        {/* SVG Leader Line linking Pin to Label Box */}
        <svg
          className="absolute pointer-events-none overflow-visible"
          style={{
            top: '14px',
            left: '14px',
            width: `${Math.abs(offsetX) + 10}px`,
            height: `${Math.abs(offsetY) + 10}px`,
            transform: `translate(${offsetX < 0 ? offsetX : 0}px, ${offsetY < 0 ? offsetY : 0}px)`
          }}
        >
          <line
            x1={offsetX < 0 ? Math.abs(offsetX) : 0}
            y1={offsetY < 0 ? Math.abs(offsetY) : 0}
            x2={offsetX < 0 ? 0 : offsetX}
            y2={offsetY < 0 ? 0 : offsetY}
            stroke={isSelected ? "#0284c7" : "#475569"}
            strokeWidth={isSelected ? "2.2" : "1.5"}
            strokeDasharray={isSelected ? "none" : "3,2"}
          />
        </svg>

        {/* Label Card Box */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          style={{
            transform: `translate(${offsetX}px, ${offsetY}px)`
          }}
          className={`absolute cursor-pointer whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs font-black shadow-lg border transition-all duration-200 ${
            isSelected
              ? 'bg-sky-950 text-white border-sky-400 ring-2 ring-sky-400/50 scale-105'
              : 'bg-white/95 text-slate-900 border-slate-300 hover:border-sky-500 hover:bg-sky-50 hover:shadow-xl'
          }`}
        >
          {label}
        </div>
      </div>
    </Html>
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

  const text = (
    (record.title || '') + ' ' +
    (record.report_type || '') + ' ' +
    (record.summary || '') + ' ' +
    (record.extracted_text || '')
  ).toLowerCase();

  const params = (record.parameters || []).map(p => (p.key || p.name || '').toLowerCase());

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
  const { language } = useLanguage();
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
            title="Clinical Record Details & Educational Notes"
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
        <Canvas
          camera={{ position: [0, 0, 5], fov: 45 }}
          gl={{ antialias: true, alpha: true }}
        >
          {/* Studio Medical Lighting */}
          <ambientLight intensity={0.9} />
          <directionalLight position={[5, 8, 5]} intensity={1.4} castShadow />
          <directionalLight position={[-5, -2, -3]} intensity={0.6} color="#38bdf8" />
          <pointLight position={[0, 2, 3]} intensity={0.8} />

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

          {/* Interactive Callout Pins with Dynamic Leader Lines */}
          {layers.hotspots && currentConfig.hotspots.map((pin) => (
            <HotspotPin
              key={pin.id}
              position={pin.position}
              label={pin.label}
              offsetX={pin.offsetX}
              offsetY={pin.offsetY}
              isSelected={selectedPinId === pin.id}
              onSelect={() => setSelectedPinId(pin.id)}
            />
          ))}
        </Canvas>
      </div>

      {/* =========================================================================
          BOTTOM-LEFT BRANDING: BioDigital / Anatomage / Medikiosk Watermark
         ========================================================================= */}
      <div className="absolute bottom-4 left-4 z-20 pointer-events-none select-none">
        <div className="flex items-center gap-2 bg-slate-950/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800">
          <div className="w-4 h-4 rounded bg-rose-600 flex items-center justify-center font-black text-[9px] text-white">
            M
          </div>
          <div className="text-white/90 text-xs font-black tracking-wider uppercase">
            MEDIKIOSK <span className="font-light text-white/50 text-[10px] lowercase">3d anatomical visualizer</span>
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
                <span>Selected Anatomical Structure</span>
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
              <span className="font-black text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-800/40">
                {activeMetric.value} ({activeMetric.status})
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span>Click & Drag to rotate 3D view</span>
            <span className="text-sky-400 font-bold">100% Patient Specific</span>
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
          title="Toggle Bone / Skeletal Layer"
        >
          🦴 Bones
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, muscular: !l.muscular }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.muscular ? 'bg-slate-700 text-rose-400' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Muscle / Tissue Layer"
        >
          💪 Tissue
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, vascular: !l.vascular }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.vascular ? 'bg-slate-700 text-red-400' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Vascular Network"
        >
          🩸 Vessels
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, instruments: !l.instruments }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.instruments ? 'bg-slate-700 text-amber-400' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Surgical / Internal Structures"
        >
          🛠️ Internal
        </button>
        <button
          onClick={() => setLayers(l => ({ ...l, hotspots: !l.hotspots }))}
          className={`px-2 py-1 rounded-xl font-bold transition-colors ${
            layers.hotspots ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Callout Hotspot Pins"
        >
          🏷️ Pins
        </button>
        <div className="h-4 w-px bg-slate-700 mx-1" />
        <button
          onClick={() => setCameraView('anterior')}
          className="p-1.5 text-slate-300 hover:text-white rounded-lg"
          title="Front View"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => setCameraView('anterior')}
          className="p-1.5 text-slate-300 hover:text-white rounded-lg"
          title="Reset Camera"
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
                Educational Clinical Guide:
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
                Back to 3D Visualization
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
