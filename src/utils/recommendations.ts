import { Recipe } from '../types/recipe';

const STAPLE_INGREDIENTS = [
  'lentils', 'rice', 'eggs', 'egg', 'tomato', 'tomatoes', 'pasta', 'macaroni',
  'spaghetti', 'linguine', 'penne', 'noodles', 'garlic', 'chicken', 'onion',
  'onions', 'potato', 'potatoes', 'chickpeas', 'lemon', 'lime', 'olive oil',
  'spinach', 'beef', 'salmon', 'shrimp', 'tofu', 'quinoa', 'oats', 'banana',
  'cheese', 'mozzarella', 'feta', 'parmesan', 'halloumi', 'cheddar', 'chocolate',
  'butter', 'cream', 'yogurt', 'honey', 'soy sauce', 'peanut butter', 'cucumber',
  'carrot', 'carrots', 'broccoli', 'bell pepper', 'olives', 'basil', 'parsley',
  'cumin', 'cinnamon', 'ginger', 'avocado', 'fava beans', 'molokhia', 'pistachio',
  'pistachios', 'mascarpone', 'milk', 'vanilla', 'bread', 'flatbread', 'tortilla',
];

function extractStaples(recipe: Recipe): Set<string> {
  const found = new Set<string>();
  const joined = (recipe.ingredients || []).join(' ').toLowerCase();
  for (const staple of STAPLE_INGREDIENTS) {
    if (joined.includes(staple)) {
      const normalized = staple
        .replace(/tomatoes$/, 'tomato')
        .replace(/onions$/, 'onion')
        .replace(/potatoes$/, 'potato')
        .replace(/carrots$/, 'carrot')
        .replace(/pistachios$/, 'pistachio')
        .replace(/^egg$/, 'eggs')
        .replace(/macaroni|spaghetti|linguine|penne|noodles/, 'pasta');
      found.add(normalized);
    }
  }
  return found;
}

export function getRelatedRecipes(
  recipe: Recipe,
  allRecipes: Recipe[],
  limit = 4
): Recipe[] {
  const targetStaples = extractStaples(recipe);

  return allRecipes
    .filter((candidate) => candidate.id !== recipe.id)
    .map((candidate) => {
      const candStaples = extractStaples(candidate);
      let overlapCount = 0;
      for (const s of targetStaples) {
        if (candStaples.has(s)) overlapCount++;
      }
      const sameCategory = candidate.category === recipe.category ? 3 : 0;
      const sameDifficulty = candidate.difficulty === recipe.difficulty ? 0.5 : 0;
      const score = sameCategory + overlapCount * 2 + sameDifficulty;
      return { recipe: candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.recipe.rating || 0) - (a.recipe.rating || 0);
    })
    .slice(0, limit)
    .map((entry) => entry.recipe);
}
