import type { MenuSearchPanelProps } from '../types/components';
import { appendIngredientKeyword } from '../utils/ingredientKeywords';
import { RecommendedKeywords } from './RecommendedKeywords';
import { FlavorSelector } from './FlavorSelector';
import { IngredientSearch } from './IngredientSearch';

function getSearchButtonLabel(isLoading: boolean, error: string): string {
  if (isLoading) return '메뉴 준비 중…';
  if (error) return '데이터 다시 불러오기';
  return '메뉴 찾아보기';
}
function SearchActions({
  isLoading,
  error,
  onReset,
}: {
  isLoading: boolean;
  error: string;
  onReset: () => void;
}) {
  return (
    <div className="search-actions">
      {error && (
        <p id="search-data-error" className="search-data-error" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="secondary-button search-reset"
        onClick={onReset}
        aria-label="검색 조건 초기화"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 4v6h6" />
          <path d="M3.5 10a8.5 8.5 0 1 1 1.8 8" />
        </svg>
        <span className="search-reset-tooltip" aria-hidden="true">
          검색 조건 초기화
        </span>
      </button>
      <button
        type="submit"
        className="primary-button"
        disabled={isLoading}
        aria-busy={isLoading}
        aria-describedby={error ? 'search-data-error' : undefined}
      >
        {getSearchButtonLabel(isLoading, error)}
      </button>
    </div>
  );
}

/** 메뉴 검색 폼 */
export function MenuSearchPanel({
  draft,
  suggestions,
  keywords,
  isReady,
  error = '',
  onRetry,
  onDraftChange,
  onSearch,
  onRefreshKeywords,
  onReset,
}: MenuSearchPanelProps) {
  const isLoading = !isReady && !error;
  return (
    <section id="search" className="search-panel" aria-label="메뉴 검색">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (error) {
            onRetry?.();
            return;
          }
          const notReady = !isReady;
          if (notReady) return;
          onSearch(draft);
        }}
      >
        <div className="section-label">
          <label htmlFor="ingredient">어떤 재료로 요리할까요?</label>
        </div>
        <p className="ingredient-help" id="input-help">
          재료나 요리 이름을 입력하세요. 쉼표로 나누면 입력한 검색어가 모두 들어간 메뉴를 찾아요.
        </p>
        <div className="input-row">
          <IngredientSearch
            value={draft.ingredient}
            suggestions={suggestions}
            onChange={(ingredient) => onDraftChange({ ...draft, ingredient })}
          />
        </div>
        <RecommendedKeywords
          keywords={keywords}
          onRefresh={onRefreshKeywords}
          onAdd={(keyword) =>
            onDraftChange({
              ...draft,
              ingredient: appendIngredientKeyword(draft.ingredient, keyword),
            })
          }
        />
        <div className="search-divider" />
        <div className="section-label flavor-section-label">
          <h2>어떤 맛이 당기세요?</h2>
          <span className="selection-count" role="status" aria-live="polite" aria-atomic="true">
            {draft.flavors.length > 0 ? draft.flavors.length + '개 선택됨' : null}
          </span>
        </div>
        <p className="flavor-help" id="flavor-help">
          맛 이름을 누르면 강도에 관계없이 찾아요. 원하는 강도가 있다면 별을 고르세요. 별이 많을수록
          강한 맛이에요.
        </p>
        <FlavorSelector query={draft} onChange={onDraftChange} />
        <SearchActions isLoading={isLoading} error={error} onReset={onReset} />
      </form>
    </section>
  );
}
