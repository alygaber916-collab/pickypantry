export type RecipeCategory =
  | 'Main Course'
  | 'Healthy'
  | 'Quick & Easy'
  | 'Breakfast'
  | 'Dessert';

export type RecipeDifficulty = 'Easy' | 'Medium' | 'Hard';

export type PageRoute = 'home' | 'recipes' | 'about' | 'contact';

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Recipe {
  id: number;
  title: string;
  category: RecipeCategory;
  difficulty: RecipeDifficulty;
  prepTime: string;
  servings: number;
  rating: number;
  image: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  isUserAdded?: boolean;
  user_id?: number | null;
  authorName?: string;
}

export interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export const CATEGORIES: RecipeCategory[] = [
  'Main Course',
  'Healthy',
  'Quick & Easy',
  'Breakfast',
  'Dessert',
];

export const DIFFICULTIES: RecipeDifficulty[] = ['Easy', 'Medium', 'Hard'];

export const DEFAULT_RECIPE_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80';
