/* ========================================================
   3D Animated Portfolio – main.js
   Three.js particle galaxy + floating geometry + scroll FX
   ======================================================== */

// ─── THREE.JS SCENE ──────────────────────────────────────
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
camera.position.z = 30;

// ─── PARTICLES ───────────────────────────────────────────
const PARTICLE_COUNT = 2500;
const particlesGeo = new THREE.BufferGeometry();
const positions = new Float32Array(PARTICLE_COUNT * 3);
const colors = new Float32Array(PARTICLE_COUNT * 3);
const sizes = new Float32Array(PARTICLE_COUNT);

const color1 = new THREE.Color(0x6c63ff);
const color2 = new THREE.Color(0x00d4ff);
const color3 = new THREE.Color(0xff6b9d);

for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    const radius = 20 + Math.random() * 40;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = radius * Math.cos(phi);

    const mix = Math.random();
    const c = mix < 0.33 ? color1 : mix < 0.66 ? color2 : color3;
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;

    sizes[i] = Math.random() * 2 + 0.5;
}

particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
particlesGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

const particlesMat = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
});

const particleSystem = new THREE.Points(particlesGeo, particlesMat);
scene.add(particleSystem);

// ─── FLOATING SHAPES ─────────────────────────────────────
const shapes = [];

function addShape(geometry, color, pos, scale) {
    const mat = new THREE.MeshBasicMaterial({
        color,
        wireframe: true,
        transparent: true,
        opacity: 0.15,
    });
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(...pos);
    mesh.scale.setScalar(scale);
    mesh.userData = {
        rotSpeed: { x: (Math.random() - 0.5) * 0.01, y: (Math.random() - 0.5) * 0.01 },
        floatSpeed: 0.3 + Math.random() * 0.5,
        floatAmp: 0.5 + Math.random() * 1.5,
        baseY: pos[1],
    };
    scene.add(mesh);
    shapes.push(mesh);
}

addShape(new THREE.IcosahedronGeometry(3, 1), 0x6c63ff, [-18, 8, -10], 1);
addShape(new THREE.OctahedronGeometry(2.5, 0), 0x00d4ff, [20, -5, -15], 1);
addShape(new THREE.TorusGeometry(2, 0.6, 16, 50), 0xff6b9d, [-15, -10, -8], 1);
addShape(new THREE.TetrahedronGeometry(2, 0), 0x6c63ff, [18, 12, -12], 1);
addShape(new THREE.DodecahedronGeometry(2, 0), 0x00d4ff, [0, -15, -20], 1);
addShape(new THREE.TorusKnotGeometry(1.5, 0.4, 64, 8), 0xff6b9d, [22, 5, -18], 0.8);

// ─── MOUSE PARALLAX ──────────────────────────────────────
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// ─── SCROLL TRACKING ────────────────────────────────────
let scrollY = 0;

window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
});

// ─── ANIMATION LOOP ─────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Smooth mouse follow
    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;

    // Rotate particles
    particleSystem.rotation.y = elapsed * 0.03 + targetX * 0.15;
    particleSystem.rotation.x = elapsed * 0.02 + targetY * 0.1;

    // Animate shapes
    shapes.forEach((s) => {
        s.rotation.x += s.userData.rotSpeed.x;
        s.rotation.y += s.userData.rotSpeed.y;
        s.position.y = s.userData.baseY + Math.sin(elapsed * s.userData.floatSpeed) * s.userData.floatAmp;
    });

    // Camera parallax
    camera.position.x += (targetX * 2 - camera.position.x) * 0.03;
    camera.position.y += (-targetY * 2 - camera.position.y) * 0.03;

    // Scroll-based camera movement
    const scrollFactor = scrollY * 0.001;
    camera.position.z = 30 + scrollFactor * 5;
    particleSystem.rotation.z = scrollFactor * 0.3;

    camera.lookAt(scene.position);
    renderer.render(scene, camera);
}

animate();

// ─── RESIZE HANDLER ──────────────────────────────────────
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ─── NAVBAR SCROLL ───────────────────────────────────────
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ─── MOBILE MENU ─────────────────────────────────────────
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ─── ACTIVE NAV LINK ─────────────────────────────────────
const sections = document.querySelectorAll('.section');
const navLinksList = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                navLinksList.forEach((l) => l.classList.remove('active'));
                const id = entry.target.id;
                const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    },
    { threshold: 0.35 }
);

sections.forEach((s) => navObserver.observe(s));

// ─── SCROLL REVEAL ANIMATION ────────────────────────────
const animElements = document.querySelectorAll('.animate-in');

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, parseInt(delay));
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
);

animElements.forEach((el) => revealObserver.observe(el));

// ─── COUNTER ANIMATION ──────────────────────────────────
const counters = document.querySelectorAll('.stat-number');

const counterObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.dataset.count);
                let current = 0;
                const increment = Math.max(1, Math.floor(target / 40));
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    entry.target.textContent = current;
                }, 50);
                counterObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.5 }
);

counters.forEach((c) => counterObserver.observe(c));

// ─── SMOOTH SCROLL ───────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        // Only handle internal hash links, skip mailto/tel/http
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
