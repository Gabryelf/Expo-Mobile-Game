import AsyncStorage from '@react-native-async-storage/async-storage';

import { emptyResearch, type ClassId, type ResearchState } from './game/config';

export type Save = {
  gold: number;
  research: ResearchState;
  lastClass: ClassId;
  sound: boolean;
  bestTime: number;
  totalKills: number;
};

const KEY = 'magic-survival/save-1';

export const newSave: Save = {
  gold: 0,
  research: emptyResearch(),
  lastClass: 'wizard',
  sound: true,
  bestTime: 0,
  totalKills: 0,
};

export async function loadSave(): Promise<Save> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { ...newSave, research: emptyResearch() };
    const saved = JSON.parse(raw) as Partial<Save>;
    return {
      ...newSave,
      ...saved,
      research: { ...emptyResearch(), ...saved.research },
    };
  } catch {
    return { ...newSave, research: emptyResearch() };
  }
}

export function storeSave(save: Save) {
  AsyncStorage.setItem(KEY, JSON.stringify(save)).catch(() => {});
}
