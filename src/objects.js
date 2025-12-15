import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function setupEnvironment(scene) {
    // Add lights
    const hemisphereLight = new THREE.HemisphereLight(0x606060, 0x404040);
    scene.add(hemisphereLight);

    const light = new THREE.DirectionalLight(0xffffff);
    light.position.set(1, 1, 1).normalize();
    scene.add(light);

    // Add floor
    const floorGeometry = new THREE.PlaneGeometry(10, 10);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0xeeeeee,
        roughness: 1.0,
        metalness: 0.0
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = - Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
}

export class ToyRobot {
    constructor(scene, position) {
        this.mesh = new THREE.Group();
        this.mesh.position.copy(position);

        // Head
        const headGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
        const headMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
        const head = new THREE.Mesh(headGeo, headMat);
        this.mesh.add(head);

        // Eyes
        const eyeGeo = new THREE.SphereGeometry(0.03, 16, 16);
        const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
        
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.05, 0.05, 0.1);
        head.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.05, 0.05, 0.1);
        head.add(rightEye);

        // Antenna
        const antGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.1);
        const antMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
        const antenna = new THREE.Mesh(antGeo, antMat);
        antenna.position.set(0, 0.15, 0);
        head.add(antenna);

        this.mesh.userData.isGrabbable = true;
        
        scene.add(this.mesh);
    }
}


export class FloatingCrystal {
    constructor(scene, position) {
        const geometry = new THREE.OctahedronGeometry(0.15);
        const material = new THREE.MeshPhongMaterial({ 
            color: 0x00ffff, 
            shininess: 100,
            transparent: true,
            opacity: 0.8
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
        this.mesh.userData.isGrabbable = true;

        scene.add(this.mesh);
    }
}

export function createObjects(scene) {
    const objects = [];

    for (let i = 0; i < 5; i++) {
        const x = (Math.random() - 0.5) * 2;
        const y = 1 + Math.random() * 0.5;
        const z = -1 - Math.random();
        
        if (Math.random() > 0.5) {
            objects.push(new ToyRobot(scene, new THREE.Vector3(x, y, z)).mesh);
        } else {
            objects.push(new FloatingCrystal(scene, new THREE.Vector3(x, y, z)).mesh);
        }
    }
    

    const tableGeo = new THREE.BoxGeometry(2, 0.05, 1);
    const tableMat = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, 0.8, -1);
    scene.add(table);
    
    const legGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.8);
    const legPositions = [
        [-0.9, 0.4, -0.4],
        [0.9, 0.4, -0.4],
        [-0.9, 0.4, 0.4],
        [0.9, 0.4, 0.4]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeo, tableMat);
        leg.position.set(...pos);
        scene.add(leg);
    });

    loadCustomGLB(scene, objects);

    return objects;
}

function loadCustomGLB(scene, grabbableObjects) {
    const loader = new GLTFLoader();
    const modelPath = 'model/untitled.glb'; 

    loader.load(
        modelPath,
        (gltf) => {
            const model = gltf.scene;
            
            model.scale.set(0.08, 0.08, 0.08); 
            model.position.set(2, 1.5, -1); 

            model.traverse((node) => {
                if (node.isMesh) {
                    node.castShadow = true;
                    node.receiveShadow = true;
                }
            });

            model.userData.isGrabbable = true;
            
            scene.add(model);
            grabbableObjects.push(model);
        },
        (xhr) => {
            console.log((xhr.loaded / xhr.total * 100) + '% loaded');
        },
        (error) => {
            console.error('An error occurred loading the GLB:', error);
        }
    );
}
