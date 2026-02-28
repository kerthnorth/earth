import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { Suspense, useRef, useCallback } from "react"
import * as THREE from "three"

import Sun from "./planets/Sun"
import Mercury from "./planets/Mercury"
import Venus from "./planets/Venus"
import Earth from "./planets/Earth"
import Mars from "./planets/Mars"
import Jupiter from "./planets/Jupiter"
import Saturn from "./planets/Saturn"
import Uranus from "./planets/Uranus"
import Neptune from "./planets/Neptune"
import StarSphere from "./components/StarSphere"

// Inner component so we can access useThree inside Canvas
function Scene({ controlsRef }) {
  const { camera } = useThree()

  const setTarget = useCallback((worldPosition) => {
    if (!controlsRef.current) return
    controlsRef.current.target.copy(worldPosition)
    controlsRef.current.update()
  }, [controlsRef])

  return (
    <>
      {/* LIGHTING */}
      <ambientLight intensity={1.04} />
      <pointLight
        position={[0, 0, 0]}
        intensity={8000}
        decay={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {/* 🌌 YOUR GLB STARFIELD (ONLY ONE) */}
      <StarSphere />

      {/* PLANETS */}
      <Suspense fallback={null}>
        <Sun setTarget={setTarget} />
        <Mercury setTarget={setTarget} />
        <Venus setTarget={setTarget} />
        <Earth setTarget={setTarget} />
        <Mars setTarget={setTarget} />
        <Jupiter setTarget={setTarget} />
        <Saturn setTarget={setTarget} />
        <Uranus setTarget={setTarget} />
        <Neptune setTarget={setTarget} />
      </Suspense>
    </>
  )
}

export default function App() {
  const controlsRef = useRef()

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#000008" }}>
      <Canvas
        style={{ width: "100%", height: "100%" }}
        camera={{
          position: [0, 200, 600],
          fov: 60,

          // ✅ FIXED CLIPPING
          near: 0.1,
          far: 5000000000,
        }}
        gl={{ antialias: true }}
        shadows
      >
        <Scene controlsRef={controlsRef} />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan
          enableZoom
          enableRotate
          mouseButtons={{
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.PAN,
          }}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
          panSpeed={1.5}
          zoomSpeed={1.5}
          rotateSpeed={0.6}
          minDistance={0.5}
          maxDistance={270000000}
          screenSpacePanning
        />
      </Canvas>

      <div style={{
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        color: "rgba(255,255,255,0.35)",
        fontSize: 11,
        fontFamily: "monospace",
        letterSpacing: 2,
        textAlign: "center",
        pointerEvents: "none"
      }}>
        CLICK body to pivot · LEFT DRAG to orbit · RIGHT DRAG to pan · SCROLL to zoom
      </div>
    </div>
  )
}