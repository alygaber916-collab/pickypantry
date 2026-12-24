import { useMemo } from 'react';
import { Plus, Search } from 'lucide-react';
import RecipeCard from '../components/RecipeCard';
import { CATEGORIES, DIFFICULTIES, Recipe } from '../types/recipe';

interface RecipesPageProps {
  recipes: Recipe[];
  loading: boolean;
  loadError: string;
  canDelete: (recipe: Recipe) => boolean;
  onRetry: () => void;
  searchQuery: string;
  selectedCategory: string;
  selectedDifficulty: string;
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: string) => void;
  onDifficultyChange: (diff: string) => void;
  onOpenAddRecipe: () => void;
  onViewRecipe: (recipe: Recipe) => void;
  onDeleteRequest: (recipe: Recipe) => void;
}

export default function RecipesPage({
  recipes,
  loading,
  loadError,
  canDelete,
  onRetry,
  searchQuery,
  selectedCategory,
  selectedDifficulty,
  onSearchChange,
  onCategoryChange,
  onDifficultyChange,
  onOpenAddRecipe,
  onViewRecipe,
  onDeleteRequest,
}: RecipesPageProps) {
  const filteredRecipes = useMemo(() => {
    const terms = searchQuery
      .toLowerCase()
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const countMatches = (r: Recipe) =>
      terms.filter(
        (t) =>
          r.title.toLowerCase().includes(t) ||
          r.description.toLowerCase().includes(t) ||
          r.ingredients.some((i) => i.toLowerCase().includes(t))
      ).length;

    const list = recipes.filter((r) => {
      const matchesQuery = terms.length === 0 || countMatches(r) > 0;
      const matchesCat =
        selectedCategory === 'All' || r.category === selectedCategory;
      const matchesDiff =
        selectedDifficulty === 'All' || r.difficulty === selectedDifficulty;
      return matchesQuery && matchesCat && matchesDiff;
    });

    if (terms.length > 1) {
      list.sort((a, b) => countMatches(b) - countMatches(a));
    }

    return list;
  }, [recipes, searchQuery, selectedCategory, selectedDifficulty]);

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 flex-1">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-7">
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary">
            Browse Recipes
          </h1>
          <button
            type="button"
            onClick={onOpenAddRecipe}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Recipe
          </button>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-border-sage/50 flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search title, description, or ingredients (comma separated)..."
              title="Search title, description, or ingredient. Separate several with commas..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-border-sage text-sm sm:text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-border-sage bg-white text-secondary text-sm sm:text-base md:w-52 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => onDifficultyChange(e.target.value)}
            aria-label="Filter by difficulty"
            className="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-border-sage bg-white text-secondary text-sm sm:text-base md:w-48 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="All">All Difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center border border-border-sage/60 shadow-sm">
            <p className="text-text-muted font-medium">Loading recipes from the server...</p>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-xl p-10 text-center border border-danger/25 shadow-sm">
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
          <>
            <p className="text-sm font-semibold text-text-muted mb-5">
              Showing {filteredRecipes.length} recipe{filteredRecipes.length === 1 ? '' : 's'}
            </p>

            {filteredRecipes.length === 0 ? (
              <div className="bg-white rounded-xl p-10 text-center border border-border-sage/60 shadow-sm">
                <p className="text-text-muted">
                  No recipes found matching your filters. Try adjusting your search or adding your own!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRecipes.map((recipe) => (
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
          </>
        )}
      </div>
    </section>
  );
}
