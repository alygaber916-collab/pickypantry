import { Recipe } from '../types/recipe';

interface ConfirmDeleteModalProps {
  recipe: Recipe | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteModal({
  recipe,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!recipe) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-[420px] p-6 sm:p-7 shadow-2xl text-center">
        <h2 className="text-xl font-bold text-secondary mb-2">Delete Recipe?</h2>
        <p className="text-text-muted text-sm mb-6">
          This will permanently remove{' '}
          <span className="font-semibold text-secondary">&ldquo;{recipe.title}&rdquo;</span> from the shared database.
        </p>
        <div className="flex justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] px-5 py-2 rounded-lg border-2 border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[42px] px-5 py-2 rounded-lg bg-danger text-white text-sm font-semibold hover:bg-danger-dark transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
