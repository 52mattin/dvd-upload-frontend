import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
//Angular 啟動系統
//整個 Angular App 的最外層容器
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {}