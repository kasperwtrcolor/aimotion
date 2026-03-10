import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

/**
 * ModelUploader - Handles loading user GLB/GLTF models and retargeting animations
 *
 * Bone mapping strategy:
 * 1. Exact name match (case-insensitive, ignoring separators)
 * 2. Alias match with STRICT rules — bones already claimed are skipped
 * 3. Structural/hierarchy match as fallback
 *
 * Each alias list is ordered by priority. Arm aliases never contain
 * leg keywords and vice versa, preventing cross-mapping.
 */

// Normalise a bone name for comparison: lowercase, strip separators, collapse
function normalizeName(name) {
    return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Bone groups — used to prevent cross-group fuzzy matching
const BONE_GROUPS = {
    'Hips': 'torso', 'Spine': 'torso', 'Spine1': 'torso', 'Spine2': 'torso',
    'Neck': 'head', 'Head': 'head',
    'LeftShoulder': 'leftarm', 'LeftArm': 'leftarm', 'LeftForeArm': 'leftarm', 'LeftHand': 'leftarm',
    'RightShoulder': 'rightarm', 'RightArm': 'rightarm', 'RightForeArm': 'rightarm', 'RightHand': 'rightarm',
    'LeftUpLeg': 'leftleg', 'LeftLeg': 'leftleg', 'LeftFoot': 'leftleg',
    'RightUpLeg': 'rightleg', 'RightLeg': 'rightleg', 'RightFoot': 'rightleg',
};

// Keywords that MUST appear for side-specific matching
const SIDE_KEYWORDS = {
    leftarm: ['left', 'l_', '_l', '.l', 'l.'],
    rightarm: ['right', 'r_', '_r', '.r', 'r.'],
    leftleg: ['left', 'l_', '_l', '.l', 'l.'],
    rightleg: ['right', 'r_', '_r', '.r', 'r.'],
};

// Group-specific keywords that disambiguate arms vs legs
const GROUP_DISAMBIGUATORS = {
    leftarm: { must: ['arm', 'shoulder', 'hand', 'clavicle', 'upperarm', 'forearm', 'lowerarm', 'elbow', 'wrist'], mustNot: ['leg', 'thigh', 'calf', 'shin', 'foot', 'toe', 'knee', 'upleg'] },
    rightarm: { must: ['arm', 'shoulder', 'hand', 'clavicle', 'upperarm', 'forearm', 'lowerarm', 'elbow', 'wrist'], mustNot: ['leg', 'thigh', 'calf', 'shin', 'foot', 'toe', 'knee', 'upleg'] },
    leftleg: { must: ['leg', 'thigh', 'calf', 'shin', 'foot', 'toe', 'knee', 'upleg', 'upperleg', 'lowerleg'], mustNot: ['arm', 'shoulder', 'hand', 'clavicle', 'elbow', 'wrist', 'forearm'] },
    rightleg: { must: ['leg', 'thigh', 'calf', 'shin', 'foot', 'toe', 'knee', 'upleg', 'upperleg', 'lowerleg'], mustNot: ['arm', 'shoulder', 'hand', 'clavicle', 'elbow', 'wrist', 'forearm'] },
};

// Strict alias table — each entry only contains aliases truly unique to that bone
const BONE_ALIASES = {
    'Hips': ['hips', 'pelvis', 'hip', 'mixamorighips'],
    'Spine': ['spine', 'mixamorigspine'],
    'Spine1': ['spine1', 'spine2', 'chest', 'mixamorigspine1'],
    'Spine2': ['spine2', 'spine3', 'upperchest', 'upper_chest', 'mixamorigspine2'],
    'Neck': ['neck', 'mixamorigneck'],
    'Head': ['head', 'mixamorighead'],

    'LeftShoulder': ['leftshoulder', 'lshoulder', 'shoulderl', 'mixamorigleftshoulder', 'lclavicle', 'leftclavicle'],
    'LeftArm': ['leftarm', 'leftupperarm', 'lupperarm', 'upperarml', 'mixamorigleftarm'],
    'LeftForeArm': ['leftforearm', 'leftlowerarm', 'lforearm', 'forearml', 'lowerarml', 'mixamorigleftforearm'],
    'LeftHand': ['lefthand', 'lhand', 'handl', 'mixamoriglefthand'],

    'RightShoulder': ['rightshoulder', 'rshoulder', 'shoulderr', 'mixamorigrightshoulder', 'rclavicle', 'rightclavicle'],
    'RightArm': ['rightarm', 'rightupperarm', 'rupperarm', 'upperarmr', 'mixamorigrirghtarm', 'mixamorigrightarm'],
    'RightForeArm': ['rightforearm', 'rightlowerarm', 'rforearm', 'forearmr', 'lowerarmr', 'mixamorigrightforearm'],
    'RightHand': ['righthand', 'rhand', 'handr', 'mixamorigrighthand'],

    'LeftUpLeg': ['leftupleg', 'leftthigh', 'lthigh', 'thighl', 'upperlegl', 'lupperleg', 'leftupperleg', 'mixamorigleftupleg'],
    'LeftLeg': ['leftleg', 'leftshin', 'leftlowerleg', 'lcalf', 'calfl', 'lowerlegl', 'shinl', 'lshin', 'mixamorigleftleg'],
    'LeftFoot': ['leftfoot', 'lfoot', 'footl', 'mixamorigleftfoot'],

    'RightUpLeg': ['rightupleg', 'rightthigh', 'rthigh', 'thighr', 'upperlegr', 'rupperleg', 'rightupperleg', 'mixamorigrightupleg'],
    'RightLeg': ['rightleg', 'rightshin', 'rightlowerleg', 'rcalf', 'calfr', 'lowerlegr', 'shinr', 'rshin', 'mixamorigrightleg'],
    'RightFoot': ['rightfoot', 'rfoot', 'footr', 'mixamorigrightfoot'],
};

// Processing order: map torso/head first, then limbs to reduce ambiguity
const MAPPING_ORDER = [
    'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
    'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
    'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
    'LeftUpLeg', 'LeftLeg', 'LeftFoot',
    'RightUpLeg', 'RightLeg', 'RightFoot',
];

export class ModelUploader {
    constructor(viewer) {
        this.viewer = viewer;
        this.userModel = null;
        this.boneMapping = {};
        this.originalCharacterVisible = true;
        this.loader = new GLTFLoader();

        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
        this.loader.setDRACOLoader(dracoLoader);
    }

    loadFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const arrayBuffer = e.target.result;
                const ext = file.name.split('.').pop().toLowerCase();
                if (ext === 'glb' || ext === 'gltf') {
                    this.loader.parse(arrayBuffer, '', (gltf) => {
                        this.processModel(gltf);
                        resolve({ success: true, boneMapping: this.boneMapping, model: gltf });
                    }, (error) => {
                        reject(new Error(`Failed to parse model: ${error.message}`));
                    });
                } else {
                    reject(new Error('Unsupported format. Please upload .glb or .gltf files.'));
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    }

    processModel(gltf) {
        if (this.userModel) {
            this.viewer.scene.remove(this.userModel);
        }

        this.userModel = gltf.scene;

        // ── Fix orientation ────────────────────────────────────
        this.fixOrientation();

        // ── Collect bones ──────────────────────────────────────
        const userBones = {};
        this.userModel.traverse((node) => {
            if (node.isBone || node.type === 'Bone') {
                userBones[node.name] = node;
            }
        });
        if (Object.keys(userBones).length === 0) {
            this.userModel.traverse((node) => {
                if (node.isSkinnedMesh && node.skeleton) {
                    for (const bone of node.skeleton.bones) {
                        userBones[bone.name] = bone;
                    }
                }
            });
        }

        // ── Build bone mapping ─────────────────────────────────
        this.boneMapping = this.mapBones(userBones);

        // Log mapping for debugging
        console.log('[AI Motion] Bone mapping:', Object.fromEntries(
            Object.entries(this.boneMapping).map(([k, v]) => [k, `${v.userBone.name} (${v.confidence})`])
        ));

        // ── Scale, shadow, add to scene ───────────────────────
        this.autoScaleModel();

        this.userModel.traverse((node) => {
            if (node.isMesh) {
                node.castShadow = true;
                node.receiveShadow = true;
            }
        });

        this.viewer.scene.add(this.userModel);
        this.hideDefaultCharacter();
        this.setupUserMixer();
        return this.boneMapping;
    }

    // ───────────────────────────────────────────────────────────
    // Orientation fix
    // ───────────────────────────────────────────────────────────
    fixOrientation() {
        // Compute bounding box to detect axis orientation
        const box = new THREE.Box3().setFromObject(this.userModel);
        const size = new THREE.Vector3();
        box.getSize(size);

        // If the model is taller along Z than Y, it was likely exported Z-up (Blender default)
        if (size.z > size.y * 1.5) {
            this.userModel.rotation.x = -Math.PI / 2;
            // Update the model's matrix so children inherit the correction
            this.userModel.updateMatrixWorld(true);
        }

        // If model is wider (X) than tall (Y) and deeper (Z) than tall, might be lying down
        if (size.y < size.x * 0.3 && size.y < size.z * 0.3) {
            this.userModel.rotation.x = -Math.PI / 2;
            this.userModel.updateMatrixWorld(true);
        }

        // Some exporters flip the model to face backward — detect via skeleton
        // We'll handle facing direction after scaling by checking hip-to-spine direction
    }

    // ───────────────────────────────────────────────────────────
    // Strict bone mapping
    // ───────────────────────────────────────────────────────────
    mapBones(userBones) {
        const mapping = {};
        const claimed = new Set(); // track user bones already claimed
        const userBoneNames = Object.keys(userBones);

        // Build normalised lookup
        const normalizedLookup = {};
        for (const name of userBoneNames) {
            normalizedLookup[normalizeName(name)] = name;
        }

        for (const standardName of MAPPING_ORDER) {
            const aliases = BONE_ALIASES[standardName] || [];
            const group = BONE_GROUPS[standardName];

            // ── Pass 1: exact normalised match ──
            const exactNorm = normalizeName(standardName);
            if (normalizedLookup[exactNorm] && !claimed.has(normalizedLookup[exactNorm])) {
                const originalName = normalizedLookup[exactNorm];
                mapping[standardName] = { userBone: userBones[originalName], confidence: 'exact' };
                claimed.add(originalName);
                continue;
            }

            // ── Pass 2: alias normalised match ──
            let found = false;
            for (const alias of aliases) {
                const normAlias = normalizeName(alias);
                if (normalizedLookup[normAlias] && !claimed.has(normalizedLookup[normAlias])) {
                    const originalName = normalizedLookup[normAlias];
                    mapping[standardName] = { userBone: userBones[originalName], confidence: 'alias' };
                    claimed.add(originalName);
                    found = true;
                    break;
                }
            }
            if (found) continue;

            // ── Pass 3: structural match with group constraints ──
            // Only consider user bones whose name contains at least one alias keyword
            // AND passes the disambiguator checks (arm bones must not contain leg keywords)
            const disambig = GROUP_DISAMBIGUATORS[group];
            const sideKw = SIDE_KEYWORDS[group];

            for (const alias of aliases) {
                for (const uName of userBoneNames) {
                    if (claimed.has(uName)) continue;
                    const uNorm = normalizeName(uName);
                    const aliasNorm = normalizeName(alias);

                    // Must contain the alias as a substring
                    if (!uNorm.includes(aliasNorm) && !aliasNorm.includes(uNorm)) continue;

                    // If this is a sided limb, user bone must contain the correct side keyword
                    if (sideKw) {
                        const uLower = uName.toLowerCase();
                        const hasSide = sideKw.some(kw => uLower.includes(kw));
                        if (!hasSide) continue;
                    }

                    // Disambiguator: must NOT contain keywords from the wrong body part
                    if (disambig) {
                        const uLower = uName.toLowerCase();
                        const hasWrongPart = disambig.mustNot.some(kw => uLower.includes(kw));
                        if (hasWrongPart) continue;
                    }

                    mapping[standardName] = { userBone: userBones[uName], confidence: 'fuzzy' };
                    claimed.add(uName);
                    found = true;
                    break;
                }
                if (found) break;
            }
        }

        return mapping;
    }

    autoScaleModel() {
        const box = new THREE.Box3().setFromObject(this.userModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const height = size.y;

        if (height > 0) {
            const targetHeight = 2.0;
            const scale = targetHeight / height;
            this.userModel.scale.multiplyScalar(scale);

            // Re-compute bounding box after scale
            this.userModel.updateMatrixWorld(true);
            box.setFromObject(this.userModel);
            const center = new THREE.Vector3();
            box.getCenter(center);

            this.userModel.position.y -= box.min.y;
            this.userModel.position.x -= center.x;
            this.userModel.position.z -= center.z;
        }
    }

    retargetClip(clip) {
        const retargetedTracks = [];

        for (const track of clip.tracks) {
            const dotIndex = track.name.lastIndexOf('.');
            const boneName = track.name.substring(0, dotIndex);
            const property = track.name.substring(dotIndex + 1);

            const mapped = this.boneMapping[boneName];
            if (mapped) {
                const newTrack = track.clone();
                newTrack.name = `${mapped.userBone.name}.${property}`;
                retargetedTracks.push(newTrack);
            }
        }

        return new THREE.AnimationClip(clip.name + '_retargeted', clip.duration, retargetedTracks);
    }

    hideDefaultCharacter() {
        if (this.viewer.character) {
            this.viewer.character.visible = false;
            this.originalCharacterVisible = false;
        }
        if (this.viewer.skeletonHelper) {
            this.viewer.skeletonHelper.visible = false;
        }
    }

    showDefaultCharacter() {
        if (this.viewer.character) {
            this.viewer.character.visible = true;
            this.originalCharacterVisible = true;
        }
    }

    setupUserMixer() {
        if (this.userModel) {
            let skeletonRoot = this.userModel;
            this.userModel.traverse((node) => {
                if (node.isBone && !node.parent?.isBone) {
                    skeletonRoot = node;
                }
            });
            this.viewer.userMixer = new THREE.AnimationMixer(skeletonRoot);
            this.viewer.userSkeletonRoot = skeletonRoot;
        }
    }

    removeUserModel() {
        if (this.userModel) {
            this.viewer.scene.remove(this.userModel);
            this.userModel = null;
            this.boneMapping = {};
            this.showDefaultCharacter();
            this.viewer.userMixer = null;
            this.viewer.userSkeletonRoot = null;
        }
    }

    getMappingStats() {
        const total = Object.keys(BONE_ALIASES).length;
        const mapped = Object.keys(this.boneMapping).length;
        const exact = Object.values(this.boneMapping).filter(m => m.confidence === 'exact').length;
        const alias = Object.values(this.boneMapping).filter(m => m.confidence === 'alias').length;
        const fuzzy = Object.values(this.boneMapping).filter(m => m.confidence === 'fuzzy').length;
        return { total, mapped, exact, alias, fuzzy, percentage: Math.round((mapped / total) * 100) };
    }

    isModelLoaded() {
        return this.userModel !== null;
    }
}
