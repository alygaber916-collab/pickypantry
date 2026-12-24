import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  CakeSlice,
  ChefHat,
  Coffee,
  Plus,
  Salad,
  Search,
  Zap,
} from 'lucide-react';
import RecipeCard from '../components/RecipeCard';
import { Recipe, RecipeCategory } from '../types/recipe';

interface HomePageProps {
  recipes: Recipe[];
  loading: boolean;
  loadError: string;
  canDelete: (recipe: Recipe) => boolean;
  onRetry: () => void;
  onSearchSubmit: (query: string) => void;
  onCategorySelect: (category: RecipeCategory) => void;
  onBrowseAll: () => void;
  onOpenAddRecipe: () => void;
  onViewRecipe: (recipe: Recipe) => void;
  onDeleteRequest: (recipe: Recipe) => void;
}

const FEATURED_CATEGORIES: {
  name: RecipeCategory;
  Icon: typeof ChefHat;
}[] = [
  { name: 'Main Course', Icon: ChefHat },
  { name: 'Healthy', Icon: Salad },
  { name: 'Quick & Easy', Icon: Zap },
  { name: 'Breakfast', Icon: Coffee },
  { name: 'Dessert', Icon: CakeSlice },
];

export default function HomePage({
  recipes,
  loading,
  loadError,
  canDelete,
  onRetry,
  onSearchSubmit,
  onCategorySelect,
  onBrowseAll,
  onOpenAddRecipe,
  onViewRecipe,
  onDeleteRequest,
}: HomePageProps) {
  const [query, setQuery] = useState('');
  const trendingRecipes = recipes.slice(0, 6);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(query.trim());
  };

  return (
    <div>
      {/* Hero */}
      <section
        className="relative text-white py-14 sm:py-20 px-4 text-center bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(31,77,49,0.88), rgba(47,107,69,0.78)), url('https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=1400&q=80')",
        }}
      >
        <div className="max-w-[1200px] mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4 tracking-tight">
            Cook Smarter with What&rsquo;s in Your Pantry
          </h1>
          <p className="text-base sm:text-lg max-w-[650px] mx-auto mb-8 text-white/95">
            Discover curated recipes, filter by ingredients you already have, and share your own favorite dishes with the community.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row max-w-[600px] mx-auto gap-2.5 mb-6"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ingredients separated by commas (e.g. lentils, rice)..."
                title="Search by recipe or ingredients, separated by commas (e.g. lentils, rice)..."
                className="w-full pl-10 pr-4 py-3.5 rounded-lg bg-white text-secondary placeholder:text-text-muted/80 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <button
              type="submit"
              className="min-h-[48px] px-7 py-3 rounded-lg bg-primary text-white font-semibold hover:bg-primary-dark transition-colors cursor-pointer whitespace-nowrap shadow-md"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onBrowseAll}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-secondary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
            >
              Browse All Recipes
            </button>
            <button
              type="button"
              onClick={onOpenAddRecipe}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-white text-primary border-2 border-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Your Recipe
            </button>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-12 sm:py-14 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-7">
            <h2 className="text-2xl sm:text-3xl font-bold text-secondary">
              Featured Categories
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
            {FEATURED_CATEGORIES.map(({ name, Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => onCategorySelect(name)}
                className="bg-white p-5 rounded-xl text-center shadow-[0_4px_16px_rgba(0,0,0,0.08)] border-2 border-transparent hover:border-primary hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col items-center gap-2.5"
              >
                <span className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </span>
                <span className="font-bold text-secondary text-sm sm:text-base">
                  {name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Recipes */}
      <section className="py-12 sm:py-14 px-4 sm:px-6 bg-white border-y border-border-sage/60">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-7">
            <h2 className="text-2xl sm:text-3xl font-bold text-secondary">
              Trending Recipes
            </h2>
            <button
              type="button"
              onClick={onBrowseAll}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg border-2 border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors cursor-pointer"
            >
              View All Recipes
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="bg-bg-light rounded-xl p-10 text-center border border-border-sage/60">
              <p className="text-text-muted font-medium">Loading recipes from the server...</p>
            </div>
          ) : loadError ? (
            <div className="bg-bg-light rounded-xl p-10 text-center border border-danger/25">
              <p className="text-danger font-medium mb-4">{loadError}</p>
              <button
                type="button"
                onClick={onRetry}
                className="min-h-[40px] px-5 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {trendingRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  canDelete={canDelete(recipe)}
                  onView={onViewRecipe}
                  onDeleteRequest={onDeleteRequest}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 sm:py-14 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-secondary text-center mb-8">
            How PickyPantry Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '1',
                title: 'Search Ingredients',
                desc: 'Type whatever you have on hand and filter by category or difficulty level.',
              },
              {
                num: '2',
                title: 'Cook Step-by-Step',
                desc: 'Follow clear, printable instructions with exact prep times and serving sizes.',
              },
              {
                num: '3',
                title: 'Share Your Own',
                desc: 'Sign in and use + Add Recipe to save your dishes to the shared community database.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-white p-7 rounded-xl text-center shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-border-sage/50"
              >
                <div className="w-11 h-11 rounded-full bg-primary text-white inline-flex items-center justify-center font-extrabold text-lg mb-4">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold text-secondary mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
