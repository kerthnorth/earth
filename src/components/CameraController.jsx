import { useFrame, useThree } from "@react-three/fiber"
import { useRef } from "react"
import * as THREE from "three"
import focusTarget from "../focusTarget"

// How close the camera flies in when you click a body.
// Keyed by body name so each planet gets a sensible zoom distance.
const SCALE_MULTIPLIER = 10 // 🔥 tweak this globally

const FOCUS_DISTANCES = {
  sun:     120 * SCALE_MULTIPLIER,
  mercury: 8   * SCALE_MULTIPLIER,
  venus:   10  * SCALE_MULTIPLIER,
  earth:   10  * SCALE_MULTIPLIER,
  moon:    4   * SCALE_MULTIPLIER,
  mars:    8   * SCALE_MULTIPLIER,
  jupiter: 50  * SCALE_MULTIPLIER,
  saturn:  45  * SCALE_MULTIPLIER,
  uranus:  25  * SCALE_MULTIPLIER,
  neptune: 22  * SCALE_MULTIPLIER,
}

const DEFAULT_FOCUS_DISTANCE = 20 * SCALE_MULTIPLIER

export default function CameraController({ controlsRef }) {
  const { camera } = useThree()

  // Where the camera is flying TO (world position)
  const targetCamPos = useRef(new THREE.Vector3())
  // Where the orbit pivot is flying TO
  const targetPivot = useRef(new THREE.Vector3())

  const isLerping = useRef(false)
  const prevFocus = useRef("none")

  useFrame(() => {
    if (!controlsRef.current) return
    const controls = controlsRef.current

    // ── New body selected → calculate fly-in destination ──────────────────
    if (prevFocus.current !== focusTarget.name) {
      prevFocus.current = focusTarget.name

      if (focusTarget.name === "none") {
        // Released — just stop tracking, keep camera where it is
        isLerping.current = false
        return
      }

      const dist = FOCUS_DISTANCES[focusTarget.name] ?? DEFAULT_FOCUS_DISTANCE

      // Fly the camera to a position that is `dist` units away from the
      // planet, in the direction the camera is currently looking FROM.
      // This preserves the viewing angle instead of snapping weirdly.
const directionFromPlanet = new THREE.Vector3()
  .subVectors(camera.position, focusTarget.position)

if (directionFromPlanet.lengthSq() < 0.0001) {
  directionFromPlanet.set(0, 0, 1) // fallback direction
} else {
  directionFromPlanet.normalize()
}

      targetCamPos.current
        .copy(focusTarget.position)
        .addScaledVector(directionFromPlanet, dist)

      targetPivot.current.copy(focusTarget.position)
      isLerping.current = true
    }

    // ── Every frame: keep pivot locked to moving body ─────────────────────
    // Update the destination pivot to follow the planet in real time
    if (focusTarget.name !== "none") {
      targetPivot.current.copy(focusTarget.position)
      // Also nudge the camera position to follow the planet as it moves
      if (!isLerping.current) {
        const offset = new THREE.Vector3().subVectors(camera.position, controls.target)
        camera.position.copy(focusTarget.position).add(offset)
        controls.target.copy(focusTarget.position)
        controls.update()
        return
      }
    }

    // ── Lerp both camera position and pivot toward destination ────────────
    if (isLerping.current) {
const distance = camera.position.distanceTo(targetCamPos.current)

// 🔥 Adaptive speed based on distance
const lerpFactor = Math.min(0.2, Math.max(0.02, distance * 0.00005))

camera.position.lerp(targetCamPos.current, lerpFactor)
controls.target.lerp(targetPivot.current, lerpFactor)
      controls.update()

      const camClose = camera.position.distanceTo(targetCamPos.current) < 0.1
      const pivotClose = controls.target.distanceTo(targetPivot.current) < 0.01

      if (camClose && pivotClose) {
        camera.position.copy(targetCamPos.current)
        controls.target.copy(targetPivot.current)
        controls.update()
        isLerping.current = false
      }
    }
  })

  return null
}