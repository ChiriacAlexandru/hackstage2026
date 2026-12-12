import { exp } from '../experience/state';
/** Smoothed pointer in [-1,1]; the clock writes exp.pointer, scenes damp it themselves. */
export const getPointer = () => exp.pointer;
