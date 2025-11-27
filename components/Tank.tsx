import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export const Tank: React.FC = () => {
  const tankRef = useRef<THREE.Mesh>(null);

  // Gentle swaying of the water volume/tank
  useFrame((state) => {
    if (tankRef.current) {
      tankRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.01;
    }
  });

  return (
    <group>
      {/* The Glass Walls */}
      <RoundedBox args={[8, 5, 4]} radius={0.1} smoothness={4} position={[0, 0, 0]}>
        <MeshTransmissionMaterial
          backside
          samples={4}
          thickness={0.5}
          roughness={0.05}
          ior={1.5}
          transmission={0.95}
          clearcoat={1}
          attenuationDistance={5}
          attenuationColor="#ffffff"
          color="#a5f3fc" // Light cyan tint
        />
      </RoundedBox>

      {/* Water Volume (Inner subtle fog/volume) */}
      <RoundedBox args={[7.8, 4.8, 3.8]} radius={0.05} position={[0, -0.05, 0]}>
         <meshPhysicalMaterial 
            color="#bae6fd" 
            transparent 
            opacity={0.15} 
            roughness={0.1} 
            metalness={0.1}
            side={THREE.BackSide} // Render on the inside
         />
      </RoundedBox>
      
      {/* Tank Floor Decor (Sand/Stones representation) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.4, 0]}>
        <planeGeometry args={[7.5, 3.5]} />
        <meshStandardMaterial color="#f0f9ff" roughness={0.8} />
      </mesh>
    </group>
  );
};
