import { Clock, Trash2 } from 'lucide-react';
import { Recipe } from '../types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  onView: (recipe: Recipe) => void;
  onDeleteRequest: (recipe: Recipe) => void;
}

export default function RecipeCard({
  recipe,
  onView,
  onDeleteRequest,
}: RecipeCardProps) {
  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-200 flex flex-col border border-border-sage/50">
      <div className="relative h-52 w-full overflow-hidden bg-border-sage/40">
        <img
          src={recipe.image}
          alt={recipe.title}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs sm:text-[13px] text-text-muted mb-2.5">
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full font-bold ${
              recipe.isUserAdded
                ? 'bg-primary/20 text-primary-dark'
                : 'bg-primary/10 text-primary'
            }`}
          >
            {recipe.isUserAdded ? 'User Added' : recipe.category}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />
            {recipe.prepTime} &bull; {recipe.difficulty}
          </span>
        </div>

        <h3 className="text-lg font-bold text-secondary mb-2 leading-snug">
          {recipe.title}
        </h3>
        <p className="text-sm text-text-muted mb-4 flex-1 leading-relaxed">
          {recipe.description}
        </p>

        <div className="flex items-center gap-2 mt-auto">
          <button
            type="button"
            onClick={() => onView(recipe)}
            className="flex-1 min-h-[42px] px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
          >
            View Recipe
          </button>
          {recipe.isUserAdded && (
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
