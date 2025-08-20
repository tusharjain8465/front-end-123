import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ClientCache } from '../shared/client-cache';
import { AddClientService } from '../services/add-client.service';
import { Subscription } from 'rxjs';

interface SaleEntry {
  id: number;
  date: string;
  clientName: string;
  accessoryName: string;
  totalPrice: number;
  profit: number;
  quantity: number;
  saleDateTime: string;
  returnFlag: boolean;
  isEditing?: boolean;
}

@Component({
  selector: 'app-view-sales',
  templateUrl: './view-sales.component.html',
  styleUrls: ['./view-sales.component.css'],
})
export class ViewSalesComponent implements OnInit, OnDestroy {
  Object = Object;

  clients: any[] = [];
  salesEntries: SaleEntry[] = [];
  groupedEntries: { [date: string]: SaleEntry[] } = {};

  selectedClientId: string = '';
  startDate: string = '';
  endDate: string = '';
  searchText: string = '';   // 🔹 added for backend search

  currentPage = 0;
  pageSize = 20;
  totalPages = 0;

  private salesBaseUrl = `${environment.apiBaseUrl}/api/sales`;
  private clientSub: Subscription | null = null;

  selectedEditData: SaleEntry | any = {};

  constructor(private http: HttpClient, private addClientService: AddClientService) { }

  ngOnInit(): void {
    this.loadClients();
    this.fetchSales();
  }

  ngOnDestroy(): void {
    this.clientSub?.unsubscribe();
  }

  private loadClients(): void {
    this.clientSub = ClientCache.clients$.subscribe(res => {
      this.clients = res;
    });

    if (!ClientCache.loaded) this.addClientService.refreshClients();
  }

  fetchSales(): void {
    let params = new HttpParams()
      .set('page', this.currentPage)
      .set('size', this.pageSize);

    if (this.selectedClientId) params = params.set('clientId', this.selectedClientId);
    if (this.startDate) params = params.set('startDate', this.startDate);
    if (this.endDate) params = params.set('endDate', this.endDate);
    if (this.searchText) params = params.set('search', this.searchText); // 🔹 backend search

    this.http.get<{ content: SaleEntry[]; totalElements: number }>(
      `${this.salesBaseUrl}/all-sales-new`,
      { params }
    ).subscribe(res => {
      this.salesEntries = res.content.map(entry => ({
        ...entry,
        isEditing: false,
        date: entry.saleDateTime?.split('T')[0] || '',
      }));

      this.totalPages = Math.ceil(res.totalElements / this.pageSize);
      this.applyFilters();
    });
  }

  applyFilters(): void {
    // Local date filters (search handled by backend)
    let filtered = [...this.salesEntries];
    if (this.startDate) filtered = filtered.filter(e => e.date! >= this.startDate);
    if (this.endDate) filtered = filtered.filter(e => e.date! <= this.endDate);

    this.groupedEntries = {};
    for (const entry of filtered) {
      const date = entry.date!;
      if (!this.groupedEntries[date]) this.groupedEntries[date] = [];
      this.groupedEntries[date].push(entry);
    }
  }

  resetFilters(): void {
    this.selectedClientId = '';
    this.startDate = '';
    this.endDate = '';
    this.searchText = ''; // reset search
    this.currentPage = 0;
    this.fetchSales();
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.fetchSales();
    }
  }

  prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.fetchSales();
    }
  }

  deleteEntry(entry: SaleEntry): void {
    if (confirm(`Are you sure you want to delete "${entry.accessoryName}"?`)) {
      this.http.delete(`${this.salesBaseUrl}/softdelete/${entry.id}`)
        .subscribe(() => this.fetchSales(), () => this.fetchSales());
      this.playWaterDrop();
    }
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

  enableEdit(entry: SaleEntry): void {
    entry.isEditing = true;
    this.selectedEditData = { ...entry };
  }

  submitEdit(entry: SaleEntry): void {
    const patchPayload = {
      accessoryName: entry.accessoryName,
      quantity: entry.quantity,
      totalPrice: entry.totalPrice,
      profit: entry.profit,
      saleDateTime: entry.saleDateTime.split('.')[0],
      returnFlag: entry.returnFlag,
      clientName: entry.clientName,
      id: entry.id
    };

    this.http.put(`${this.salesBaseUrl}/edit/${entry.id}`, patchPayload)
      .subscribe(() => {
        entry.isEditing = false;
        this.fetchSales();
      });
  }

  discard(data: SaleEntry) {
    data.totalPrice = this.selectedEditData.totalPrice;
    data.accessoryName = this.selectedEditData.accessoryName;
    data.profit = this.selectedEditData.profit;
    data.isEditing = false;
  }

  filterSaleEntries() {
    this.currentPage = 0;
    this.fetchSales();
  }
}
