import * as THREE from 'three';

const BONE_NAMES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];

const BONE_HIERARCHY = { Hips: null, Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck', LeftShoulder: 'Spine2', LeftArm: 'LeftShoulder', LeftForeArm: 'LeftArm', LeftHand: 'LeftForeArm', RightShoulder: 'Spine2', RightArm: 'RightShoulder', RightForeArm: 'RightArm', RightHand: 'RightForeArm', LeftUpLeg: 'Hips', LeftLeg: 'LeftUpLeg', LeftFoot: 'LeftLeg', RightUpLeg: 'Hips', RightLeg: 'RightUpLeg', RightFoot: 'RightLeg' };

const BONE_POSITIONS = { Hips: [0, 1, 0], Spine: [0, 0.15, 0], Spine1: [0, 0.15, 0], Spine2: [0, 0.15, 0], Neck: [0, 0.1, 0], Head: [0, 0.15, 0], LeftShoulder: [0.05, 0.05, 0], LeftArm: [0.15, 0, 0], LeftForeArm: [0.25, 0, 0], LeftHand: [0.2, 0, 0], RightShoulder: [-0.05, 0.05, 0], RightArm: [-0.15, 0, 0], RightForeArm: [-0.25, 0, 0], RightHand: [-0.2, 0, 0], LeftUpLeg: [0.1, -0.05, 0], LeftLeg: [0, -0.4, 0], LeftFoot: [0, -0.4, 0], RightUpLeg: [-0.1, -0.05, 0], RightLeg: [0, -0.4, 0], RightFoot: [0, -0.4, 0] };

function createSkeleton() {
    const bones = [];
    const boneMap = {};
    for (const name of BONE_NAMES) {
        const bone = new THREE.Bone();
        bone.name = name;
        const pos = BONE_POSITIONS[name];
        bone.position.set(pos[0], pos[1], pos[2]);
        bones.push(bone);
        boneMap[name] = bone;
    }
    for (const name of BONE_NAMES) {
        const parentName = BONE_HIERARCHY[name];
        if (parentName && boneMap[parentName]) boneMap[parentName].add(boneMap[name]);
    }
    return { bones, root: boneMap['Hips'] };
}

function generateKeyframes(motionId, duration, fps) {
    const numFrames = Math.floor(duration * fps);
    const times = Array.from({ length: numFrames }, (_, i) => i / fps);
    const tracks = [];
    const q = new THREE.Quaternion();
    const euler = new THREE.Euler();

    for (const boneName of BONE_NAMES) {
        const values = [];
        const posValues = boneName === 'Hips' ? [] : null;

        for (let f = 0; f < numFrames; f++) {
            const t = f / numFrames;
            const phase = t * Math.PI * 2;
            const rot = getMotionRotation(motionId, boneName, phase, t);
            euler.set(rot[0], rot[1], rot[2]);
            q.setFromEuler(euler);
            values.push(q.x, q.y, q.z, q.w);
            if (posValues && boneName === 'Hips') {
                const pos = getMotionPosition(motionId, phase, t);
                posValues.push(pos[0], pos[1], pos[2]);
            }
        }

        tracks.push(new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values));
        if (posValues) tracks.push(new THREE.VectorKeyframeTrack(`${boneName}.position`, times, posValues));
    }

    return new THREE.AnimationClip(motionId, duration, tracks);
}

function getMotionPosition(motionId, phase, t) {
    const m = MOTION_PARAMS[motionId] || MOTION_PARAMS['idle_stand'];
    const x = (m.moveX || 0) * t;
    const y = 1 + (m.bounceY || 0) * Math.abs(Math.sin(phase * (m.cycleSpeed || 1)));
    const z = (m.moveZ || 0) * t;
    return [x, y, z];
}

function getMotionRotation(motionId, boneName, phase, t) {
    const m = MOTION_PARAMS[motionId] || MOTION_PARAMS['idle_stand'];
    const fn = m.rotations?.[boneName];
    if (fn) return fn(phase, t);
    if (boneName === 'Spine' || boneName === 'Spine1') return [0, Math.sin(phase) * 0.02, 0];
    return [0, 0, 0];
}

const S = Math.sin, C = Math.cos, PI = Math.PI;
const MOTION_PARAMS = {
    idle_stand: {
        bounceY: 0.01, cycleSpeed: 0.5, rotations: {
            Spine: (p) => [0, S(p * 0.5) * 0.02, 0], Head: (p) => [S(p * 0.3) * 0.03, S(p * 0.2) * 0.05, 0],
            LeftArm: (p) => [0, 0, S(p * 0.4) * 0.03 + 0.1], RightArm: (p) => [0, 0, S(p * 0.4) * -0.03 - 0.1]
        }
    },
    walk_normal: {
        bounceY: 0.03, moveZ: 2, cycleSpeed: 2, rotations: {
            LeftUpLeg: (p) => [S(p * 2) * 0.4, 0, 0], RightUpLeg: (p) => [-S(p * 2) * 0.4, 0, 0],
            LeftLeg: (p) => [Math.max(0, S(p * 2)) * 0.6, 0, 0], RightLeg: (p) => [Math.max(0, -S(p * 2)) * 0.6, 0, 0],
            LeftArm: (p) => [-S(p * 2) * 0.3, 0, 0.1], RightArm: (p) => [S(p * 2) * 0.3, 0, -0.1],
            Spine: (p) => [0, S(p * 2) * 0.05, 0]
        }
    },
    walk_slow: {
        bounceY: 0.02, moveZ: 1, cycleSpeed: 1, rotations: {
            LeftUpLeg: (p) => [S(p) * 0.25, 0, 0], RightUpLeg: (p) => [-S(p) * 0.25, 0, 0],
            LeftLeg: (p) => [Math.max(0, S(p)) * 0.3, 0, 0], RightLeg: (p) => [Math.max(0, -S(p)) * 0.3, 0, 0],
            LeftArm: (p) => [-S(p) * 0.15, 0, 0.1], RightArm: (p) => [S(p) * 0.15, 0, -0.1]
        }
    },
    walk_fast: {
        bounceY: 0.04, moveZ: 3, cycleSpeed: 3, rotations: {
            LeftUpLeg: (p) => [S(p * 3) * 0.5, 0, 0], RightUpLeg: (p) => [-S(p * 3) * 0.5, 0, 0],
            LeftLeg: (p) => [Math.max(0, S(p * 3)) * 0.7, 0, 0], RightLeg: (p) => [Math.max(0, -S(p * 3)) * 0.7, 0, 0],
            LeftArm: (p) => [-S(p * 3) * 0.4, 0, 0.15], RightArm: (p) => [S(p * 3) * 0.4, 0, -0.15]
        }
    },
    run_normal: {
        bounceY: 0.06, moveZ: 5, cycleSpeed: 3, rotations: {
            LeftUpLeg: (p) => [S(p * 3) * 0.7, 0, 0], RightUpLeg: (p) => [-S(p * 3) * 0.7, 0, 0],
            LeftLeg: (p) => [Math.max(0, S(p * 3)) * 1.0, 0, 0], RightLeg: (p) => [Math.max(0, -S(p * 3)) * 1.0, 0, 0],
            LeftArm: (p) => [-S(p * 3) * 0.6, 0, 0.3], RightArm: (p) => [S(p * 3) * 0.6, 0, -0.3],
            Spine: (p) => [-0.1, S(p * 3) * 0.08, 0]
        }
    },
    run_sprint: {
        bounceY: 0.08, moveZ: 8, cycleSpeed: 4, rotations: {
            LeftUpLeg: (p) => [S(p * 4) * 0.9, 0, 0], RightUpLeg: (p) => [-S(p * 4) * 0.9, 0, 0],
            LeftLeg: (p) => [Math.max(0, S(p * 4)) * 1.2, 0, 0], RightLeg: (p) => [Math.max(0, -S(p * 4)) * 1.2, 0, 0],
            LeftArm: (p) => [-S(p * 4) * 0.8, 0, 0.4], RightArm: (p) => [S(p * 4) * 0.8, 0, -0.4],
            Spine: (p) => [-0.2, S(p * 4) * 0.1, 0]
        }
    },
    jump_up: {
        bounceY: 0.5, cycleSpeed: 1, rotations: {
            LeftUpLeg: (p) => [S(p) * -0.3, 0, 0.05], RightUpLeg: (p) => [S(p) * -0.3, 0, -0.05],
            LeftLeg: (p) => [S(p) * 0.5, 0, 0], RightLeg: (p) => [S(p) * 0.5, 0, 0],
            LeftArm: (p) => [S(p) * -1.0, 0, 0.5], RightArm: (p) => [S(p) * -1.0, 0, -0.5],
            Spine: (p) => [S(p) * -0.1, 0, 0]
        }
    },
    jump_forward: {
        bounceY: 0.4, moveZ: 3, cycleSpeed: 1, rotations: {
            LeftUpLeg: (p) => [S(p) * -0.4, 0, 0.05], RightUpLeg: (p) => [S(p) * -0.4, 0, -0.05],
            LeftLeg: (p) => [S(p) * 0.6, 0, 0], RightLeg: (p) => [S(p) * 0.6, 0, 0],
            LeftArm: (p) => [-0.5 + S(p) * -0.5, 0, 0.3], RightArm: (p) => [-0.5 + S(p) * -0.5, 0, -0.3],
            Spine: (p) => [-0.15 + S(p) * -0.1, 0, 0]
        }
    },
    punch_jab: {
        bounceY: 0.02, cycleSpeed: 2, rotations: {
            RightArm: (p) => [-0.3 + S(p * 2) * -1.0, -0.5 + S(p * 2) * 0.5, -0.3],
            RightForeArm: (p) => [0, S(p * 2) * -0.5, -0.8 + S(p * 2) * 0.8],
            Spine: (p) => [0, S(p * 2) * 0.2, 0], LeftArm: () => [-0.3, 0, 0.3]
        }
    },
    punch_cross: {
        bounceY: 0.03, cycleSpeed: 1.5, rotations: {
            RightArm: (p) => [-0.5 + S(p * 1.5) * -0.8, -0.3 + S(p * 1.5) * 0.6, -0.3],
            RightForeArm: (p) => [0, 0, -1.0 + S(p * 1.5) * 1.0],
            Spine: (p) => [0, S(p * 1.5) * 0.3, 0], LeftArm: () => [-0.5, 0, 0.4],
            RightUpLeg: (p) => [0, S(p * 1.5) * 0.2, 0]
        }
    },
    kick_front: {
        bounceY: 0.05, cycleSpeed: 1.5, rotations: {
            RightUpLeg: (p) => [-0.5 + S(p * 1.5) * -1.0, 0, 0],
            RightLeg: (p) => [0.5 + S(p * 1.5) * -0.5, 0, 0],
            LeftArm: (p) => [S(p * 1.5) * -0.3, 0, 0.3], RightArm: (p) => [S(p * 1.5) * 0.3, 0, -0.3],
            Spine: (p) => [-0.05, 0, S(p * 1.5) * 0.05]
        }
    },
    kick_roundhouse: {
        bounceY: 0.05, cycleSpeed: 1, rotations: {
            Hips: (p) => [0, S(p) * 0.8, 0],
            RightUpLeg: (p) => [-0.3 + S(p) * -0.8, S(p) * 0.5, S(p) * -0.3],
            RightLeg: (p) => [0.3 + S(p) * -0.3, 0, 0],
            LeftArm: (p) => [S(p) * -0.5, 0, 0.5], RightArm: (p) => [S(p) * 0.3, 0, -0.5],
            Spine: (p) => [0, S(p) * 0.3, S(p) * 0.1]
        }
    },
    roll_forward: {
        bounceY: -0.3, cycleSpeed: 1, rotations: {
            Hips: (p) => [0, 0, 0], Spine: (p) => [p * -0.5, 0, 0],
            Spine1: (p) => [p * -0.3, 0, 0], Head: (p) => [p * -0.3, 0, 0],
            LeftUpLeg: (p) => [-0.5 + S(p) * -0.5, 0, 0], RightUpLeg: (p) => [-0.5 + S(p) * -0.5, 0, 0],
            LeftLeg: (p) => [0.8 + S(p) * 0.3, 0, 0], RightLeg: (p) => [0.8 + S(p) * 0.3, 0, 0],
            LeftArm: (p) => [-0.5, 0, 0.8], RightArm: (p) => [-0.5, 0, -0.8]
        }
    },
    dance_hip_hop: {
        bounceY: 0.08, cycleSpeed: 2, rotations: {
            Hips: (p) => [0, S(p * 2) * 0.3, 0],
            Spine: (p) => [S(p * 4) * 0.1, S(p * 2) * -0.2, S(p * 2) * 0.1],
            LeftArm: (p) => [-0.5 + S(p * 2) * 0.5, S(p * 4) * 0.3, 0.3 + S(p * 2) * 0.3],
            RightArm: (p) => [-0.5 + S(p * 2 + PI) * 0.5, S(p * 4 + PI) * 0.3, -0.3 + S(p * 2 + PI) * -0.3],
            LeftUpLeg: (p) => [S(p * 2) * 0.3, 0, S(p * 2) * 0.1],
            RightUpLeg: (p) => [S(p * 2 + PI) * 0.3, 0, S(p * 2 + PI) * -0.1],
            Head: (p) => [S(p * 4) * 0.05, S(p * 2) * 0.1, 0]
        }
    },
    wave_hand: {
        bounceY: 0.01, cycleSpeed: 3, rotations: {
            RightArm: () => [-2.5, 0, -0.3],
            RightForeArm: (p) => [0, 0, S(p * 3) * 0.4],
            RightHand: (p) => [S(p * 6) * 0.2, 0, 0],
            Head: (p) => [0, S(p * 2) * 0.1, S(p * 3) * 0.05]
        }
    },
    sword_slash: {
        bounceY: 0.03, cycleSpeed: 2, rotations: {
            RightArm: (p) => [-1.5 + S(p * 2) * 1.5, S(p * 2) * -0.5, -0.3],
            RightForeArm: () => [0, 0, -0.3],
            Spine: (p) => [0, S(p * 2) * 0.4, 0],
            LeftArm: () => [-0.3, 0, 0.4],
            RightUpLeg: (p) => [S(p * 2) * 0.1, 0, 0]
        }
    },
    cheer: {
        bounceY: 0.1, cycleSpeed: 2, rotations: {
            LeftArm: (p) => [-2.8 + S(p * 4) * 0.2, 0, 0.3 + S(p * 4) * 0.1],
            RightArm: (p) => [-2.8 + S(p * 4) * 0.2, 0, -0.3 + S(p * 4) * -0.1],
            LeftUpLeg: (p) => [S(p * 4) * 0.1, 0, 0], RightUpLeg: (p) => [S(p * 4 + PI) * 0.1, 0, 0],
            Spine: (p) => [S(p * 4) * 0.05, 0, 0], Head: (p) => [S(p * 4) * -0.1, 0, 0]
        }
    },
    crouch: {
        bounceY: -0.3, cycleSpeed: 0.5, rotations: {
            LeftUpLeg: () => [-1.2, 0, 0.1], RightUpLeg: () => [-1.2, 0, -0.1],
            LeftLeg: () => [2.0, 0, 0], RightLeg: () => [2.0, 0, 0],
            Spine: () => [-0.3, 0, 0], Head: () => [0.2, 0, 0],
            LeftArm: () => [-0.5, 0, 0.3], RightArm: () => [-0.5, 0, -0.3]
        }
    },
    fall_down: {
        bounceY: -0.5, cycleSpeed: 1, rotations: {
            Spine: (p, t) => [-t * 1.2, 0, t * 0.3],
            LeftArm: (p, t) => [t * -0.5, 0, t * 0.8], RightArm: (p, t) => [t * -0.3, 0, t * -0.8],
            LeftUpLeg: (p, t) => [t * -0.3, 0, 0], RightUpLeg: (p, t) => [t * 0.2, 0, 0],
            Head: (p, t) => [t * -0.5, t * 0.2, 0]
        }
    },
    ninja_run: {
        bounceY: 0.04, moveZ: 6, cycleSpeed: 3, rotations: {
            Spine: () => [-0.4, 0, 0],
            LeftArm: () => [0.8, 0, 0.2], RightArm: () => [0.8, 0, -0.2],
            LeftForeArm: () => [0, 0, 0.3], RightForeArm: () => [0, 0, -0.3],
            LeftUpLeg: (p) => [S(p * 3) * 0.8, 0, 0], RightUpLeg: (p) => [-S(p * 3) * 0.8, 0, 0],
            LeftLeg: (p) => [Math.max(0, S(p * 3)) * 1.0, 0, 0], RightLeg: (p) => [Math.max(0, -S(p * 3)) * 1.0, 0, 0]
        }
    },
    backflip: {
        bounceY: 0.6, cycleSpeed: 1, rotations: {
            Spine: (p) => [p * 0.5, 0, 0], Spine1: (p) => [p * 0.3, 0, 0],
            Head: (p) => [p * 0.2, 0, 0],
            LeftUpLeg: (p) => [S(p) * -0.5, 0, 0], RightUpLeg: (p) => [S(p) * -0.5, 0, 0],
            LeftLeg: (p) => [S(p) * 0.8, 0, 0], RightLeg: (p) => [S(p) * 0.8, 0, 0],
            LeftArm: (p) => [-1 + S(p) * -1.5, 0, 0.5], RightArm: (p) => [-1 + S(p) * -1.5, 0, -0.5]
        }
    },
    death_dramatic: {
        bounceY: -0.5, cycleSpeed: 0.5, rotations: {
            Spine: (p, t) => [t * -0.8, 0, t * 0.5],
            LeftArm: (p, t) => [t * -1, 0, t * 1.2], RightArm: (p, t) => [t * -0.5, 0, t * -1.0],
            LeftUpLeg: (p, t) => [t * -0.2, 0, t * 0.2], RightUpLeg: (p, t) => [t * 0.3, 0, t * -0.1],
            Head: (p, t) => [t * -1, t * 0.5, t * 0.3]
        }
    },
};

// Fallback: map unmapped motion IDs to closest params
const MOTION_ALIASES = {
    walk_backward: 'walk_slow', strafe_left: 'walk_slow', strafe_right: 'walk_slow',
    jump_side: 'jump_up', jump_land: 'jump_forward',
    punch_uppercut: 'punch_cross', block_high: 'crouch', combo_punch_kick: 'punch_jab',
    kick_side: 'kick_front', roll_backward: 'roll_forward', cartwheel: 'backflip',
    handstand: 'crouch', dance_spin: 'dance_hip_hop', dance_wave: 'dance_hip_hop',
    dance_moonwalk: 'walk_slow', wave_dance: 'dance_hip_hop',
    point: 'wave_hand', thumbs_up: 'wave_hand', clap: 'wave_hand', salute: 'wave_hand', bow: 'crouch',
    idle_look_around: 'idle_stand', fighting_stance: 'idle_stand',
    crawl: 'crouch', get_up: 'jump_up', sit_down: 'crouch', sit_cross_legged: 'crouch',
    throw_ball: 'punch_jab', catch_ball: 'wave_hand', swing_bat: 'sword_slash',
    dribble: 'walk_normal', soccer_kick: 'kick_front',
    shrug: 'wave_hand', scared: 'jump_up', angry_stomp: 'walk_fast', cry: 'idle_stand', laugh: 'cheer',
    ninja_flip: 'backflip', wall_jump: 'jump_up',
    pick_up: 'crouch', push: 'walk_slow', pull: 'walk_slow', open_door: 'wave_hand', climb_ladder: 'walk_slow',
    sword_thrust: 'sword_slash', bow_draw: 'wave_hand', gun_shoot: 'punch_jab', shield_block: 'crouch',
    knocked_out: 'death_dramatic', climb_wall: 'walk_slow', swim: 'dance_hip_hop',
    flying: 'jump_up', typing: 'idle_stand', drink: 'wave_hand'
};

// Register aliases
for (const [alias, target] of Object.entries(MOTION_ALIASES)) {
    if (!MOTION_PARAMS[alias]) MOTION_PARAMS[alias] = MOTION_PARAMS[target];
}

export function generateMotionClip(motionId, duration = 2.0, fps = 30) {
    return generateKeyframes(motionId, duration, fps);
}

export { createSkeleton, BONE_NAMES };
