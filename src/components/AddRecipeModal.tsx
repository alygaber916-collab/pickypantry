import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORIES,
  DIFFICULTIES,
  Recipe,
  RecipeCategory,
  RecipeDifficulty,
} from '../types/recipe';
import { ApiError } from '../utils/api';

interface AddRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    recipe: Omit<Recipe, 'id' | 'rating' | 'isUserAdded' | 'user_id' | 'authorName'>
  ) => Promise<void>;
  onRequireAuth: (message: string) => void;
  onNotify: (message: string, type: 'success' | 'error') => void;
}

interface FormErrors {
  title?: boolean;
  prepTime?: boolean;
  servings?: boolean;
  image?: boolean;
  description?: boolean;
  ingredients?: boolean;
  instructions?: boolean;
}

export default function AddRecipeModal({
  isOpen,
  onClose,
  onSave,
  onRequireAuth,
  onNotify,
}: AddRecipeModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RecipeCategory>('Main Course');
  const [difficulty, setDifficulty] = useState<RecipeDifficulty>('Easy');
  const [prepTime, setPrepTime] = useState('');
  const [servings, setServings] = useState('2');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [instructionsText, setInstructionsText] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setTitle('');
    setCategory('Main Course');
    setDifficulty('Easy');
    setPrepTime('');
    setServings('2');
    setImage('');
    setDescription('');
    setIngredientsText('');
    setInstructionsText('');
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanTime = prepTime.trim();
    const parsedServings = parseInt(servings, 10);
    const cleanImage = image.trim();
    const cleanDesc = description.trim();
    const ingredientsList = ingredientsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const instructionsList = instructionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const titleRegex = /^[a-zA-Z0-9\s,&'\-]{3,80}$/;
    const timeRegex = /^\d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)$/i;
    const urlRegex = /^https?:\/\/.+/i;

    const nextErrors: FormErrors = {
      title: !titleRegex.test(cleanTitle),
      prepTime: !timeRegex.test(cleanTime),
      servings: isNaN(parsedServings) || parsedServings < 1 || parsedServings > 50,
      image: cleanImage !== '' && !urlRegex.test(cleanImage),
      description: cleanDesc.length < 10,
      ingredients: ingredientsList.length < 2,
      instructions: instructionsList.length < 2,
    };

    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      onNotify('Please fix the highlighted validation errors.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        title: cleanTitle,
        category,
        difficulty,
        prepTime: cleanTime,
        servings: parsedServings,
        image: cleanImage,
        description: cleanDesc,
        ingredients: ingredientsList,
        instructions: instructionsList,
      });
      resetForm();
      onClose();
      onNotify(`"${cleanTitle}" saved to the shared database!`, 'success');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onClose();
        onRequireAuth('Your session expired. Please sign in again to save your recipe.');
      } else {
        onNotify(
          err instanceof Error ? err.message : 'Could not save recipe.',
          'error'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-5 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative bg-white rounded-2xl w-full max-w-[720px] max-h-[90vh] overflow-y-auto p-5 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white border border-border-sage flex items-center justify-center text-text-muted hover:text-secondary hover:bg-bg-light transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-secondary mb-5">Add a New Recipe</h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="rec-title" className="block font-semibold text-sm text-secondary mb-1.5">
              Recipe Title *
            </label>
            <input
              id="rec-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Garlic Butter Pasta"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.title && (
              <p className="text-danger text-xs mt-1">
                Title must be at least 3 characters (letters, numbers, spaces).
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-category" className="block font-semibold text-sm text-secondary mb-1.5">
                Category *
              </label>
              <select
                id="rec-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as RecipeCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rec-difficulty" className="block font-semibold text-sm text-secondary mb-1.5">
                Difficulty *
              </label>
              <select
                id="rec-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as RecipeDifficulty)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-time" className="block font-semibold text-sm text-secondary mb-1.5">
                Prep Time *
              </label>
              <input
                id="rec-time"
                type="text"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="e.g. 25 mins"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {errors.prepTime && (
                <p className="text-danger text-xs mt-1">
                  Enter prep time like &quot;25 mins&quot; or &quot;1 hour&quot;.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="rec-servings" className="block font-semibold text-sm text-secondary mb-1.5">
                Servings *
              </label>
              <input
                id="rec-servings"
                type="number"
                min={1}
                max={50}
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {errors.servings && (
                <p className="text-danger text-xs mt-1">Servings must be between 1 and 50.</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="rec-image" className="block font-semibold text-sm text-secondary mb-1.5">
              Image URL (optional)
            </label>
            <input
              id="rec-image"
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.image && (
              <p className="text-danger text-xs mt-1">
                Please enter a valid http/https image URL.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="rec-desc" className="block font-semibold text-sm text-secondary mb-1.5">
              Short Description *
            </label>
            <textarea
              id="rec-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your dish..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.description && (
              <p className="text-danger text-xs mt-1">
                Description must be at least 10 characters.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="rec-ingredients" className="block font-semibold text-sm text-secondary mb-1.5">
              Ingredients (one per line) *
            </label>
            <textarea
              id="rec-ingredients"
              rows={4}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder={'2 cups pasta\n3 cloves garlic\n2 tbsp butter'}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.ingredients && (
              <p className="text-danger text-xs mt-1">Please list at least 2 ingredients.</p>
            )}
          </div>

          <div>
            <label htmlFor="rec-instructions" className="block font-semibold text-sm text-secondary mb-1.5">
              Instructions (one step per line) *
            </label>
            <textarea
              id="rec-instructions"
              rows={4}
              value={instructionsText}
              onChange={(e) => setInstructionsText(e.target.value)}
              placeholder={'Boil pasta in salted water.\nMelt butter and sauté garlic.'}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.instructions && (
              <p className="text-danger text-xs mt-1">
                Please provide at least 2 instruction steps.
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 py-2.5 rounded-lg border-2 border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Save Recipe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
