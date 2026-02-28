import { useFrame } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import { useRef } from "react"
import * as THREE from "three"

const MOON_SCALE = 0.937

export default function Moon({ earthPosition, orbitRadius, setTarget }) {
  const { scene } = useGLTF("/textures/animated_moon.glb")
  const moonRef = useRef()
  const angle = useRef(Math.random() * Math.PI * 2)
  const position = useRef(new THREE.Vector3())

  scene.traverse((child) => {
    if (child.isMesh) {
      if (child.material?.isMeshBasicMaterial) {
        child.material = new THREE.MeshStandardMaterial({
          map: child.material.map,
          roughness: 0.95,
          metalness: 0.0,
        })
      } else if (child.material?.isMeshStandardMaterial) {
        child.material.roughness = 0.95
        child.material.metalness = 0.0
        child.material.needsUpdate = true
      }
      child.castShadow = true
      child.receiveShadow = true
    }
  })

  useFrame((_, delta) => {
    angle.current += delta * 0.65
    if (moonRef.current && earthPosition.current) {
      moonRef.current.position.x = earthPosition.current.x + Math.cos(angle.current) * orbitRadius
      moonRef.current.position.z = earthPosition.current.z + Math.sin(angle.current) * orbitRadius
      moonRef.current.position.y = earthPosition.current.y
      moonRef.current.rotation.y = angle.current + Math.PI
      position.current.copy(moonRef.current.position)
    }
  })

  return (
    <primitive
      object={scene}
      ref={moonRef}
      scale={[MOON_SCALE, MOON_SCALE, MOON_SCALE]}
      onClick={(e) => { e.stopPropagation(); setTarget(position.current) }}
    />
  )
}