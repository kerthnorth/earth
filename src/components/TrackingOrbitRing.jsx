import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import * as THREE from "three"

// Draws a ring centred on a moving body (e.g. the Moon's orbit around Earth).
// parentPosition is a ref containing a THREE.Vector3 updated each frame.
export default function TrackingOrbitRing({ parentPosition, radius, color = "#aaaacc", opacity = 0.35 }) {
  const ringRef = useRef()

  const points = []
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2
    points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
  }
  const geo = new THREE.BufferGeometry().setFromPoints(points)

  useFrame(() => {
    if (ringRef.current && parentPosition.current) {
      ringRef.current.position.copy(parentPosition.current)
    }
  })

  return (
    <line ref={ringRef} geometry={geo}>
      <lineBasicMaterial color={color} opacity={opacity} transparent />
    </line>
  )
}