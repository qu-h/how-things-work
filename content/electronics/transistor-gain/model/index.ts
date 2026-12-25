import { makeLab } from '../../transistor-control/model';

export const resistors = [1000, 470, 220, 47];
export const createGainModel = makeLab(220,
  value => resistors.includes(value),
  kiloOhms => kiloOhms * 1000);
