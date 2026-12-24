import { useEffect } from 'react';
import { Clock, Printer, Star, Users, X } from 'lucide-react';
import { Recipe } from '../types/recipe';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  onClose: () => void;
}

export default function RecipeDetailModal({
  recipe,
  onClose,
}: RecipeDetailModalProps) {
  useEffect(() => {
    if (!recipe) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [recipe, onClose]);

  if (!recipe) return null;

  return (
    <div
      className="print-recipe-modal fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="print-recipe-card relative bg-white rounded-2xl w-full max-w-[720px] max-h-[90vh] overflow-y-auto p-5 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close recipe details"
          className="no-print absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 border border-border-sage flex items-center justify-center text-text-muted hover:text-secondary hover:bg-bg-light transition-colors cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <img
          src={recipe.image}
          alt={recipe.title}
          className="w-full h-52 sm:h-64 object-cover rounded-xl mb-5"
        />

        <div className="flex items-center justify-between flex-wrap gap-2 text-sm text-text-muted mb-3">
          <span className="inline-block px-3 py-1 rounded-full font-bold text-xs bg-primary/12 text-primary">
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

        <h2 className="text-2xl sm:text-3xl font-bold text-secondary mb-2">
          {recipe.title}
        </h2>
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

        <div className="no-print flex flex-wrap justify-end gap-3 pt-4 border-t border-border-sage">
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
    </div>
  );
}
