import { useCallback, useRef, useState } from 'react';
import AddRecipeModal from './components/AddRecipeModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import Footer from './components/Footer';
import Header from './components/Header';
import RecipeDetailModal from './components/RecipeDetailModal';
import ToastContainer from './components/ToastContainer';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import DataViewPage from './pages/DataViewPage';
import HomePage from './pages/HomePage';
import RecipesPage from './pages/RecipesPage';
import { PageRoute, Recipe, RecipeCategory, ToastItem } from './types/recipe';
import { addUserRecipe, loadAllRecipes, removeUserRecipe } from './utils/storage';

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [recipes, setRecipes] = useState<Recipe[]>(() => loadAllRecipes());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipeToDelete, setRecipeToDelete] = useState<Recipe | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const navigate = (page: PageRoute) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeroSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    navigate('recipes');
  };

  const handleCategorySelect = (category: RecipeCategory) => {
    setSelectedCategory(category);
    setSearchQuery('');
    setSelectedDifficulty('All');
    navigate('recipes');
  };

  const handleSaveRecipe = (
    data: Omit<Recipe, 'id' | 'rating' | 'isUserAdded'>
  ) => {
    setRecipes(addUserRecipe(data));
  };

  const handleConfirmDelete = () => {
    if (!recipeToDelete) return;
    setRecipes(removeUserRecipe(recipeToDelete.id));
    if (selectedRecipe?.id === recipeToDelete.id) {
      setSelectedRecipe(null);
    }
    setRecipeToDelete(null);
    notify('Recipe removed.', 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-secondary">
      <div className={selectedRecipe ? 'print-hidden-when-modal flex flex-col flex-1' : 'flex flex-col flex-1'}>
        <Header
          activePage={activePage}
          onNavigate={navigate}
          onOpenAddRecipe={() => setIsAddModalOpen(true)}
        />

        <main className="flex-1 flex flex-col">
          {activePage === 'home' && (
            <HomePage
              recipes={recipes}
              onSearchSubmit={handleHeroSearch}
              onCategorySelect={handleCategorySelect}
              onBrowseAll={() => navigate('recipes')}
              onOpenAddRecipe={() => setIsAddModalOpen(true)}
              onViewRecipe={setSelectedRecipe}
              onDeleteRequest={setRecipeToDelete}
            />
          )}

          {activePage === 'recipes' && (
            <RecipesPage
              recipes={recipes}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              selectedDifficulty={selectedDifficulty}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onDifficultyChange={setSelectedDifficulty}
              onOpenAddRecipe={() => setIsAddModalOpen(true)}
              onViewRecipe={setSelectedRecipe}
              onDeleteRequest={setRecipeToDelete}
            />
          )}

          {activePage === 'data' && <DataViewPage recipes={recipes} />}

          {activePage === 'about' && <AboutPage />}

          {activePage === 'contact' && <ContactPage onNotify={notify} />}
        </main>

        <Footer />
      </div>

      <RecipeDetailModal
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
      />

      <AddRecipeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveRecipe}
        onNotify={notify}
      />

      <ConfirmDeleteModal
        recipe={recipeToDelete}
        onCancel={() => setRecipeToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
