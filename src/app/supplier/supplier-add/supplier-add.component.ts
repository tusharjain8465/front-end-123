import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-supplier-add',
  templateUrl: './supplier-add.component.html',
  styleUrls: ['./supplier-add.component.css']
})
export class SupplierAddComponent implements OnInit {
  submitting = false;

  form = this.fb.group({
    datetimeIST: ['', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(80)]],
    contactNo: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[6-9]\d{9}$/), // starts with 6-9, total 10 digits
        Validators.minLength(10),
        Validators.maxLength(10)
      ]
    ],
    location: ['', Validators.required]
  });


  constructor(private fb: FormBuilder, private http: HttpClient) { }

  ngOnInit(): void {
    this.form.patchValue({ datetimeIST: this.nowISTForInput() });
  }

  private nowISTForInput(): string {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000; // UTC
    const istMs = utcMs + 330 * 60000; // IST offset
    const d = new Date(istMs);
    return this.toInputValue(d);
  }

  private toInputValue(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    // include seconds to avoid LocalDateTime parse error
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;

    const payload = {
      name: this.form.value.name,
      contactNo: this.form.value.contactNo,
      location: this.form.value.location,
      datetimeIST: this.form.value.datetimeIST
    };

    this.http.post(`${environment.apiBaseUrl}/api/suppliers/add`, payload)
      .subscribe({
        next: (res: any) => {
          // Show popup alert
          alert(`Supplier "${res.name}" added successfully at ${res.datetimeIST}`);

          this.playSoftPing();
          // Reset form immediately
          this.form.reset({ datetimeIST: this.nowISTForInput() });

          this.submitting = false;
        },
        error: (err) => {
          console.error(err);
          this.submitting = false;
          this.playSoftPing();
        }
      });
  }



  // Beep function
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
