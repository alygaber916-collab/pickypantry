import { Recipe } from '../types/recipe';

function escapeXML(value: unknown): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function recipesToXML(recipes: Recipe[]): string {
  const lines: string[] = ['<?xml version="1.0" encoding="UTF-8"?>', '<recipes>'];

  for (const recipe of recipes) {
    lines.push('  <recipe>');
    lines.push(`    <id>${escapeXML(recipe.id)}</id>`);
    lines.push(`    <title>${escapeXML(recipe.title)}</title>`);
    lines.push(`    <category>${escapeXML(recipe.category)}</category>`);
    lines.push(`    <difficulty>${escapeXML(recipe.difficulty)}</difficulty>`);
    lines.push(`    <prepTime>${escapeXML(recipe.prepTime)}</prepTime>`);
    lines.push(`    <servings>${escapeXML(recipe.servings)}</servings>`);
    lines.push(`    <rating>${escapeXML(recipe.rating)}</rating>`);
    lines.push(`    <image>${escapeXML(recipe.image)}</image>`);
    lines.push(`    <description>${escapeXML(recipe.description)}</description>`);

    lines.push('    <ingredients>');
    for (const item of recipe.ingredients) {
      lines.push(`      <ingredient>${escapeXML(item)}</ingredient>`);
    }
    lines.push('    </ingredients>');

    lines.push('    <instructions>');
    for (const step of recipe.instructions) {
      lines.push(`      <step>${escapeXML(step)}</step>`);
    }
    lines.push('    </instructions>');

    lines.push(`    <isUserAdded>${recipe.isUserAdded ? 'true' : 'false'}</isUserAdded>`);
    lines.push('  </recipe>');
  }

  lines.push('</recipes>');
  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
