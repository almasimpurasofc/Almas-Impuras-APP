/* Kit usado na mesa de teste da extensão: a nossa camada (obr-sdk.js) sobre uma porta de memória. */
import './obr-teste-porta.js';
import * as kit from '../src/obr-sdk.js';
const T = window.top;
const OBR = kit.default, E = T.__obr;
const ler = OBR.scene.local.getItems; OBR.scene.local.getItems = f => { if (!Array.isArray(f)) E.leiturasLocais = (E.leiturasLocais || 0) + 1; return ler(f); };
OBR._ouve = (k, f) => E.ouve(k, f, window); T.__obrEmite = E.emite;
OBR.tool.getActiveTool = async () => 'x'; OBR.tool.getActiveToolMode = async () => undefined;
export default OBR;
export const { Command, buildPath, buildText, buildEffect, buildImage } = kit;
