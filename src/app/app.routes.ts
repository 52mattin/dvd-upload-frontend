import { Routes } from '@angular/router';
import { UploadComponent } from './upload/upload';
//Angular 系統設定
//決定「網址 URL」要顯示哪一個 Component（畫面）網址 → 對應畫面
export const routes: Routes = [
  { path: '', component: UploadComponent }
];