import { useEffect, useMemo, useRef } from 'react';
import { Clock, Printer, Star, Trash2, Users, X } from 'lucide-react';
import { DEFAULT_RECIPE_IMAGE, Recipe } from '../types/recipe';
import { sanitizeImageUrl } from '../utils/api';
import { getRelatedRecipes } from '../utils/recommendations';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  allRecipes: Recipe[];
  canDelete: boolean;
  onClose: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onDeleteRequest: (recipe: Recipe) => void;
}

export default function RecipeDetailModal({
  recipe,
  allRecipes,
  canDelete,
  onClose,
  onSelectRecipe,
  onDeleteRequest,
}: RecipeDetailModalProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!recipe) return;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [recipe, onClose]);

  const relatedRecipes = useMemo(() => {
    if (!recipe) return [];
    return getRelatedRecipes(recipe, allRecipes, 4);
  }, [recipe, allRecipes]);

  if (!recipe) return null;

  return (
    <div
      className="print-recipe-modal fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-detail-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={scrollRef}
        className="print-recipe-card relative bg-white rounded-2xl w-full max-w-[760px] max-h-[90vh] overflow-y-auto p-5 sm:p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close recipe details"
          className="no-print absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 border border-border-sage flex items-center justify-center text-text-muted hover:text-secondary hover:bg-bg-light transition-colors cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <img
          src={sanitizeImageUrl(recipe.image, DEFAULT_RECIPE_IMAGE)}
          alt={recipe.title}
          referrerPolicy="no-referrer"
          className="w-full h-52 sm:h-64 object-cover rounded-xl mb-5"
        />

        <div className="flex items-center justify-between flex-wrap gap-2 text-sm text-text-muted mb-2.5">
          <span className="font-bold text-primary">
            {recipe.category}
          </span>
          <div className="flex items-center flex-wrap gap-3">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {recipe.prepTime}
            </span>
            <span>{recipe.difficulty}</span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-4 h-4" />
              Serves {recipe.servings}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-secondary">
              <Star className="w-4 h-4 fill-accent text-accent" />
              {recipe.rating}
            </span>
          </div>
        </div>

        <h2
          id="recipe-detail-heading"
          className="text-2xl sm:text-3xl font-bold text-secondary mb-1.5"
        >
          {recipe.title}
        </h2>
        {recipe.authorName && (
          <p className="text-sm font-medium text-text-muted mb-3">
            Shared by {recipe.authorName}
          </p>
        )}
        <p className="text-text-muted mb-6 leading-relaxed">{recipe.description}</p>

        <h3 className="text-lg font-bold text-secondary mb-2.5">Ingredients</h3>
        <ul className="list-disc list-inside space-y-1.5 text-secondary/90 mb-6 pl-1">
          {recipe.ingredients.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>

        <h3 className="text-lg font-bold text-secondary mb-2.5">Instructions</h3>
        <ol className="list-decimal list-inside space-y-2.5 text-secondary/90 mb-6 pl-1 leading-relaxed">
          {recipe.instructions.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border-sage">
          <div>
            {canDelete && (
              <button
                type="button"
                onClick={() => onDeleteRequest(recipe)}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-lg bg-danger text-white text-sm font-semibold hover:bg-danger-dark transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Delete Recipe
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-lg bg-secondary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Recipe
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 py-2.5 rounded-lg border-2 border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

        {relatedRecipes.length > 0 && (
          <div className="no-print mt-7 pt-6 border-t border-border-sage">
            <h3 className="text-lg font-bold text-secondary mb-3.5">
              Related Recipes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {relatedRecipes.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectRecipe(rel)}
                  className="text-left flex items-center gap-3 p-2.5 rounded-xl border border-border-sage bg-bg-light hover:border-primary hover:bg-white transition-colors cursor-pointer"
                >
                  <img
                    src={sanitizeImageUrl(rel.image, DEFAULT_RECIPE_IMAGE)}
                    alt={rel.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-primary truncate">
                      {rel.category} &middot; {rel.prepTime}
                    </p>
                    <p className="text-sm font-bold text-secondary leading-snug line-clamp-2">
                      {rel.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
