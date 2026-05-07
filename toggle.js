import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Setup scene, camera, renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(10, 5, 10);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Controls
new OrbitControls(camera, renderer.domElement);

// Create ground
const groundGeometry = new THREE.PlaneGeometry(20, 20);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x3a8c3a,
  side: THREE.DoubleSide,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1;
scene.add(ground);

// Create grid helper
const gridHelper = new THREE.GridHelper(20, 20);
scene.add(gridHelper);

// Add some objects to see lighting changes
const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
const cubeMaterial = new THREE.MeshStandardMaterial({ color: 0xff6600 });
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
cube.position.y = -0.5;
scene.add(cube);

const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
const sphereMaterial = new THREE.MeshStandardMaterial({ color: 0x44aaff });
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
sphere.position.set(2, -0.5, 2);
scene.add(sphere);

// Lighting setup
let isDay = true;
let transitionProgress = 0; // 0 = day, 1 = night
let isTransitioning = false;
let transitionSpeed = 0.02;

// Ambient light (changes intensity)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// Main directional light (sun/moon)
const mainLight = new THREE.DirectionalLight(0xffcc88, 1);
mainLight.position.set(5, 10, 5);
mainLight.castShadow = true;
scene.add(mainLight);

// Fill light for night (moonlight simulation)
const fillLight = new THREE.PointLight(0x4466aa, 0);
scene.add(fillLight);

// Helper lights for night
const backLight = new THREE.PointLight(0x3355aa, 0);
backLight.position.set(-3, 2, -3);
scene.add(backLight);

// Sky color (background)
const skyColors = {
  day: 0x87ceeb,
  night: 0x0a0a2a,
};
scene.background = new THREE.Color(skyColors.day);

// UI Button
const button = document.createElement("button");
button.textContent = "Toggle Day/Night";
button.style.position = "absolute";
button.style.top = "20px";
button.style.right = "20px";
button.style.padding = "10px 20px";
button.style.fontSize = "16px";
button.style.cursor = "pointer";
button.style.zIndex = "1000";
button.style.backgroundColor = "#333";
button.style.color = "white";
button.style.border = "none";
button.style.borderRadius = "5px";
document.body.appendChild(button);

// Toggle function
function toggleDayNight() {
  if (isTransitioning) return;
  isTransitioning = true;
  isDay = !isDay;
}

button.addEventListener("click", toggleDayNight);

// Update lighting based on transition progress
function updateLighting() {
  let t = transitionProgress;

  if (!isTransitioning) {
    t = isDay ? 0 : 1;
  }

  // Easing function for smoother transition
  const easeT = Math.sin((t * Math.PI) / 2);

  // Colors
  const sunColor = new THREE.Color(0xffcc88);
  const moonColor = new THREE.Color(0xaaccff);
  const ambientDayColor = new THREE.Color(0xffffff);
  const ambientNightColor = new THREE.Color(0x224466);

  // Ambient light
  const ambientIntensity = 0.6 * (1 - t) + 0.15 * t;
  ambientLight.intensity = ambientIntensity;
  ambientLight.color.lerpColors(ambientDayColor, ambientNightColor, t);

  // Main light (sun/moon)
  const mainIntensity = 1.2 * (1 - t) + 0.3 * t;
  mainLight.intensity = mainIntensity;
  mainLight.color.lerpColors(sunColor, moonColor, t);

  // Sun position moves down for sunset effect
  if (isTransitioning) {
    const angle = t * Math.PI;
    const y = Math.cos(angle) * 8;
    const x = Math.sin(angle) * 8;
    mainLight.position.set(x, Math.max(0, y), 5);
  } else {
    if (isDay) {
      mainLight.position.set(5, 10, 5);
    } else {
      mainLight.position.set(3, 5, -5);
    }
  }

  // Fill lights for night
  const fillIntensity = t * 0.4;
  fillLight.intensity = fillIntensity;
  backLight.intensity = t * 0.3;

  // Sky color
  scene.background.lerpColors(
    new THREE.Color(skyColors.day),
    new THREE.Color(skyColors.night),
    t,
  );

  // Optional: Add a subtle fog effect at night
  if (t > 0.5) {
    scene.fog = new THREE.FogExp2(0x0a0a2a, t * 0.05);
  } else {
    scene.fog = null;
  }
}

// Animation loop
function animate() {
  if (isTransitioning) {
    if (isDay) {
      transitionProgress -= transitionSpeed;
      if (transitionProgress <= 0) {
        transitionProgress = 0;
        isTransitioning = false;
      }
    } else {
      transitionProgress += transitionSpeed;
      if (transitionProgress >= 1) {
        transitionProgress = 1;
        isTransitioning = false;
      }
    }

    updateLighting();
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

// Initialize and start animation
updateLighting();
animate();

// Handle window resize
window.addEventListener("resize", onWindowResize, false);
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
