import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface Order {
  id: number;
  dateTime: string;
  formattedDate?: string;
  supplier: string;
  notes: string;
}

interface Supplier {
  id: number;
  name: string;
  contactNo?: string;
  location?: string;
}

@Component({
  selector: 'app-existing-orders',
  templateUrl: './existing-orders.component.html',
  styleUrls: ['./existing-orders.component.css']
})
export class ExistingOrdersComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  suppliers: string[] = [];
  selectedSupplier: string | null = null;

  // Modal editing
  editingOrder: Order | null = null;
  tempNotes: string = '';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.filterBySupplier(); // Load all suppliers first
    this.loadOrders();    // Then load orders
  }

  // Load all suppliers
  filterBySupplier(): void {
    this.http.get<Supplier[]>(`${environment.apiBaseUrl}/api/suppliers/all-supplier`)
      .subscribe({
        next: (res) => {
          this.suppliers = res.map(s => s.name); // extract names for dropdown
        },
        error: (err) => console.error('Failed to load suppliers', err)
      });
  }

  // Load orders (same as before)
  loadOrders(): void {
    this.http.get<Order[]>(`${environment.apiBaseUrl}/api/orders/all`)
      .subscribe({
        next: (res) => {
          this.orders = res.map(o => ({
            ...o,
            formattedDate: new Date(o.dateTime).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
          }));
          this.filteredOrders = [...this.orders];
        },
        error: (err) => console.error('Failed to load orders', err)
      });
  }


  // ✅ Show only first 2-3 words of notes
  getShortNotes(notes: string): string {
    if (!notes) return '';
    const words = notes.split(' ');
    return words.length > 3 ? words.slice(0, 3).join(' ') + '...' : notes;
  }

  // ✅ Open modal for editing notes
  openEditModal(order: Order): void {
    this.editingOrder = { ...order };
    this.tempNotes = order.notes;
  }

  // ✅ Submit updated notes
  submitEdit(): void {
    if (!this.editingOrder) return;

    const updatedOrder = { ...this.editingOrder, notes: this.tempNotes };

    this.http.put(`${environment.apiBaseUrl}/api/orders/edit/${updatedOrder.id}`, updatedOrder)
      .subscribe({
        next: () => {
          const idx = this.orders.findIndex(o => o.id === updatedOrder.id);
          if (idx !== -1) {
            this.orders[idx].notes = updatedOrder.notes;
          }
          this.playSoftPing();
          this.filterBySupplier();
          this.closeModal();
        },
        error: (err) => { this.playSoftPing();
          this.loadOrders();
         }
      });
  }

  // ✅ Close modal
  closeModal(): void {
    this.editingOrder = null;
    this.tempNotes = '';
  }

  // ✅ Delete order
  deleteOrder(order: Order): void {
    this.http.delete(`${environment.apiBaseUrl}/api/orders/delete/${order.id}`)
      .subscribe({
        next: () => {
          this.playWaterDrop();
          this.orders = this.orders.filter(o => o.id !== order.id);
          this.filterBySupplier();
          this.loadOrders();

        },
        error: (err) => {this.playWaterDrop();
          this.loadOrders();
        }
      });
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

  // ✅ Download PDF
  downloadPDF(order: Order): void {
    this.http.get(`${environment.apiBaseUrl}/api/orders/pdf/${order.id}`, { responseType: 'blob' })
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `order_${order.id}.pdf`;
          a.click();
          window.URL.revokeObjectURL(url);
          this.playSoftPing();
        },
        error: (err) => { this.playSoftPing(); }

      });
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


}
