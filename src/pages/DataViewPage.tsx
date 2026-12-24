import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { Recipe } from '../types/recipe';
import { downloadTextFile, recipesToXML } from '../utils/xml';

interface DataViewPageProps {
  recipes: Recipe[];
}

export default function DataViewPage({ recipes }: DataViewPageProps) {
  const { jsonText, jsonCount, xmlText, xmlCount } = useMemo(() => {
    const jText = JSON.stringify(recipes, null, 2);
    const parsedJson = JSON.parse(jText) as Recipe[];
    const xText = recipesToXML(recipes);
    const parsedXml = new DOMParser().parseFromString(xText, 'application/xml');
    const xCount = parsedXml.getElementsByTagName('recipe').length;
    return {
      jsonText: jText,
      jsonCount: parsedJson.length,
      xmlText: xText,
      xmlCount: xCount,
    };
  }, [recipes]);

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 flex-1">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary">
            JSON &amp; XML Data Interchange
          </h1>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  'recipes.json',
                  jsonText,
                  'application/json;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download recipes.json
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  'recipes.xml',
                  xmlText,
                  'application/xml;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-secondary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download recipes.xml
            </button>
          </div>
        </div>

        <p className="text-text-muted mb-8">
          Live serialization and parsing of all PickyPantry recipes (including any custom recipes you add) using{' '}
          <code className="px-1.5 py-0.5 rounded bg-border-sage/50 text-secondary text-sm">
            JSON.parse()
          </code>{' '}
          and{' '}
          <code className="px-1.5 py-0.5 rounded bg-border-sage/50 text-secondary text-sm">
            DOMParser()
          </code>
          .
        </p>

        <div className="mb-10">
          <h2 className="text-xl font-bold text-secondary mb-1.5">JSON Format</h2>
          <p className="text-primary font-semibold text-sm mb-3">
            Parsed {jsonCount} recipes
          </p>
          <pre className="bg-secondary text-[#e8f0e4] p-4 sm:p-5 rounded-xl overflow-x-auto font-mono text-xs sm:text-sm max-h-[440px] whitespace-pre-wrap break-words leading-relaxed shadow-md">
            {jsonText}
          </pre>
        </div>

        <div>
          <h2 className="text-xl font-bold text-secondary mb-1.5">XML Format</h2>
          <p className="text-primary font-semibold text-sm mb-3">
            Parsed {xmlCount} recipes
          </p>
          <pre className="bg-secondary text-[#e8f0e4] p-4 sm:p-5 rounded-xl overflow-x-auto font-mono text-xs sm:text-sm max-h-[440px] whitespace-pre-wrap break-words leading-relaxed shadow-md">
            {xmlText}
          </pre>
        </div>
      </div>
    </section>
  );
}
