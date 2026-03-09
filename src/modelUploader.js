import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

/**
 * ModelUploader - Handles loading user GLB/GLTF models and retargeting animations
 */

// Common bone name mappings from various rigging standards (Mixamo, Blender, UE, etc.)
const BONE_NAME_MAP = {
    // Hips
    'Hips': ['hips', 'pelvis', 'root', 'hip', 'mixamorigHips', 'Bip01_Pelvis', 'Armature|Hips'],
    // Spine
    'Spine': ['spine', 'spine1', 'mixamorigSpine', 'Bip01_Spine'],
    'Spine1': ['spine1', 'spine2', 'chest', 'mixamorigSpine1', 'Bip01_Spine1'],
    'Spine2': ['spine2', 'spine3', 'upperchest', 'upper_chest', 'mixamorigSpine2', 'Bip01_Spine2'],
    // Head
    'Neck': ['neck', 'mixamorigNeck', 'Bip01_Neck'],
    'Head': ['head', 'mixamorigHead', 'Bip01_Head'],
    // Left Arm
    'LeftShoulder': ['leftshoulder', 'l_shoulder', 'shoulder_l', 'mixamorigLeftShoulder', 'Bip01_L_Clavicle'],
    'LeftArm': ['leftarm', 'leftupperarm', 'l_upperarm', 'upperarm_l', 'mixamorigLeftArm', 'Bip01_L_UpperArm'],
    'LeftForeArm': ['leftforearm', 'leftlowerarm', 'l_forearm', 'forearm_l', 'lowerarm_l', 'mixamorigLeftForeArm', 'Bip01_L_Forearm'],
    'LeftHand': ['lefthand', 'l_hand', 'hand_l', 'mixamorigLeftHand', 'Bip01_L_Hand'],
    // Right Arm
    'RightShoulder': ['rightshoulder', 'r_shoulder', 'shoulder_r', 'mixamorigRightShoulder', 'Bip01_R_Clavicle'],
    'RightArm': ['rightarm', 'rightupperarm', 'r_upperarm', 'upperarm_r', 'mixamorigRightArm', 'Bip01_R_UpperArm'],
    'RightForeArm': ['rightforearm', 'rightlowerarm', 'r_forearm', 'forearm_r', 'lowerarm_r', 'mixamorigRightForeArm', 'Bip01_R_Forearm'],
    'RightHand': ['righthand', 'r_hand', 'hand_r', 'mixamorigRightHand', 'Bip01_R_Hand'],
    // Left Leg
    'LeftUpLeg': ['leftupleg', 'leftthigh', 'l_thigh', 'thigh_l', 'upperleg_l', 'l_upperleg', 'mixamorigLeftUpLeg', 'Bip01_L_Thigh'],
    'LeftLeg': ['leftleg', 'leftshin', 'leftlowerleg', 'l_calf', 'calf_l', 'lowerleg_l', 'shin_l', 'mixamorigLeftLeg', 'Bip01_L_Calf'],
    'LeftFoot': ['leftfoot', 'l_foot', 'foot_l', 'mixamorigLeftFoot', 'Bip01_L_Foot'],
    // Right Leg
    'RightUpLeg': ['rightupleg', 'rightthigh', 'r_thigh', 'thigh_r', 'upperleg_r', 'r_upperleg', 'mixamorigRightUpLeg', 'Bip01_R_Thigh'],
    'RightLeg': ['rightleg', 'rightshin', 'rightlowerleg', 'r_calf', 'calf_r', 'lowerleg_r', 'shin_r', 'mixamorigRightLeg', 'Bip01_R_Calf'],
    'RightFoot': ['rightfoot', 'r_foot', 'foot_r', 'mixamorigRightFoot', 'Bip01_R_Foot'],
};

export class ModelUploader {
    constructor(viewer) {
        this.viewer = viewer;
        this.userModel = null;
        this.userSkeleton = null;
        this.boneMapping = {};
        this.originalCharacterVisible = true;
        this.loader = new GLTFLoader();

        // Draco compression support
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
        this.loader.setDRACOLoader(dracoLoader);
    }

    /**
     * Load a user model from a File object
     */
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

    /**
     * Process and display the loaded model
     */
    processModel(gltf) {
        // Remove any previously loaded user model
        if (this.userModel) {
            this.viewer.scene.remove(this.userModel);
        }

        this.userModel = gltf.scene;

        // Find all bones in the model
        const userBones = {};
        this.userModel.traverse((node) => {
            if (node.isBone || node.type === 'Bone') {
                userBones[node.name] = node;
            }
        });

        // If no bones found, traverse for skinned meshes
        if (Object.keys(userBones).length === 0) {
            this.userModel.traverse((node) => {
                if (node.isSkinnedMesh && node.skeleton) {
                    for (const bone of node.skeleton.bones) {
                        userBones[bone.name] = bone;
                    }
                }
            });
        }

        // Build bone mapping
        this.boneMapping = this.mapBones(userBones);

        // Scale and position the model
        this.autoScaleModel();

        // Set up materials for shadows
        this.userModel.traverse((node) => {
            if (node.isMesh) {
                node.castShadow = true;
                node.receiveShadow = true;
            }
        });

        // Add to scene
        this.viewer.scene.add(this.userModel);

        // Hide default character
        this.hideDefaultCharacter();

        // Set up animation mixer for user model
        this.setupUserMixer();

        return this.boneMapping;
    }

    /**
     * Map user model bone names to our standard names
     */
    mapBones(userBones) {
        const mapping = {};
        const userBoneNames = Object.keys(userBones);

        for (const [standardName, aliases] of Object.entries(BONE_NAME_MAP)) {
            // Try exact match first
            if (userBones[standardName]) {
                mapping[standardName] = { userBone: userBones[standardName], confidence: 'exact' };
                continue;
            }

            // Try alias matching (case-insensitive)
            let found = false;
            for (const alias of aliases) {
                const match = userBoneNames.find(bn => bn.toLowerCase().replace(/[^a-z0-9]/g, '') === alias.toLowerCase().replace(/[^a-z0-9]/g, ''));
                if (match) {
                    mapping[standardName] = { userBone: userBones[match], confidence: 'alias' };
                    found = true;
                    break;
                }
            }

            // Try substring matching
            if (!found) {
                for (const alias of aliases) {
                    const match = userBoneNames.find(bn => bn.toLowerCase().includes(alias.toLowerCase()) || alias.toLowerCase().includes(bn.toLowerCase()));
                    if (match && !Object.values(mapping).some(m => m.userBone === userBones[match])) {
                        mapping[standardName] = { userBone: userBones[match], confidence: 'fuzzy' };
                        found = true;
                        break;
                    }
                }
            }
        }

        return mapping;
    }

    /**
     * Auto-scale model to fit our scene (target ~2m tall)
     */
    autoScaleModel() {
        const box = new THREE.Box3().setFromObject(this.userModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const height = size.y;

        if (height > 0) {
            const targetHeight = 2.0;
            const scale = targetHeight / height;
            this.userModel.scale.setScalar(scale);

            // Re-compute bounding box after scale
            box.setFromObject(this.userModel);
            const center = new THREE.Vector3();
            box.getCenter(center);

            // Position so feet are on the ground
            this.userModel.position.y = -box.min.y;
            this.userModel.position.x = -center.x;
            this.userModel.position.z = -center.z;
        }
    }

    /**
     * Retarget an animation clip from our skeleton to user's skeleton
     */
    retargetClip(clip) {
        const retargetedTracks = [];

        for (const track of clip.tracks) {
            // Parse track name: "BoneName.property"
            const dotIndex = track.name.lastIndexOf('.');
            const boneName = track.name.substring(0, dotIndex);
            const property = track.name.substring(dotIndex + 1);

            const mapped = this.boneMapping[boneName];
            if (mapped) {
                const newTrackName = `${mapped.userBone.name}.${property}`;
                const newTrack = track.clone();
                newTrack.name = newTrackName;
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
            // Find the skeleton root in the user model
            let skeletonRoot = this.userModel;
            this.userModel.traverse((node) => {
                if (node.isBone && !node.parent?.isBone) {
                    skeletonRoot = node;
                }
            });

            // Create a new mixer for the user model's skeleton root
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
        const total = Object.keys(BONE_NAME_MAP).length;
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
