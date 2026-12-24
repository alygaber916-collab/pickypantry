import { useState } from 'react';
import { Menu, Plus, UtensilsCrossed, X } from 'lucide-react';
import { AuthUser, PageRoute } from '../types/recipe';
import { AuthMode } from './AuthModal';

interface HeaderProps {
  activePage: PageRoute;
  user: AuthUser | null;
  onNavigate: (page: PageRoute) => void;
  onOpenAddRecipe: () => void;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'recipes', label: 'Browse Recipes' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Header({
  activePage,
  user,
  onNavigate,
  onOpenAddRecipe,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const handleAddClick = () => {
    setMobileMenuOpen(false);
    onOpenAddRecipe();
  };

  const handleAuthClick = (mode: AuthMode) => {
    setMobileMenuOpen(false);
    onOpenAuth(mode);
  };

  const handleLogoutClick = () => {
    setMobileMenuOpen(false);
    onLogout();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-border-sage shadow-sm">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between py-3.5 gap-3">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-primary cursor-pointer shrink-0"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 text-primary">
              <UtensilsCrossed className="w-5 h-5" />
            </span>
            <span>
              Picky<span className="text-secondary">Pantry</span>
            </span>
          </button>

          <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-1 lg:gap-1.5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activePage === item.id
                    ? 'text-primary bg-primary/10'
                    : 'text-secondary hover:text-primary hover:bg-primary/5'
                }`}
              >
                {item.label}
              </button>
            ))}

            <span className="w-px h-5 bg-border-sage mx-1.5" aria-hidden="true" />

            {user ? (
              <>
                <span className="text-sm font-semibold text-text-muted px-2 whitespace-nowrap">
                  {user.name}
                  {user.role === 'admin' ? ' · Admin' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="px-3 py-1.5 rounded-lg border border-border-sage text-secondary text-sm font-semibold hover:border-primary hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleAuthClick('login')}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-secondary hover:text-primary hover:bg-primary/5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleAuthClick('register')}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-secondary hover:text-primary hover:bg-primary/5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Register
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleAddClick}
              className="ml-1.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Recipe
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-border-sage text-secondary hover:bg-primary/5 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="md:hidden pb-4 pt-2 border-t border-border-sage flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-semibold transition-colors cursor-pointer ${
                  activePage === item.id
                    ? 'text-primary bg-primary/10'
                    : 'text-secondary hover:bg-primary/5'
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="my-1 border-t border-border-sage" />

            {user ? (
              <>
                <p className="px-3 py-1.5 text-sm font-semibold text-text-muted">
                  Signed in as {user.name}
                  {user.role === 'admin' ? ' · Admin' : ''}
                </p>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-base font-semibold text-secondary hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleAuthClick('login')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-base font-semibold text-secondary hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleAuthClick('register')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-base font-semibold text-secondary hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  Register
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleAddClick}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg bg-primary text-white text-base font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Recipe
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
