import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createSkeleton, BONE_NAMES } from './bvhGenerator.js';

export class Viewer {
    constructor(container) {
        this.container = container;
        this.clock = new THREE.Clock();
        this.mixer = null;
        this.userMixer = null;
        this.userSkeletonRoot = null;
        this.skeletonHelper = null;
        this.character = null;
        this.speed = 1.0;
        this.init();
    }

    init() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);
        this.scene.fog = new THREE.FogExp2(0x0a0a1a, 0.015);

        // Camera
        this.camera = new THREE.PerspectiveCamera(50, this.container.clientWidth / this.container.clientHeight, 0.1, 100);
        this.camera.position.set(0, 2, 5);
        this.camera.lookAt(0, 1, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        this.container.appendChild(this.renderer.domElement);

        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.08;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 15;
        this.controls.target.set(0, 1, 0);

        // Lights
        const ambient = new THREE.AmbientLight(0x4466aa, 0.6);
        this.scene.add(ambient);

        const dir = new THREE.DirectionalLight(0xffffff, 1.5);
        dir.position.set(3, 5, 4);
        dir.castShadow = true;
        dir.shadow.mapSize.set(1024, 1024);
        dir.shadow.camera.near = 0.5;
        dir.shadow.camera.far = 20;
        dir.shadow.camera.left = -5; dir.shadow.camera.right = 5;
        dir.shadow.camera.top = 5; dir.shadow.camera.bottom = -5;
        this.scene.add(dir);

        const rim = new THREE.DirectionalLight(0x8844ff, 0.5);
        rim.position.set(-3, 3, -3);
        this.scene.add(rim);

        const point = new THREE.PointLight(0x00ffaa, 0.3, 10);
        point.position.set(0, 0.5, 0);
        this.scene.add(point);

        // Ground
        this.createGround();
        this.createCharacter();

        // Resize
        window.addEventListener('resize', () => this.onResize());
        this.animate();
    }

    createGround() {
        const gridSize = 20;
        const gridDiv = 40;
        const grid = new THREE.GridHelper(gridSize, gridDiv, 0x1a1a3a, 0x111128);
        grid.material.opacity = 0.4;
        grid.material.transparent = true;
        this.scene.add(grid);

        const planeGeo = new THREE.PlaneGeometry(gridSize, gridSize);
        const planeMat = new THREE.MeshStandardMaterial({
            color: 0x0a0a1a, roughness: 0.8, metalness: 0.2, transparent: true, opacity: 0.9
        });
        const plane = new THREE.Mesh(planeGeo, planeMat);
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = -0.01;
        plane.receiveShadow = true;
        this.scene.add(plane);

        // Ground glow ring
        const ringGeo = new THREE.RingGeometry(0.8, 1.2, 64);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x6644ff, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.01;
        this.scene.add(ring);
        this.glowRing = ring;
    }

    createCharacter() {
        const { bones, root } = createSkeleton();
        this.character = new THREE.Group();
        this.character.add(root);

        // Capsule body parts
        const mat = new THREE.MeshStandardMaterial({
            color: 0x8866ff, emissive: 0x221144, roughness: 0.3, metalness: 0.7
        });
        const jointMat = new THREE.MeshStandardMaterial({
            color: 0x00ffaa, emissive: 0x004422, roughness: 0.2, metalness: 0.8
        });

        const LIMB_SIZES = {
            Spine: [0.12, 0.16, 0.08], Spine1: [0.1, 0.14, 0.07], Spine2: [0.1, 0.12, 0.07],
            Neck: [0.04, 0.08, 0.04], Head: [0.1, 0.12, 0.1],
            LeftArm: [0.04, 0.16, 0.04], LeftForeArm: [0.035, 0.14, 0.035], LeftHand: [0.04, 0.06, 0.02],
            RightArm: [0.04, 0.16, 0.04], RightForeArm: [0.035, 0.14, 0.035], RightHand: [0.04, 0.06, 0.02],
            LeftUpLeg: [0.06, 0.22, 0.06], LeftLeg: [0.05, 0.22, 0.05], LeftFoot: [0.05, 0.04, 0.1],
            RightUpLeg: [0.06, 0.22, 0.06], RightLeg: [0.05, 0.22, 0.05], RightFoot: [0.05, 0.04, 0.1],
            Hips: [0.14, 0.08, 0.1]
        };

        for (const bone of bones) {
            const size = LIMB_SIZES[bone.name];
            if (!size) continue;
            let geo;
            if (bone.name === 'Head') {
                geo = new THREE.SphereGeometry(size[0], 16, 16);
            } else {
                geo = new THREE.CapsuleGeometry(size[0], size[1], 8, 16);
            }
            const mesh = new THREE.Mesh(geo, bone.name === 'Head' || bone.name.includes('Hand') ? jointMat : mat);
            mesh.castShadow = true;
            bone.add(mesh);

            // Joint spheres
            if (!['Hips', 'Head'].includes(bone.name)) {
                const jGeo = new THREE.SphereGeometry(size[0] * 1.1, 8, 8);
                const joint = new THREE.Mesh(jGeo, jointMat);
                bone.add(joint);
            }
        }

        // Skeleton helper
        this.skeletonHelper = new THREE.SkeletonHelper(root);
        this.skeletonHelper.material.linewidth = 2;
        this.skeletonHelper.visible = false;
        this.scene.add(this.skeletonHelper);

        this.scene.add(this.character);
        this.mixer = new THREE.AnimationMixer(root);
        this.bones = bones;
        this.root = root;
    }

    onResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const delta = this.clock.getDelta() * this.speed;
        if (this.mixer) this.mixer.update(delta);
        if (this.userMixer) this.userMixer.update(delta);
        if (this.glowRing) this.glowRing.rotation.z += delta * 0.3;
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    setSpeed(speed) { this.speed = speed; }
    toggleSkeleton() { if (this.skeletonHelper) this.skeletonHelper.visible = !this.skeletonHelper.visible; }
    resetCamera() { this.camera.position.set(0, 2, 5); this.controls.target.set(0, 1, 0); }

    getAnimationClips() {
        if (!this.mixer) return [];
        return this.mixer._actions.map(a => a._clip).filter(Boolean);
    }

    dispose() {
        this.renderer.dispose();
        this.controls.dispose();
    }
}
