import * as three from "three";

const sizes = { width: window.innerWidth, height: window.innerHeight };
const toggleButton = document.querySelector(".switch");

const scene = new three.Scene();

const camera = new three.PerspectiveCamera(
  75,
  sizes.width / sizes.height,
  0.01,
  400,
);
camera.position.set(10, 5, 10);
camera.lookAt(0, 0, 0);
scene.add(camera);

const renderer = new three.WebGLRenderer({ antialias: true });
document.body.appendChild(renderer.domElement);
renderer.setSize(sizes.width, sizes.height);

// const boxGeometry = new three.BoxGeometry(2, 2, 2);
// const boxMaterial = new three.MeshStandardMaterial({ color: "#43EF09" });
// const boxMesh = new three.Mesh(boxGeometry, boxMaterial);
// scene.add(boxMesh);

const groundGeometry = new three.PlaneGeometry(20, 20);
const groundMaterial = new three.MeshStandardMaterial({
  color: 0x3a8c3a,
  side: three.DoubleSide,
});
const ground = new three.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1;
scene.add(ground);

// Create grid helper
const gridHelper = new three.GridHelper(20, 20);
scene.add(gridHelper);

// Add some objects to see lighting changes
const cubeGeometry = new three.BoxGeometry(1, 1, 1);
const cubeMaterial = new three.MeshStandardMaterial({ color: 0xff6600 });
const cube = new three.Mesh(cubeGeometry, cubeMaterial);
cube.position.y = -0.5;
scene.add(cube);

const sphereGeometry = new three.SphereGeometry(0.5, 32, 32);
const sphereMaterial = new three.MeshStandardMaterial({ color: 0x44aaff });
const sphere = new three.Mesh(sphereGeometry, sphereMaterial);
sphere.position.set(2, -0.5, 2);
scene.add(sphere);

// LIGHTING SETUP
let isDay = true;
let transitionProgress = 0;
let isTransitioning = false;
let transitionSpeed = 0.02;

const ambientLight = new three.AmbientLight("#FFFFFF", 0.5);
scene.add(ambientLight);

// Main directional light (sun/moon)
const mainLight = new three.DirectionalLight("#FFCC88", 1);
mainLight.position.set(5, 10, 5);
mainLight.castShadow = true;
scene.add(mainLight);

// LIGHTING LIGHT (SUN AND MOON)
const fillLight = new three.PointLight("#4466AA", 0);
scene.add(fillLight);

const backLight = new three.PointLight("#3355AA", 0);
backLight.position.set(-3, -2, -3);
scene.add(backLight);

const sceneColors = {
  day: "#87ceeb",
  night: "#0a0a2a",
};
scene.background = new three.Color(sceneColors.night);

const toggleTheme = () => {
  if (isTransitioning) return;
  isTransitioning = true;
  isDay = !isDay;
};
toggleButton.addEventListener("click", toggleTheme);

const updateLighting = () => {
  let prog = transitionProgress;

  if (!isTransitioning) {
    prog = isDay ? 0 : 1;
  }

  const sunColor = new three.Color("#ffcc88");
  const moonColor = new three.Color("#aaccff");
  const ambientDayColor = new three.Color("#ffffff");
  const ambientNightColor = new three.Color("#224466");

  const ambientIntensity = 0.6 * (1 - prog) + 0.15 * prog;
  ambientLight.intensity = ambientIntensity;
  ambientLight.color.lerpColors(ambientDayColor, ambientNightColor, prog);

  const mainLightIntensity = 1.2 * (1 - prog) + 0.3 * prog;
  mainLight.intensity = mainLightIntensity;
  mainLight.color.lerpColors(sunColor, moonColor, mainLightIntensity);

  if (isTransitioning) {
    const angle = prog * Math.PI;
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

  const fillIntensity = prog * 0.4;
  fillLight.intensity = fillIntensity;
  backLight.intensity = prog * 0.3;

  scene.background.lerpColors(
    new three.Color(sceneColors.day),
    new three.Color(sceneColors.night),
    prog,
  );

  if (prog > 0.5) {
    scene.fog = new three.FogExp2(0x0a0a2a, prog * 0.05);
  } else {
    scene.fog = null;
  }
};

const tick = () => {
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
  window.requestAnimationFrame(tick);
};

updateLighting();
tick();
window.addEventListener("resize", () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  camera.updateProjectionMatrix();
  camera.aspect = sizes.width / sizes.height;
});
