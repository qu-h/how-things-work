import { createSceneModel } from '@htw/simulation-engine/core/scene';
import { scene } from './scene';

export { scene };
export const createModel = () => createSceneModel(scene);
