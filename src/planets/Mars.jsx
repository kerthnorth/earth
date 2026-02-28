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
const ORBIT_RADIUS = 252
const ORBIT_SPEED = 0.08   // Faster than Uranus
const SCALE = 0.125
const ROTATION_SPEED = 0.6

function MarsModel({ setTarget }) {
  const { scene } = useGLTF("/textures/mars.glb")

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

export default function Mars({ setTarget }) {
  return (
    <>
      <OrbitRing radius={ORBIT_RADIUS} color="#ffffff" opacity={0.1} />
      <MarsModel setTarget={setTarget} />
    </>
  )
}

useGLTF.preload("/textures/mars.glb")