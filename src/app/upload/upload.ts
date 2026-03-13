import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload.html',
  styleUrls: ['./upload.css']
})
export class UploadComponent implements OnInit {

  //畫面邏輯+API呼叫
  // 上傳功能變數(存取選檔)
  selectedFile: File | null = null; // 使用者選擇的檔案
  message = '';                     // 顯示上傳成功或錯誤訊息

  // 按鈕處理中的狀態
  isLoading = false;

  // PDF報表 API 路徑
  reportUrl = 'http://localhost:8081/api/dvds/report/pdf';

  // DVD列表與分頁資料
  dvds: any[] = [];       // table 顯示的資料
  currentPage = 0;        // 目前頁數
  pageSize = 10;          // 每頁筆數
  totalPages = 0;         // 總頁數
  totalElements = 0;      // 總資料筆數

  constructor(private http: HttpClient) {}

  // 畫面初始化呼叫API查詢
  ngOnInit(): void {
    this.loadDvds();
  }

  // 選檔（由HTML觸發）
  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  // 上傳檔案 API
  onUpload(): void {
    
    //檢查是否選檔
    if (!this.selectedFile) {
      this.message = '請先選擇檔案';
      return;
    }

    this.isLoading = true;

    //建立 FormData>呼叫 API
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.http.post<any>('http://localhost:8081/api/dvds/upload', formData)
      //發送 HTTP request 並等待 response
      .subscribe({

        next: (res) => {
          this.message = res.message;

          // 成功→ 回到第一頁並刷新資料
          this.currentPage = 0;
          this.loadDvds();
          this.selectedFile = null;

    
          this.isLoading = false;
        },

        //失敗 → 顯示錯誤
        error: (err) => {
          console.error(err);
          this.message = err?.error?.message || '上傳失敗';
          this.isLoading = false;
        }
      });
  }

  // 查詢DVD列表 (分頁API)
  loadDvds(): void {

    this.http
      .get<any>(`http://localhost:8081/api/dvds?page=${this.currentPage}&size=${this.pageSize}`)
      .subscribe({

        next: (res) => {
          this.dvds = res.content;
          this.totalPages = res.totalPages;
          this.totalElements = res.totalElements;
        },

        error: (err) => {
          console.error('查詢DVD列表失敗', err);
        }
      });
  }

  // 分頁控制
  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadDvds();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadDvds();
    }
  }

  // PDF 預覽功能
  // 呼叫後端 PDF API>取得 base64Data>開新分頁預覽 PDF
  previewPdf(): void {
    this.isLoading = true;

    this.http.get<any>(this.reportUrl).subscribe({
      next: (res) => {
        if (!res.success) {
          this.message = res.message || 'PDF 產生失敗';
          this.isLoading = false;
          return;
        }
        if (!res.base64Data) {
          this.message = '沒有收到 PDF 資料';
          this.isLoading = false;
          return;
        }

        // 呼叫方法，把 Base64 還原成 PDF 並開新分頁
        this.openBase64Pdf(res.base64Data);
        this.message = `PDF 預覽成功：${res.fileName}`;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('PDF 預覽失敗', err);
        this.message = err?.error?.message || 'PDF 預覽失敗';
        this.isLoading = false;
      }
    });
  }

  //傳回來的 Base64 字串轉成 Blob
  private openBase64Pdf(base64Data: string): void {
    // atob：把 Base64 字串解碼成原始二進位字串
    const byteCharacters = atob(base64Data);

    // 把每個字元轉成對應的 char code
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    // 轉成 Uint8Array，這是建立 Blob 常用的二進位格式
    const byteArray = new Uint8Array(byteNumbers);

    // 指定這份 Blob 的型別是 PDF
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    // 產生一個瀏覽器可用的暫時 URL
    const blobUrl = window.URL.createObjectURL(blob);

    // 用新分頁開啟 PDF 預覽
    window.open(blobUrl, '_blank');
  }
}