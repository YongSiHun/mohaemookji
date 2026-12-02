import { RefreshButton } from './RefreshButton';

interface Props {
  keywords: readonly string[];
  onAdd: (keyword: string) => void;
  onRefresh: () => void;
}
export function RecommendedKeywords({ keywords, onAdd, onRefresh }: Props) {
  const empty = keywords.length === 0;
  if (empty) return null;
  return (
    <div className="search-bottom">
      <div className="recommendations">
        <div className="recommendation-heading">
          <span>추천 검색어</span>
          <RefreshButton onClick={onRefresh} label="추천 검색어 새로고침" />
        </div>
        <div className="recommendation-list">
          {keywords.map((k) => (
            <button type="button" key={k} onClick={() => onAdd(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
