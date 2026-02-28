import * as THREE from "three"

// Global shared state: which body is focused and its current world position
const focusTarget = {
  position: new THREE.Vector3(),
  name: "none",
}

export default focusTarget