import './index.css';
import './browser/privacySettings';

const root = document.getElementById('root')!;
// 상세·안내 페이지는 빌드 시 완성되므로 검색 앱을 내려받을 필요가 없다.
const interactive = !root.hasAttribute('data-static-page');
if (interactive) {
  void import('./browser/mountApp').then(({ mountApp }) => mountApp(root));
}
