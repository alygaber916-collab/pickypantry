import { Trash2 } from 'lucide-react';
import { DEFAULT_RECIPE_IMAGE, Recipe } from '../types/recipe';
import { sanitizeImageUrl } from '../utils/api';

interface RecipeCardProps {
  recipe: Recipe;
  canDelete: boolean;
  onView: (recipe: Recipe) => void;
  onDeleteRequest: (recipe: Recipe) => void;
}

export default function RecipeCard({
  recipe,
  canDelete,
  onView,
  onDeleteRequest,
}: RecipeCardProps) {
  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-200 flex flex-col border border-border-sage/50">
      <div className="relative h-52 w-full overflow-hidden bg-border-sage/40">
        <img
          src={sanitizeImageUrl(recipe.image, DEFAULT_RECIPE_IMAGE)}
          alt={recipe.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs sm:text-[13px] font-semibold text-primary mb-2">
          {recipe.category} &middot; {recipe.prepTime} &middot; {recipe.difficulty}
        </p>

        <h3 className="text-lg font-bold text-secondary mb-2 leading-snug">
          {recipe.title}
        </h3>
        <p className="text-sm text-text-muted mb-3 flex-1 leading-relaxed">
          {recipe.description}
        </p>

        {recipe.authorName && (
          <p className="text-xs font-medium text-text-muted/85 mb-4">
            By {recipe.authorName}
          </p>
        )}

        <div className="flex items-center gap-2 mt-auto">
          <button
            type="button"
            onClick={() => onView(recipe)}
            className="flex-1 min-h-[42px] px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
          >
            View Recipe
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={() => onDeleteRequest(recipe)}
              aria-label={`Delete ${recipe.title}`}
              className="min-h-[42px] px-3.5 py-2 rounded-lg bg-danger text-white text-sm font-semibold hover:bg-danger-dark transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Delete</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
