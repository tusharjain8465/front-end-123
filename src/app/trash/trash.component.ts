import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ClientCache } from '../shared/client-cache';
import { AddClientService } from '../services/add-client.service';


interface SaleEntry {
  id: number;
  accessoryName: string;
  quantity?: number;
  totalPrice: number;
  profit?: number;
  returnFlag?: boolean;
  saleDateTime: string;
  clientName: string;
  note?: string;
  isEditing?: boolean;

}

interface GroupedSales {
  date: string;
  entries: SaleEntry[];
}

@Component({
  selector: 'app-trash',
  templateUrl: './trash.component.html',
  styleUrls: ['./trash.component.css']
})
export class TrashComponent implements OnInit {

  clients: any[] = [];
  selectedClient: string = '';
  groupedSales: GroupedSales[] = [];

  private salesBaseUrl = `${environment.apiBaseUrl}/api/sales`;

  constructor(private http: HttpClient, private addClientService: AddClientService) { }

  ngOnInit(): void {
    this.loadClients();
    this.fetchAllSales();
  }

  private loadClients(): void {
    ClientCache.clients$.subscribe(res => {
      this.clients = res;
    });

    if (!ClientCache.loaded) this.addClientService.refreshClients();
  }

  filterSales(): void {
    if (this.selectedClient) {
      this.http.get<SaleEntry[]>(`${this.salesBaseUrl}/all-sales-deleted/by-client/${this.selectedClient}`)
        .subscribe(data => {
          const limited = this.limitToLast3Days(data);
          this.groupedSales = this.groupSalesByDate(limited);
        });
    } else {
      this.fetchAllSales();
    }
  }

  fetchAllSales(): void {
    this.http.get<SaleEntry[]>(`${this.salesBaseUrl}/all-sales-deleted`)
      .subscribe(data => {
        const limited = this.limitToLast3Days(data);
        this.groupedSales = this.groupSalesByDate(limited);
      });
  }

  /** 🔹 Keep only sales from the last 3 days */
  private limitToLast3Days(sales: SaleEntry[]): SaleEntry[] {
    const today = new Date();
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(today.getDate() - 365); // today + previous 2 days = 3 days total

    return sales.filter(sale => {
      const saleDate = new Date(sale.saleDateTime);
      return saleDate >= threeDaysAgo;
    });
  }

  private groupSalesByDate(sales: SaleEntry[]): GroupedSales[] {
    const grouped: { [date: string]: SaleEntry[] } = {};

    for (const sale of sales) {
      const date = sale.saleDateTime.split('T')[0];
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(sale);
    }

    return Object.entries(grouped).map(([date, entries]) => ({ date, entries }));
  }

  deleteEntry(entry: SaleEntry): void {
    if (confirm(`Are you sure you want to delete "${entry.accessoryName}"?`)) {
      this.http.delete(`${this.salesBaseUrl}/delete/${entry.id}`)
        .subscribe(() => this.fetchAllSales(), () => this.fetchAllSales());
      this.playWaterDrop();
    }
  }

  restoreEntry(entry: SaleEntry): void {
    if (confirm(`Are you sure you want to restore on same date and time "${entry.accessoryName}"?`)) {
      this.http.delete(`${this.salesBaseUrl}/restore/${entry.id}`)
        .subscribe(() => this.fetchAllSales(), () => this.fetchAllSales());
      this.playSoftPing();
    }
  }


    private playSoftPing() {
    const context = new (window.AudioContext || (window as any).webkitAudioContext)();

    // Create oscillator for a short high-pitched ping
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, context.currentTime); // high pitch

    // Create gain node for volume envelope
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.6, context.currentTime + 0.01); // increased volume
    gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.9); // decay

    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 1); // stop after 1 second
  }

  private playWaterDrop() {
    const context = new (window.AudioContext || (window as any).webkitAudioContext)();

    // Create white noise
    const bufferSize = context.sampleRate * 1; // 1 second buffer
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1; // white noise
    }

    const noise = context.createBufferSource();
    noise.buffer = buffer;

    // Create gain node to shape the envelope and reduce volume
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, context.currentTime + 0.01); // low volume attack
    gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.8); // decay

    noise.connect(gain).connect(context.destination);
    noise.start();
    noise.stop(context.currentTime + 1); // stop after 1 second
  }


}
