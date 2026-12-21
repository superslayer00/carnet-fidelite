import AsyncStorage from "@react-native-async-storage/async-storage";
import { EMPTY_CARD, parseCard, type CardState } from "./lib/card";

const STORAGE_KEY = "carnet.card.v1";

export async function loadCard(): Promise<CardState> {
  try {
    return parseCard(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return EMPTY_CARD;
  }
}

export async function saveCard(card: CardState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(card));
  } catch {
    // Le stockage local peut échouer : l'écran reste utilisable sans sauvegarde.
  }
}
