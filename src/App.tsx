import { useCallback, useEffect, useRef, useState } from 'react';
import AddRecipeModal from './components/AddRecipeModal';
import AuthModal, { AuthMode } from './components/AuthModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import Footer from './components/Footer';
import Header from './components/Header';
import RecipeDetailModal from './components/RecipeDetailModal';
import ToastContainer from './components/ToastContainer';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';
import RecipesPage from './pages/RecipesPage';
import { AuthUser, PageRoute, Recipe, RecipeCategory, ToastItem } from './types/recipe';
import {
  ApiError,
  canDeleteRecipe,
  createRecipe,
  deleteRecipe,
  fetchMe,
  fetchRecipes,
  logout,
} from './utils/api';

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loadingRecipes, setLoadingRecipes] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('login');
  const [authModalNote, setAuthModalNote] = useState('');
  const [openAddAfterAuth, setOpenAddAfterAuth] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipeToDelete, setRecipeToDelete] = useState<Recipe | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const refreshRecipes = useCallback(async () => {
    setLoadingRecipes(true);
    setLoadError('');
    try {
      const data = await fetchRecipes();
      setRecipes(Array.isArray(data) ? data : []);
    } catch (err) {
      setRecipes([]);
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Could not load recipes from the server.'
      );
    } finally {
      setLoadingRecipes(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [me] = await Promise.all([fetchMe(), refreshRecipes()]);
      if (active) setUser(me);
    })();
    return () => {
      active = false;
    };
  }, [refreshRecipes]);

  const navigate = (page: PageRoute) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuth = (mode: AuthMode = 'login', note = '') => {
    setAuthModalMode(mode);
    setAuthModalNote(note);
    setIsAuthModalOpen(true);
  };

  const closeAuth = () => {
    setIsAuthModalOpen(false);
    setAuthModalNote('');
    setOpenAddAfterAuth(false);
  };

  const handleOpenAddRecipe = () => {
    if (!user) {
      setOpenAddAfterAuth(true);
      openAuth('login', 'Please sign in or create an account to share a recipe.');
      return;
    }
    setIsAddModalOpen(true);
  };

  const handleAuthenticated = (authedUser: AuthUser, mode: AuthMode) => {
    setUser(authedUser);
    const shouldOpenAdd = openAddAfterAuth;
    setIsAuthModalOpen(false);
    setAuthModalNote('');
    setOpenAddAfterAuth(false);
    notify(
      mode === 'register'
        ? `Welcome, ${authedUser.name}!`
        : `Signed in as ${authedUser.name}.`,
      'success'
    );
    if (shouldOpenAdd) {
      setIsAddModalOpen(true);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setIsAddModalOpen(false);
      notify('Signed out successfully.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not sign out.', 'error');
    }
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

  const handleSaveRecipe = async (
    data: Omit<Recipe, 'id' | 'rating' | 'isUserAdded' | 'user_id' | 'authorName'>
  ) => {
    await createRecipe(data);
    await refreshRecipes();
  };

  const handleDeleteRequest = (recipe: Recipe) => {
    if (!user) {
      openAuth('login', 'Please sign in to delete recipes.');
      return;
    }
    setRecipeToDelete(recipe);
  };

  const handleConfirmDelete = async () => {
    if (!recipeToDelete) return;
    const targetId = recipeToDelete.id;
    setRecipeToDelete(null);
    try {
      await deleteRecipe(targetId);
      if (selectedRecipe?.id === targetId) {
        setSelectedRecipe(null);
      }
      await refreshRecipes();
      notify('Recipe removed from the database.', 'success');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        openAuth('login', 'Please sign in to delete recipes.');
      } else {
        notify(
          err instanceof Error
            ? err.message
            : 'You do not have permission to delete this recipe.',
          'error'
        );
      }
    }
  };

  const userCanDelete = useCallback(
    (recipe: Recipe) => canDeleteRecipe(user, recipe),
    [user]
  );

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-secondary">
      <div className={selectedRecipe ? 'print-hidden-when-modal flex flex-col flex-1' : 'flex flex-col flex-1'}>
        <Header
          activePage={activePage}
          user={user}
          onNavigate={navigate}
          onOpenAddRecipe={handleOpenAddRecipe}
          onOpenAuth={(mode) => openAuth(mode)}
          onLogout={handleLogout}
        />

        <main className="flex-1 flex flex-col">
          {activePage === 'home' && (
            <HomePage
              recipes={recipes}
              loading={loadingRecipes}
              loadError={loadError}
              canDelete={userCanDelete}
              onRetry={refreshRecipes}
              onSearchSubmit={handleHeroSearch}
              onCategorySelect={handleCategorySelect}
              onBrowseAll={() => navigate('recipes')}
              onOpenAddRecipe={handleOpenAddRecipe}
              onViewRecipe={setSelectedRecipe}
              onDeleteRequest={handleDeleteRequest}
            />
          )}

          {activePage === 'recipes' && (
            <RecipesPage
              recipes={recipes}
              loading={loadingRecipes}
              loadError={loadError}
              canDelete={userCanDelete}
              onRetry={refreshRecipes}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              selectedDifficulty={selectedDifficulty}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onDifficultyChange={setSelectedDifficulty}
              onOpenAddRecipe={handleOpenAddRecipe}
              onViewRecipe={setSelectedRecipe}
              onDeleteRequest={handleDeleteRequest}
            />
          )}

          {activePage === 'about' && (
            <AboutPage onNavigateContact={() => navigate('contact')} />
          )}

          {activePage === 'contact' && <ContactPage onNotify={notify} />}
        </main>

        <Footer />
      </div>

      <RecipeDetailModal
        recipe={selectedRecipe}
        allRecipes={recipes}
        canDelete={selectedRecipe ? userCanDelete(selectedRecipe) : false}
        onClose={() => setSelectedRecipe(null)}
        onSelectRecipe={setSelectedRecipe}
        onDeleteRequest={handleDeleteRequest}
      />

      <AddRecipeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveRecipe}
        onRequireAuth={(msg) => {
          setOpenAddAfterAuth(true);
          openAuth('login', msg);
        }}
        onNotify={notify}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        noteMessage={authModalNote}
        onClose={closeAuth}
        onAuthenticated={handleAuthenticated}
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
