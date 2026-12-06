import { fetchCachedJsonWithRetry, getResourcesUrl } from "../../shared/utils.ts";

// Excel tables are immutable game assets. Cache-first avoids repeating remote requests
// whenever the story player is opened again; failures are surfaced without retry storms.
async function getExcel<T = any>(fileName: string): Promise<T> {
  return fetchCachedJsonWithRetry<T>(getResourcesUrl("excel", fileName), fileName);
}

export const excelApi = {
  getBGNameExcel() { return getExcel("ScenarioBGNameExcel.json"); },
  getCharacterNameExcel() { return getExcel("ScenarioCharacterNameExcel.json"); },
  getBGMExcel() { return getExcel("BGMExcel.json"); },
  getTransitionExcel() { return getExcel("ScenarioTransitionExcel.json"); },
  getBGEffectExcel() { return getExcel("ScenarioBGEffectExcel.json"); },
  getEmotionExcel() { return getExcel("ScenarioCharacterEmotionExcel.json"); },
  getVideoExcel() { return getExcel("VideoExcel.json"); },
};
