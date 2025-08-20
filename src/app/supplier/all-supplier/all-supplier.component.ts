import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface Supplier {
  id: number;
  name: string;
  contactNo: string;
  location: string;
  datetimeIST: string;
  isEditing?: boolean;   // track row editing
}

@Component({
  selector: 'app-all-supplier',
  templateUrl: './all-supplier.component.html',
  styleUrls: ['./all-supplier.component.css']
})
export class AllSupplierComponent implements OnInit {
  suppliers: Supplier[] = [];
  loading: boolean = false;
  errorMessage: string = '';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadSuppliers();
  }

  // ✅ Fetch all suppliers
  loadSuppliers() {
    this.loading = true;
    this.http.get<Supplier[]>(`${environment.apiBaseUrl}/api/suppliers/all-supplier`)
      .subscribe({
        next: (data) => {
          this.suppliers = data;
          this.loading = false;
        },
        error: (err) => {
          this.errorMessage = 'Failed to load suppliers.';
          this.loading = false;
        }
      });
  }

  // ✅ Enable edit mode
  enableEdit(supplier: Supplier) {
    supplier.isEditing = true;
  }

  // ✅ Save changes
  saveEdit(supplier: Supplier) {
    this.http.put(`${environment.apiBaseUrl}/api/suppliers/edit/${supplier.id}`, supplier)
      .subscribe({
        next: () => {
          supplier.isEditing = false;
        },
        error: () => {
          this.loadSuppliers();
        }
      });
  }

  // ✅ Cancel edit mode (reload suppliers)
  cancelEdit() {
    this.loadSuppliers();
  }

  // ✅ Delete supplier
  deleteSupplier(id: number) {
    if (confirm('Are you sure you want to delete this supplier?')) {
      this.http.delete(`${environment.apiBaseUrl}/api/suppliers/delete/${id}`)
        .subscribe({
          next: () => {
            this.suppliers = this.suppliers.filter(s => s.id !== id);
            this.playWaterDrop();
          },
          error: () => {
            this.playWaterDrop();
            this.loadSuppliers();
            
          }
        });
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

}
