// src/app/services/backend-poller.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { interval, Subscription } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BackendPollerService {
  private subscription!: Subscription;

  // Replace with your backend URL

  private backendUrl = `${environment.apiBaseUrl}/api/pdf/ping`;

  constructor(private http: HttpClient) { }

  startPolling() {
    // Call immediately
    this.callBackend();

    // Then call every 5 minutes
    this.subscription = interval(1 * 60 * 1000).subscribe(() => {
      this.callBackend();
    });
  }

  private callBackend() {
    this.http.get(this.backendUrl, { responseType: 'text' })
      .subscribe({
        next: res => console.log('Backend response:', res),
        error: err => console.error('Error calling backend:', err)
      });
  }

  stopPolling() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
