import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface Supplier {
  id: number;
  name: string;
  contactNo?: string;
  location?: string;
}

@Component({
  selector: 'app-supplier-out-bill',
  templateUrl: './supplier-out-bill.component.html',
  styleUrls: ['./supplier-out-bill.component.css']
})
export class SupplierOutBillComponent implements OnInit {
  outBillForm!: FormGroup;
  suppliers: Supplier[] = [];
  selectedFiles: File[] = [];
  submitting = false;
  successMsg = '';
  indianDateTime: string = '';

  constructor(private fb: FormBuilder, private http: HttpClient) { }

  ngOnInit(): void {
    this.indianDateTime = this.getCurrentISTDateTime();

    this.outBillForm = this.fb.group({
      date: [this.indianDateTime, Validators.required],
      supplier: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(1)]],
      files: [null]
    });

    this.loadSuppliers();
  }

  // Load suppliers from backend API
  loadSuppliers(): void {
    this.http.get<Supplier[]>(`${environment.apiBaseUrl}/api/suppliers/all-supplier`)
      .subscribe({
        next: (res) => this.suppliers = res,
        error: (err) => console.error('Failed to load suppliers', err)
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


  // IST datetime helper
  private getCurrentISTDateTime(): string {
    const now = new Date();
    const istOffset = 330; // UTC+5:30
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const istTime = new Date(utc + istOffset * 60000);

    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${istTime.getFullYear()}-${pad(istTime.getMonth() + 1)}-${pad(istTime.getDate())}T${pad(istTime.getHours())}:${pad(istTime.getMinutes())}:${pad(istTime.getSeconds())}`;
  }

  // File selection
  onFileSelected(event: any): void {
    if (event.target.files && event.target.files.length > 0) {
      this.selectedFiles = Array.from(event.target.files);
      this.outBillForm.patchValue({ files: this.selectedFiles });
    }
  }

  // Submit Out Bill
  onSubmit(): void {
    if (this.outBillForm.invalid) {
      this.outBillForm.markAllAsTouched();
      return;
    }

    this.submitting = true;

    const formData = new FormData();
    formData.append('supplier', this.outBillForm.value.supplier); // supplier name
    formData.append('amount', this.outBillForm.value.amount);
    formData.append('date', this.outBillForm.value.date);
    this.selectedFiles.forEach(file => formData.append('files', file));

    this.http.post(`${environment.apiBaseUrl}/api/in-bills/out-bill`, formData)
      .subscribe({
        next: (res: any) => {
          this.successMsg = 'Out Bill submitted successfully!';
          this.playSoftPing();
          setTimeout(() => {
            this.selectedFiles = [];
            this.indianDateTime = this.getCurrentISTDateTime();
            this.outBillForm.reset({ date: this.indianDateTime });
            this.successMsg = '';
          }, 2000);
          this.submitting = false;
        },
        error: (err) => {
          this.playSoftPing();
          console.error(err);
          this.submitting = false;
        }
      });
  }
}
