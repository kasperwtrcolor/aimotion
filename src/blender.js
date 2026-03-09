import * as THREE from 'three';
import { generateMotionClip } from './bvhGenerator.js';

/**
 * Motion Blender - Stitches multiple motion clips with crossfade blending
 */
export class MotionBlender {
    constructor(mixer, blendDuration = 0.3) {
        this.mixer = mixer;
        this.blendDuration = blendDuration;
        this.actions = [];
        this.currentIndex = -1;
        this.isPlaying = false;
        this.onComplete = null;
        this.totalDuration = 0;
    }

    loadMotionSequence(motions, retargeter = null) {
        this.clear();
        this.totalDuration = 0;
        for (const motion of motions) {
            let clip = generateMotionClip(motion.id, motion.duration || 2.0, 30);
            if (retargeter) clip = retargeter.retargetClip(clip);
            const action = this.mixer.clipAction(clip);
            action.setLoop(THREE.LoopOnce);
            action.clampWhenFinished = true;
            action.enabled = true;
            action.setEffectiveWeight(0);
            this.actions.push({ action, motion, clip });
            this.totalDuration += motion.duration || 2.0;
        }
        return this.totalDuration;
    }

    play() {
        if (this.actions.length === 0) return;
        this.isPlaying = true;
        this.currentIndex = 0;
        const first = this.actions[0];
        first.action.reset();
        first.action.setEffectiveWeight(1);
        first.action.play();

        this.mixer.addEventListener('finished', (e) => {
            this.onActionFinished(e);
        });
    }

    onActionFinished(e) {
        if (!this.isPlaying) return;
        const nextIndex = this.currentIndex + 1;
        if (nextIndex < this.actions.length) {
            this.crossfadeTo(nextIndex);
        } else {
            this.isPlaying = false;
            if (this.onComplete) this.onComplete();
        }
    }

    crossfadeTo(index) {
        const current = this.actions[this.currentIndex];
        const next = this.actions[index];
        next.action.reset();
        next.action.setEffectiveWeight(1);
        next.action.play();
        current.action.crossFadeTo(next.action, this.blendDuration, true);
        this.currentIndex = index;
    }

    stop() {
        this.isPlaying = false;
        for (const { action } of this.actions) {
            action.stop();
        }
    }

    restart() {
        this.stop();
        this.mixer.stopAllAction();
        for (const { action } of this.actions) {
            action.reset();
            action.setEffectiveWeight(0);
        }
        this.play();
    }

    clear() {
        this.stop();
        this.mixer.stopAllAction();
        this.actions = [];
        this.currentIndex = -1;
        this.totalDuration = 0;
    }

    getProgress() {
        if (!this.isPlaying || this.actions.length === 0) return 0;
        let elapsed = 0;
        for (let i = 0; i < this.currentIndex; i++) {
            elapsed += this.actions[i].motion.duration || 2.0;
        }
        const current = this.actions[this.currentIndex];
        if (current?.action) elapsed += current.action.time;
        return Math.min(elapsed / this.totalDuration, 1);
    }
}
