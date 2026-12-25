import { makeLab } from '../../transistor-control/model';

export const createSwitchModel = makeLab(0,
  pressed => pressed === 0 || pressed === 1,
  pressed => pressed ? 47000 : null);
