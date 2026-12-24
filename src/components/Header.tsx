import { useState } from 'react';
import { Menu, Plus, UtensilsCrossed, X } from 'lucide-react';
import { PageRoute } from '../types/recipe';

interface HeaderProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenAddRecipe: () => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'recipes', label: 'Browse Recipes' },
  { id: 'data', label: 'JSON & XML' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Header({
  activePage,
  onNavigate,
  onOpenAddRecipe,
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

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-border-sage shadow-sm">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between py-3.5 gap-3">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-primary cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 text-primary">
              <UtensilsCrossed className="w-5 h-5" />
            </span>
            <span>
              Picky<span className="text-secondary">Pantry</span>
            </span>
          </button>

          <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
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
            <button
              type="button"
              onClick={handleAddClick}
              className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer whitespace-nowrap shadow-sm"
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
