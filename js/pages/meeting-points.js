import { setMetaDescription } from '../i18n/static-pages.js';
import { mountLayout } from '../layout.js';
import { seasonForMonth, jstDateIso } from '../data.js';
import { meetingPointsHtml } from '../meetingPointsHtml.js';

mountLayout();
setMetaDescription('meeting.metaDesc');

// 季節で集合場所が変わるエリア（名古屋・岐阜）は、今の季節に印を付ける。
document.getElementById('pm-meeting-points').innerHTML = meetingPointsHtml(seasonForMonth(Number(jstDateIso().slice(5, 7))).key);
