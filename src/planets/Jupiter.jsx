import { useFrame } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import { useRef, useMemo } from "react"
import * as THREE from "three"
import OrbitRing from "../components/OrbitRing"

const JUPITER_SCALE = 15.0005
const ORBIT_RADIUS = 1250    // ✅ Bigger than Earth
const ORBIT_SPEED = 0.02      // Slower than Earth (realistic)

export default function Jupiter({ setTarget }) {
  const { scene } = useGLTF("/textures/jupiter.glb")

  const groupRef = useRef()
  const jupiterPosition = useRef(new THREE.Vector3())

  // ✅ Start at different orbital position
  const angle = useRef(Math.PI / 3)

  const centeredScene = useMemo(() => {
    const cloned = scene.clone(true)

    const box = new THREE.Box3().setFromObject(cloned)
    const center = new THREE.Vector3()
    box.getCenter(center)
    cloned.position.sub(center)

    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true

        if (child.material?.isMeshBasicMaterial) {
          child.material = new THREE.MeshStandardMaterial({
            map: child.material.map,
            roughness: 0.8,
            metalness: 0.1,
          })
        }
      }
    })

    return cloned
  }, [scene])

  useFrame((_, delta) => {
    angle.current += delta * ORBIT_SPEED

    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(angle.current) * ORBIT_RADIUS,
        0,
        Math.sin(angle.current) * ORBIT_RADIUS
      )

      groupRef.current.rotation.y += delta * 0.2

      jupiterPosition.current.copy(groupRef.current.position)
    }
  })

  return (
    <>
      <OrbitRing radius={ORBIT_RADIUS} color="#ffffff" opacity={0.1} />

      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation()
          setTarget(jupiterPosition.current)
        }}
      >
        <primitive
          object={centeredScene}
          scale={[JUPITER_SCALE, JUPITER_SCALE, JUPITER_SCALE]}
        />
      </group>
    </>
  )
}

useGLTF.preload("/textures/jupiter.glb")

