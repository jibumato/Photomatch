// GET /nagoya（nagoya.html）：名古屋エリアのカメラマンの欄をサーバーで埋める（functions/_lib/areaPage.js）。
import { areaPageHandler } from './_lib/areaPage.js';

export const onRequestGet = areaPageHandler('nagoya');
