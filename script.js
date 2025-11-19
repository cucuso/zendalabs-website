// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    initAnimations();
});

function initThreeJS() {
    const container = document.getElementById('canvas-container');

    // Scene setup
    const scene = new THREE.Scene();
    // scene.fog = new THREE.FogExp2(0xffffff, 0.02);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 20;
    camera.position.y = 5;
    camera.position.x = 10;
    camera.lookAt(0, 0, 0);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    // --- The Architect Scene ---
    const uiGroup = new THREE.Group();
    scene.add(uiGroup);

    // Helper to create UI blocks
    function createUIBlock(width, height, color, x, y, z, delay) {
        const geometry = new THREE.BoxGeometry(width, height, 0.5);
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.2,
            metalness: 0.1,
            transparent: true,
            opacity: 0.9
        });
        const mesh = new THREE.Mesh(geometry, material);

        // Initial state (scattered)
        mesh.position.set(
            x + (Math.random() - 0.5) * 30,
            y + (Math.random() - 0.5) * 30,
            z + (Math.random() - 0.5) * 30
        );
        mesh.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        mesh.scale.set(0, 0, 0);

        uiGroup.add(mesh);

        // Animate to final position
        gsap.to(mesh.position, {
            x: x, y: y, z: z,
            duration: 1.5,
            ease: "power3.out",
            delay: delay
        });
        gsap.to(mesh.rotation, {
            x: 0, y: 0, z: 0,
            duration: 1.5,
            ease: "power3.out",
            delay: delay
        });
        gsap.to(mesh.scale, {
            x: 1, y: 1, z: 1,
            duration: 1,
            ease: "back.out(1.7)",
            delay: delay
        });

        return mesh;
    }

    // Build a mock website layout in 3D
    const purple = 0x7c3aed;
    const pink = 0xec4899;
    const grey = 0xe2e8f0;

    // Header
    createUIBlock(12, 1.5, 0xffffff, 0, 6, 0, 0.5);

    // Hero Section
    createUIBlock(7, 6, purple, -2.5, 1.5, 0, 0.7); // Left hero
    createUIBlock(4, 6, pink, 3.5, 1.5, 0, 0.9);   // Right hero image

    // Features Row
    createUIBlock(3.5, 3, 0xffffff, -4, -4, 0, 1.1);
    createUIBlock(3.5, 3, 0xffffff, 0, -4, 0, 1.2);
    createUIBlock(3.5, 3, 0xffffff, 4, -4, 0, 1.3);

    // Floating Code Particles
    const particleCount = 200;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i++) {
        pPos[i] = (Math.random() - 0.5) * 40;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
        color: 0x7c3aed,
        size: 0.1,
        transparent: true,
        opacity: 0.5
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);


    // Mouse interaction
    let mouseX = 0;
    let mouseY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
        const time = clock.getElapsedTime();

        // Float the UI group
        uiGroup.position.y = Math.sin(time * 0.5) * 0.5;
        uiGroup.rotation.y = Math.sin(time * 0.2) * 0.1;

        // Rotate particles
        particles.rotation.y = time * 0.1;

        // Interactive tilt
        const targetRotX = mouseY * 0.0005;
        const targetRotY = mouseX * 0.0005;

        uiGroup.rotation.x += 0.05 * (targetRotX - uiGroup.rotation.x);
        uiGroup.rotation.y += 0.05 * (targetRotY - uiGroup.rotation.y);

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };

    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        const newWidth = container.clientWidth;
        const newHeight = container.clientHeight;
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
    });
}

function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero Animations
    const tl = gsap.timeline();
    tl.to('.hero-title', { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.2 })
        .to('.hero-subtitle', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.7')
        .to('.ai-input-container', { opacity: 1, y: 0, duration: 0.8, ease: 'back.out(1.2)' }, '-=0.5')
        .to('.input-note', { opacity: 1, y: 0, duration: 0.8 }, '-=0.6');

    // Scroll Animations for Sections
    gsap.utils.toArray('.content-section').forEach(section => {
        gsap.from(section.children, {
            scrollTrigger: {
                trigger: section,
                start: 'top 80%',
                end: 'top 50%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            y: 40,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power3.out'
        });
    });
}
