import { setupScene } from './scene.js';
import { setupEnvironment, createObjects } from './objects.js';
import { setupInteraction } from './interaction.js';

init();

function init() {
    const { scene, camera, renderer } = setupScene();

    setupEnvironment(scene);
    const grabbableObjects = createObjects(scene);

    setupInteraction(renderer, scene, grabbableObjects);

    renderer.setAnimationLoop(render);

    function render() {
        renderer.render(scene, camera);
    }
}
