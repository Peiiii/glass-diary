import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Image, Text } from '@react-three/drei';
import { useSpring, animated } from '@react-spring/three';
import * as THREE from 'three';
import { DiaryEntry, FloatingPhotoProps } from '../types';

export const FloatingPhoto: React.FC<FloatingPhotoProps> = ({ entry, onClick }) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHover] = useState(false);

  // Random oscillation params
  const speed = useRef(0.2 + Math.random() * 0.3);
  const offset = useRef(Math.random() * 100);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Bobbing motion (y-axis)
      meshRef.current.position.y = entry.position[1] + Math.sin(state.clock.elapsedTime * speed.current + offset.current) * 0.2;
      // Slight rotation drift
      meshRef.current.rotation.y = entry.rotation[1] + Math.sin(state.clock.elapsedTime * 0.1 + offset.current) * 0.05;
    }
  });

  const { scale } = useSpring({
    scale: hovered ? 1.2 : 1,
    config: { tension: 300, friction: 10 }
  });

  return (
    <animated.group
      ref={meshRef}
      position={entry.position}
      rotation={entry.rotation}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onClick(entry);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
        setHover(true);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHover(false);
      }}
    >
      {/* Polaroid Frame */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[1.2, 1.5, 0.05]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>

      {/* The Photo */}
      <Image 
        url={entry.imageUrl} 
        position={[0, 0.15, 0.03]} 
        scale={[1, 1]} 
        transparent 
        opacity={hovered ? 1 : 0.9}
      />
      
      {/* Title Text */}
      <Text
        position={[0, -0.5, 0.04]}
        fontSize={0.08}
        color="#334155"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
      >
        {entry.title.length > 15 ? entry.title.substring(0, 15) + '...' : entry.title}
      </Text>
    </animated.group>
  );
};
