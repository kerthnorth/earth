import { useFrame } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import { useRef, useMemo } from "react"
import * as THREE from "three"
import OrbitRing from "../components/OrbitRing"

const ORBIT_RADIUS = 3800
const ORBIT_SPEED = 0.012
const SCALE = 0.15

function UranusModel({ setTarget }) {
  const { scene } = useGLTF("/textures/uranus.glb")

  const groupRef = useRef()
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

      const originalMaterial = child.material

      if (originalMaterial?.isMeshBasicMaterial) {
        const newMaterial = new THREE.MeshStandardMaterial({
          map: originalMaterial.map || null,
          color: originalMaterial.color || new THREE.Color(0xffaa00),
          roughness: 0.65,
          metalness: 0.05,
        })

        if (newMaterial.map) {
          newMaterial.map.encoding = THREE.sRGBEncoding
          newMaterial.map.needsUpdate = true
        }

        child.material = newMaterial
      } else if (originalMaterial?.isMeshStandardMaterial) {
        originalMaterial.roughness = 0.65
        originalMaterial.metalness = 0.05
        originalMaterial.needsUpdate = true
      }
    })

    return cloned
  }, [scene])

  useFrame((_, delta) => {
    angle.current += delta * ORBIT_SPEED * 0.05

    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(angle.current) * ORBIT_RADIUS,
        0,
        Math.sin(angle.current) * ORBIT_RADIUS
      )

      // Uranus axial tilt ≈ 98°
      groupRef.current.rotation.z = THREE.MathUtils.degToRad(98)

      position.current.copy(groupRef.current.position)
    }
  })

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation()
        setTarget(position.current)
      }}
    >
      <primitive object={centeredScene} scale={[SCALE, SCALE, SCALE]} />
    </group>
  )
}

export default function Uranus({ setTarget }) {
  return (
    <>
      <OrbitRing radius={ORBIT_RADIUS} color="#ffffff" opacity={0.1} />
      <UranusModel setTarget={setTarget} />
    </>
  )
}

useGLTF.preload("/textures/uranus.glb")

// import { useFrame } from "@react-three/fiber"
// import { useRef } from "react"
// import * as THREE from "three"
// import OrbitRing from "../components/OrbitRing"

// const ORBIT_RADIUS = 228
// const ORBIT_SPEED = 0.531
// const SCALE = 0.53

// function MarsMesh({ setTarget }) {
//   const meshRef = useRef()
//   const angle = useRef(Math.random() * Math.PI * 2)
//   const position = useRef(new THREE.Vector3())

//   useFrame((_, delta) => {
//     angle.current += delta * ORBIT_SPEED * 0.05
//     if (meshRef.current) {
//       meshRef.current.position.x = Math.cos(angle.current) * ORBIT_RADIUS
//       meshRef.current.position.z = Math.sin(angle.current) * ORBIT_RADIUS
//       meshRef.current.rotation.y += delta * 0.19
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
//       <meshStandardMaterial color="#c1440e" roughness={0.9} metalness={0.1} />
//     </mesh>
//     /* ─────────────────────────────────────────── */
//   )
// }

// export default function Mars({ setTarget }) {
//   return (
//     <>
//       <OrbitRing radius={ORBIT_RADIUS} color="#ffffff" opacity={0.1} />
//       <MarsMesh setTarget={setTarget} />
//     </>
//   )
// }