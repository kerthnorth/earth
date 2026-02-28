import * as THREE from "three"

// Draws a flat circular orbit ring at a fixed world radius (e.g. Earth's orbit around the Sun)
export default function OrbitRing({ radius, color = "#ffffff", opacity = 0.1 }) {
  const points = []
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2
    points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
  }
  const geo = new THREE.BufferGeometry().setFromPoints(points)

  return (
    <line geometry={geo}>
      <lineBasicMaterial color={color} opacity={opacity} transparent />
    </line>
  )
}