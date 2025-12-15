import * as THREE from 'three';
import { XRControllerModelFactory } from 'three/examples/jsm/webxr/XRControllerModelFactory.js';

export function setupInteraction(renderer, scene, grabbableObjects) {
    const controller1 = renderer.xr.getController(0);
    const controller2 = renderer.xr.getController(1);

    const controllerModelFactory = new XRControllerModelFactory();

    const controllerGrip1 = renderer.xr.getControllerGrip(0);
    controllerGrip1.add(controllerModelFactory.createControllerModel(controllerGrip1));
    scene.add(controllerGrip1);

    const controllerGrip2 = renderer.xr.getControllerGrip(1);
    controllerGrip2.add(controllerModelFactory.createControllerModel(controllerGrip2));
    scene.add(controllerGrip2);

    const raycaster = new THREE.Raycaster();
    const tempMatrix = new THREE.Matrix4();

    const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
    const line = new THREE.Line(geometry);
    line.name = 'line';
    line.scale.z = 5;

    controller1.add(line.clone());
    controller2.add(line.clone());

    scene.add(controller1);
    scene.add(controller2);
    controller1.addEventListener('selectstart', onSelectStart);
    controller1.addEventListener('selectend', onSelectEnd);
    controller2.addEventListener('selectstart', onSelectStart);
    controller2.addEventListener('selectend', onSelectEnd);

    function onSelectStart(event) {
        const controller = event.target;
        
        if (controller.userData.selected !== undefined) return;

        const intersections = getIntersections(controller);

        if (intersections.length > 0) {
            const intersection = intersections[0];
            const object = intersection.object;
            let targetObject = object;
            while(targetObject.parent && targetObject.parent.type !== 'Scene' && !targetObject.userData.isGrabbable) {
                targetObject = targetObject.parent;
            }

            if (targetObject.userData.isGrabbable) {
                if (targetObject.userData.heldBy && targetObject.userData.heldBy !== controller) {
                    const otherController = targetObject.userData.heldBy;
                    otherController.userData.selected = undefined; 
                }

                controller.attach(targetObject);
                controller.userData.selected = targetObject;
                targetObject.userData.heldBy = controller;
            }
        }
    }

    function onSelectEnd(event) {
        const controller = event.target;
        if (controller.userData.selected !== undefined) {
            const object = controller.userData.selected;
            
            scene.attach(object);
            
            object.userData.heldBy = undefined;
            controller.userData.selected = undefined;
        }
    }

    function getIntersections(controller) {
        tempMatrix.identity().extractRotation(controller.matrixWorld);
        raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
        raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
        return raycaster.intersectObjects(grabbableObjects, true); // Recursive check
    }
}
