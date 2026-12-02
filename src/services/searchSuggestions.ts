import { SUGGESTION_LIMIT } from '../constants/search.ts';
import type { Recipe } from '../types/recipe.ts';
import { normalize, compareText } from '../utils/normalize.ts';
import { queryTerms } from './searchTerms.ts';
import { getActiveKeyword, parseIngredientKeywords } from '../utils/ingredientKeywords.ts';

/** 자동완성 인덱스 */
export function buildSuggestionIndex(recipes: readonly Recipe[]): string[] {
  const unique = new Map<string, string>();
  const labels = recipes.flatMap((recipe) => [
    recipe.name,
    ...recipe.ingredients,
    ...recipe.seasonings,
  ]);
  for (const label of labels) {
    const key = normalize(label);
    const shouldSkip = !key || unique.has(key);
    if (shouldSkip) continue;
    unique.set(key, label.trim().normalize('NFC'));
  }
  return [...unique.values()];
}

interface PreparedSuggestion {
  label: string;
  value: string;
}
const preparedIndexes = new WeakMap<readonly string[], PreparedSuggestion[]>();
function prepareSuggestions(index: readonly string[]): PreparedSuggestion[] {
  const cached = preparedIndexes.get(index);
  if (cached) return cached;
  // 같은 관련도 안에서의 순서는 검색어와 무관하므로 한 번만 정렬한다.
  const prepared = index
    .map((label) => ({ label, value: normalize(label) }))
    .sort((a, b) => a.label.length - b.label.length || compareText(a.label, b.label));
  preparedIndexes.set(index, prepared);
  return prepared;
}

/** 자동완성 관련도 */
function rankSuggestion(value: string, terms: readonly string[]): number {
  const isExact = terms.includes(value);
  if (isExact) return 0;
  const isPrefix = terms.some((term) => value.startsWith(term));
  if (isPrefix) return 1;
  const isPartial = terms.some((term) => value.includes(term));
  return isPartial ? 2 : Infinity;
}

/** 연관 검색어 추출 */
export function suggestSearchTerms(
  index: readonly string[],
  keyword: string,
  limit = SUGGESTION_LIMIT,
): string[] {
  const query = normalize(getActiveKeyword(keyword));
  const empty = !query || limit <= 0;
  if (empty) return [];
  const previous = new Set(
    parseIngredientKeywords(keyword.split(/[,，]/).slice(0, -1).join(',')).flatMap(queryTerms),
  );
  previous.add(query);
  const terms = queryTerms(query);
  const buckets: string[][] = [[], [], []];
  prepareSuggestions(index).forEach(({ label, value }) => {
    const excluded = previous.has(value);
    if (excluded) return;
    const bucket = buckets[rankSuggestion(value, terms)];
    const hasRoom = bucket && bucket.length < limit;
    if (hasRoom) bucket.push(label);
  });
  return buckets.flat().slice(0, Math.floor(limit));
}
