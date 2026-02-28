import { useFrame } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import { useRef } from "react"
import * as THREE from "three"
import OrbitRing from "../components/OrbitRing"
import TrackingOrbitRing from "../components/TrackingOrbitRing"
import Moon from "./Moon"

const EARTH_SCALE = .015
const ORBIT_RADIUS = 200

// const JUPITER_SCALE = 0.005
// const ORBIT_RADIUS = 150

// const { scene } = useGLTF("/textures/jupiter.glb")

function getMoonOrbitRadius(earthScene) {
  const box = new THREE.Box3().setFromObject(earthScene)
  const size = new THREE.Vector3()
  box.getSize(size)
  const nativeRadius = Math.max(size.x, size.y, size.z) / 2
  return nativeRadius * EARTH_SCALE * 10
}

export default function Earth({ setTarget }) {
  const { scene } = useGLTF("/textures/Earth by NASA.glb")
  const earthRef = useRef()
  const earthPosition = useRef(new THREE.Vector3())
  const angle = useRef(0)

  const moonOrbitRadius = useRef(null)
  if (moonOrbitRadius.current === null) {
    moonOrbitRadius.current = getMoonOrbitRadius(scene)
  }

  scene.traverse((child) => {
    if (child.isMesh) {
      if (child.material?.isMeshBasicMaterial) {
        child.material = new THREE.MeshStandardMaterial({
          map: child.material.map,
          roughness: 0.8,
          metalness: 0.1,
        })
      } else if (child.material?.isMeshStandardMaterial) {
        child.material.roughness = 0.8
        child.material.metalness = 0.1
        child.material.needsUpdate = true
      }
      child.castShadow = true
      child.receiveShadow = true
    }
  })

  useFrame((_, delta) => {
    angle.current += delta * 0.05
    if (earthRef.current) {
      earthRef.current.position.x = Math.cos(angle.current) * ORBIT_RADIUS
      earthRef.current.position.z = Math.sin(angle.current) * ORBIT_RADIUS
      earthRef.current.rotation.y += delta * 0.2
      earthPosition.current.copy(earthRef.current.position)
    }
  })

  return (
    <>
      <OrbitRing radius={ORBIT_RADIUS} color="#ffffff" opacity={0.1} />
      <primitive
        object={scene}
        ref={earthRef}
        scale={[EARTH_SCALE, EARTH_SCALE, EARTH_SCALE]}
        position={[ORBIT_RADIUS, 0, 0]}
        onClick={(e) => { e.stopPropagation(); setTarget(earthPosition.current) }}
      />
      <TrackingOrbitRing
        parentPosition={earthPosition}
        radius={moonOrbitRadius.current}
        color="#aaaacc"
        opacity={0.35}
      />
      <Moon
        earthPosition={earthPosition}
        orbitRadius={moonOrbitRadius.current}
        setTarget={setTarget}
      />
    </>
  )
}