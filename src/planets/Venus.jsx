// import { useFrame } from "@react-three/fiber"
// import { useRef } from "react"
// import * as THREE from "three"
// import OrbitRing from "../components/OrbitRing"

// const ORBIT_RADIUS = 90
// const ORBIT_SPEED = 1.176
// const SCALE = 0.95

// function VenusMesh({ setTarget }) {
//   const meshRef = useRef()
//   const angle = useRef(Math.random() * Math.PI * 2)
//   const position = useRef(new THREE.Vector3())

//   useFrame((_, delta) => {
//     angle.current += delta * ORBIT_SPEED * 0.05
//     if (meshRef.current) {
//       meshRef.current.position.x = Math.cos(angle.current) * ORBIT_RADIUS
//       meshRef.current.position.z = Math.sin(angle.current) * ORBIT_RADIUS
//       meshRef.current.rotation.y -= delta * 0.004
//       position.current.copy(meshRef.current.position)
//     }
//   })

//   return (
//     /* ─── REPLACE THIS MESH WITH YOUR 3D MODEL ─── */
//     <mesh
//       ref={meshRef}
//       position={[ORBIT_RADIUS, 0, 0]}
//       onClick={(e) => { e.stopPropagation(); setTarget(position.current) }}
//     >
//       <sphereGeometry args={[SCALE, 32, 32]} />
//       <meshStandardMaterial color="#e8c47d" roughness={0.8} metalness={0.0} />
//     </mesh>
//     /* ─────────────────────────────────────────── */
//   )
// }

// export default function Venus({ setTarget }) {
//   return (
//     <>
//       <OrbitRing radius={ORBIT_RADIUS} color="#ffffff" opacity={0.1} />
//       <VenusMesh setTarget={setTarget} />
//     </>
//   )
// }

import { useFrame } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import { useRef, useMemo } from "react"
import * as THREE from "three"
import OrbitRing from "../components/OrbitRing"

/**
 * Scaled proportionally to Uranus:
 * Uranus: ORBIT_RADIUS = 1920, SCALE = 0.05
 * Mars ratios applied.
 */
const ORBIT_RADIUS = 170
const ORBIT_SPEED = 0.0776   // Faster than Uranus
const SCALE = 0.95
const ROTATION_SPEED = 0.6

function VenusModel({ setTarget }) {
  const { scene } = useGLTF("/textures/venus.glb")

  const orbitRef = useRef()
  const planetRef = useRef()

  const angle = useRef(Math.random() * Math.PI * 2)
  const position = useRef(new THREE.Vector3())

  const centeredScene = useMemo(() => {
    const cloned = scene.clone(true)

    const box = new THREE.Box3().setFromObject(cloned)
    const center = new THREE.Vector3()
    box.getCenter(center)
    cloned.position.sub(center)

    cloned.traverse((child) => {
      if (!child.isMesh) return

      child.castShadow = true
      child.receiveShadow = true

      const mat = child.material

      if (mat?.isMeshBasicMaterial) {
        const newMat = new THREE.MeshStandardMaterial({
          map: mat.map || null,
          color: mat.color || new THREE.Color(0xffffff),
          roughness: 0.8,
          metalness: 0.05,
        })

        if (newMat.map) {
          newMat.map.encoding = THREE.sRGBEncoding
          newMat.map.needsUpdate = true
        }

        child.material = newMat
      } else if (mat?.isMeshStandardMaterial) {
        mat.roughness = 0.8
        mat.metalness = 0.05
        mat.needsUpdate = true
      }
    })

    return cloned
  }, [scene])

  useFrame((_, delta) => {
    angle.current += delta * ORBIT_SPEED

    if (orbitRef.current) {
      orbitRef.current.position.set(
        Math.cos(angle.current) * ORBIT_RADIUS,
        0,
        Math.sin(angle.current) * ORBIT_RADIUS
      )

      position.current.copy(orbitRef.current.position)
    }

    // Planet self rotation
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * ROTATION_SPEED
    }
  })

  return (
    <group
      ref={orbitRef}
      onClick={(e) => {
        e.stopPropagation()
        setTarget(position.current)
      }}
    >
      <group ref={planetRef}>
        <primitive
          object={centeredScene}
          scale={[SCALE, SCALE, SCALE]}
        />
      </group>
    </group>
  )
}

export default function Venus({ setTarget }) {
  return (
    <>
      <OrbitRing radius={ORBIT_RADIUS} color="#ffffff" opacity={0.1} />
      <VenusModel setTarget={setTarget} />
    </>
  )
}

useGLTF.preload("/textures/venus.glb")