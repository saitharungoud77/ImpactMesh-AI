import { Float, MeshDistortMaterial } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Mesh } from 'three'

function Rings() {
  const outer = useRef<Mesh>(null)
  const inner = useRef<Mesh>(null)
  useFrame((_, dt) => {
    if (outer.current) outer.current.rotation.z += dt * 0.25
    if (inner.current) inner.current.rotation.x += dt * 0.4
  })
  return (
    <>
      <mesh ref={outer} rotation={[1.2, 0.2, 0]}>
        <torusGeometry args={[2.1, 0.012, 16, 160]} />
        <meshBasicMaterial color="#4F8BFF" />
      </mesh>
      <mesh ref={inner} rotation={[0.4, 1, 0]}>
        <torusGeometry args={[1.75, 0.01, 16, 160]} />
        <meshBasicMaterial color="#A78BFA" />
      </mesh>
    </>
  )
}

// The animated 3D "AI core" from the design: a distorted glowing sphere inside two orbit rings.
export function HeroCore() {
  return (
    <div className="h-[420px] w-full" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.6} />
        <pointLight position={[3, 3, 4]} intensity={40} color="#C9DAFF" />
        <pointLight position={[-4, -2, 2]} intensity={30} color="#8B5CF6" />
        <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.8}>
          <mesh>
            <icosahedronGeometry args={[1.2, 32]} />
            <MeshDistortMaterial color="#5B6BF0" emissive="#2A1666" roughness={0.15} metalness={0.3} distort={0.35} speed={2} />
          </mesh>
        </Float>
        <Rings />
      </Canvas>
    </div>
  )
}
