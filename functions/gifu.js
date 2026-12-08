// GET /gifu（gifu.html）：岐阜エリアのカメラマンの欄をサーバーで埋める（functions/_lib/areaPage.js）。
import { areaPageHandler } from './_lib/areaPage.js';

export const onRequestGet = areaPageHandler('gifu');
