import { useFrame } from "@react-three/fiber"
import { useFBX, useTexture } from "@react-three/drei"
import { useRef, useMemo } from "react"
import * as THREE from "three"

const SUN_POSITION = new THREE.Vector3(0, 0, 0)

function SunMesh({ setTarget, scale = 5 }) {
  const fbx = useFBX("/textures/UnstableStar.fbx")
  const texture = useTexture("/textures/suncyl1.jpg")

  const groupRef = useRef()
  const meshRef = useRef()

  // Prepare model once
  const preparedModel = useMemo(() => {
    const cloned = fbx.clone(true)

    cloned.traverse((child) => {
      if (!child.isMesh) return

      child.castShadow = false
      child.receiveShadow = false

      child.material = new THREE.MeshStandardMaterial({
        map: texture,
        emissive: new THREE.Color(0xffaa00),
        emissiveMap: texture,
        emissiveIntensity: 15,
        roughness: 1,
        metalness: 0,
      })

      if (child.material.map) {
        child.material.map.encoding = THREE.sRGBEncoding
        child.material.map.needsUpdate = true
      }
    })

    return cloned
  }, [fbx, texture])

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.04
    }
  })

  return (
    <group
      ref={groupRef}
      scale={[scale, scale, scale]}   // ✅ dynamic scale
      onClick={(e) => {
        e.stopPropagation()
        setTarget(SUN_POSITION)
      }}
    >
      <primitive object={preparedModel} ref={meshRef} />
    </group>
  )
}

export default function Sun({ setTarget, scale }) {
  return <SunMesh setTarget={setTarget} scale={scale} />
}