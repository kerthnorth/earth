import { useGLTF } from "@react-three/drei"
import { useMemo, useEffect } from "react"
import * as THREE from "three"

const SCALE = 1000000
const STAR_SIZE = 0.6

export default function StarSphere() {
  const { scene } = useGLTF("/textures/need_some_space.glb")

  useEffect(() => {
    console.log("=== StarSphere GLB contents ===")
    scene.traverse((child) => {
      console.log("Node:", child.type, child.name)
    })
  }, [scene])

 const starPoints = useMemo(() => {
  let found = null

  scene.traverse((child) => {
    if (child.isPoints && !found) {
      found = child
    }
  })

  if (!found) {
    console.warn("❌ No Points object found in GLB")
    return null
  }

  const points = found.clone()

  // ✅ 🧠 FIX: center geometry, NOT object position
  if (points.geometry) {
    points.geometry = points.geometry.clone()
    points.geometry.center()
  }

  // ✅ Now scaling won't shift anything
  points.scale.set(SCALE, SCALE, SCALE)

  // 🌟 Material fixes
  if (points.material) {
    points.material = points.material.clone()
    points.material.depthWrite = false
    points.material.depthTest = true
    points.material.transparent = true

    if (points.material.size !== undefined) {
      points.material.size = STAR_SIZE
    }
  }

  return points
}, [scene])

  if (!starPoints) return null

  return <primitive object={starPoints} />
}

useGLTF.preload("/textures/need_some_space.glb")