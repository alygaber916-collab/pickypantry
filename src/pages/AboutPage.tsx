interface AboutPageProps {
  onNavigateContact: () => void;
}

const FEATURES = [
  {
    title: 'Multi-Ingredient Search',
    desc: 'Enter several pantry items separated by commas (for example, lentils, rice, garlic) and view dishes ranked by match count first.',
  },
  {
    title: 'Shared Community Database',
    desc: 'All recipes are stored in a centralized server database so every dish shared by a signed-in cook is immediately visible across all devices.',
  },
  {
    title: 'Smart Recommendations',
    desc: 'Every recipe detail view suggests related dishes that share the same category or overlapping staple ingredients for effortless meal planning.',
  },
  {
    title: 'Secure Accounts & Control',
    desc: 'Registered members can publish recipes tied directly to their account and delete only their own submissions, while administrators moderate the catalog.',
  },
  {
    title: 'Print-Ready Recipe Cards',
    desc: 'Keep the kitchen uncluttered by printing only the open recipe’s ingredients and instructions in a clean single-sheet layout.',
  },
  {
    title: 'Responsive on Every Screen',
    desc: 'Designed to adapt cleanly across desktop browsers, tablets, and mobile phones with touch-friendly filters and collapsible navigation.',
  },
];

export default function AboutPage({ onNavigateContact }: AboutPageProps) {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 flex-1">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[780px] mb-9">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-secondary tracking-tight mb-4">
            Cooking Smarter Begins in Your Own Pantry
          </h1>
          <p className="text-base sm:text-lg text-text-muted leading-relaxed">
            PickyPantry is a collaborative recipe discovery platform built to help home cooks turn everyday staples into memorable meals. Instead of buying extra groceries for a single dish, search the ingredients already sitting on your shelf and cook with confidence.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-border-sage/60 border-l-4 border-l-primary mb-10">
          <h2 className="text-xl sm:text-2xl font-bold text-secondary mb-2.5">
            The Problem We Solve
          </h2>
          <p className="text-text-muted leading-relaxed">
            Every week, good food goes unused simply because it is hard to decide what pairs well together after a long day. PickyPantry removes mealtime guesswork by ranking recipes according to how many of your available ingredients they actually use&mdash;helping you save money, cut kitchen waste, and discover new favorites.
          </p>
        </div>

        <h2 className="text-2xl font-bold text-secondary mb-5">
          Key Platform Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="bg-white p-6 rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.06)] border border-border-sage/60"
            >
              <h3 className="text-lg font-bold text-secondary mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-text-muted leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-primary text-white rounded-2xl p-7 sm:p-10 text-center shadow-[0_8px_24px_rgba(47,107,69,0.2)]">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2.5">
            Have a Question or Recipe Idea?
          </h2>
          <p className="text-white/90 max-w-[560px] mx-auto mb-6 leading-relaxed">
            We love hearing from home cooks. Share feedback, report an issue, or send us your favorite pantry pairing.
          </p>
          <button
            type="button"
            onClick={onNavigateContact}
            className="min-h-[44px] px-7 py-2.5 rounded-lg bg-white text-primary font-bold text-sm hover:bg-bg-light transition-colors cursor-pointer"
          >
            Contact Us
          </button>
        </div>
      </div>
    </section>
  );
}
