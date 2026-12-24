import seedRecipesJson from '../../PickyPantry/data/recipes.json';
import { ContactMessage, Recipe } from '../types/recipe';

const USER_RECIPES_KEY = 'pickypantry_user_recipes';
const MESSAGES_KEY = 'pickypantry_messages';

function sortRecipes(list: Recipe[]): Recipe[] {
  return [...list].sort((a, b) => {
    const aUser = a.isUserAdded ? 1 : 0;
    const bUser = b.isUserAdded ? 1 : 0;
    if (aUser !== bUser) return bUser - aUser;
    if (aUser === 1) return b.id - a.id;
    return a.id - b.id;
  });
}

export function getSeedRecipes(): Recipe[] {
  return (seedRecipesJson as Recipe[]).map((r) => ({
    ...r,
    isUserAdded: false,
  }));
}

export function readUserRecipes(): Recipe[] {
  try {
    const raw = localStorage.getItem(USER_RECIPES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((r) => ({ ...r, isUserAdded: true }))
      : [];
  } catch {
    return [];
  }
}

export function writeUserRecipes(recipes: Recipe[]): void {
  try {
    localStorage.setItem(USER_RECIPES_KEY, JSON.stringify(recipes));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function loadAllRecipes(): Recipe[] {
  return sortRecipes([...readUserRecipes(), ...getSeedRecipes()]);
}

export function addUserRecipe(
  recipeData: Omit<Recipe, 'id' | 'rating' | 'isUserAdded'>
): Recipe[] {
  const existing = readUserRecipes();
  const all = loadAllRecipes();
  const maxId = Math.max(
    100,
    ...all.map((r) => Number(r.id) || 0),
    ...existing.map((r) => Number(r.id) || 0)
  );
  const newRecipe: Recipe = {
    ...recipeData,
    id: maxId + 1,
    rating: 5.0,
    isUserAdded: true,
  };
  writeUserRecipes([...existing, newRecipe]);
  return loadAllRecipes();
}

export function removeUserRecipe(id: number): Recipe[] {
  const filtered = readUserRecipes().filter((r) => r.id !== id);
  writeUserRecipes(filtered);
  return loadAllRecipes();
}

export function saveContactMessage(msg: Omit<ContactMessage, 'created'>): void {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    const list: ContactMessage[] = raw ? JSON.parse(raw) : [];
    list.push({ ...msg, created: new Date().toISOString() });
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(list));
  } catch {
    // Gracefully ignore storage quota issues
  }
}
