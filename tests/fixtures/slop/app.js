// Test fixture: deliberately sloppy 3D and motion.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { gsap } from 'gsap';

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('scene') });
renderer.setPixelRatio(window.devicePixelRatio);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 1.5, 0.4, 0);
new GLTFLoader().load('hero.gltf', (g) => scene.add(g.scene));
const scene = new THREE.Scene();
renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });

window.addEventListener('wheel', (e) => { e.preventDefault(); goToNextSection(e.deltaY); }, { passive: false });
gsap.to('.panel', { width: 300, ease: 'elastic.out(1, 0.3)' });
