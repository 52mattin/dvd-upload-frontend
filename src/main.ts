import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
//啟Angular 啟動系統/動 Angular App載入 Root Component
//負責啟動 Angular App，並把 AppComponent 掛載到 index.html
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));