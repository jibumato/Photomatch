import { mountLayout } from '../layout.js';
import { COLUMN_ARTICLES } from '../data.js';
import { getLang, t, applyI18n } from '../i18n.js';
import { columnCardHtml } from '../columnCards.js';

mountLayout();

const sorted = [...COLUMN_ARTICLES].sort((a, b) => a.priority - b.priority);
document.getElementById('pm-column-list').innerHTML = sorted.map((a) => columnCardHtml(a, { withLead: true })).join('');

if (getLang() === 'en') {
  applyI18n();
  document.title = t('column.list.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('column.list.metaDesc'));
}
