import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

/**
 * Export the current scene (skeleton + animations) to GLTF/GLB
 */
export function exportToGLTF(scene, animations = [], filename = 'aimotion_animation') {
    return new Promise((resolve, reject) => {
        const exporter = new GLTFExporter();
        const options = {
            binary: true,
            animations: animations,
            includeCustomExtensions: false,
        };

        exporter.parse(
            scene,
            (result) => {
                const blob = new Blob([result], { type: 'application/octet-stream' });
                downloadBlob(blob, `${filename}.glb`);
                resolve(blob);
            },
            (error) => {
                console.error('GLTF export error:', error);
                reject(error);
            },
            options
        );
    });
}

export function exportToGLTFJson(scene, animations = [], filename = 'aimotion_animation') {
    return new Promise((resolve, reject) => {
        const exporter = new GLTFExporter();
        exporter.parse(
            scene,
            (result) => {
                const json = JSON.stringify(result, null, 2);
                const blob = new Blob([json], { type: 'application/json' });
                downloadBlob(blob, `${filename}.gltf`);
                resolve(blob);
            },
            (error) => reject(error),
            { binary: false, animations }
        );
    });
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
