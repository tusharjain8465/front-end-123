import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface Supplier {
  id: number;
  name: string;
}

interface Order {
  id?: number;
  dateTime: string;
  supplier: string;
  notes: string;
}

@Component({
  selector: 'app-order-book',
  templateUrl: './order-book.component.html',
  styleUrls: ['./order-book.component.css']
})
export class OrderBookComponent implements OnInit {
  orderForm!: FormGroup;
  suppliers: Supplier[] = [];
  orders: Order[] = [];   // store all orders fetched from backend
  submitting = false;
  submitted = false;
  successMsg = '';
  indianDateTime: string = '';
  router: any;

  constructor(private fb: FormBuilder, private http: HttpClient) { }

  ngOnInit(): void {
    this.indianDateTime = this.getCurrentISTDateTime();

    this.orderForm = this.fb.group({
      date: [this.indianDateTime, Validators.required],
      supplier: ['', Validators.required],
      notes: ['']
    });

    this.loadSuppliers();
    this.loadOrders();
  }

  // Load suppliers from API
  loadSuppliers(): void {
    this.http.get<Supplier[]>(`${environment.apiBaseUrl}/api/suppliers/all-supplier`)
      .subscribe({
        next: (res) => this.suppliers = res,
        error: (err) => console.error('Failed to load suppliers', err)
      });
  }

  // Load all orders
  loadOrders(): void {
    this.http.get<Order[]>(`${environment.apiBaseUrl}/api/orders/all`)
      .subscribe({
        next: (res) => this.orders = res,
        error: (err) => console.error('Failed to load orders', err)
      });
  }

  // IST datetime helper
  private getCurrentISTDateTime(): string {
    const now = new Date();
    const istOffset = 330;
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const istTime = new Date(utc + istOffset * 60000);
    const pad = (n: number) => n.toString().padStart(2, '0');

    return `${istTime.getFullYear()}-${pad(istTime.getMonth() + 1)}-${pad(istTime.getDate())}T${pad(istTime.getHours())}:${pad(istTime.getMinutes())}:${pad(istTime.getSeconds())}`;
  }

  // Submit
  onSubmit(): void {
    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      return;
    }

    this.submitting = true;

    const orderPayload = {
      dateTime: this.orderForm.value.date,
      supplier: this.orderForm.value.supplier,
      notes: this.orderForm.value.notes
    };

    this.http.post(`${environment.apiBaseUrl}/api/orders/add`, orderPayload)
      .subscribe({
        next: () => {
          this.successMsg = 'Order submitted successfully!';
          this.submitted = true;
          this.submitting = false;
          this.loadOrders();
          this.loadSuppliers();
          this.orderForm.reset({
            date: this.getCurrentISTDateTime(),
            supplier: '',
            notes: ''
          });

          this.router.navigate(['/existing-order']);
        },
        error: (err) => {
          this.loadOrders();
          this.loadSuppliers();
          console.error(err);
          this.submitting = false;
          this.router.navigate(['/existing-order']);

        }
      });

  }

  // Edit existing order
  updateOrder(order: Order): void {
    this.http.put(`${environment.apiBaseUrl}/api/orders/edit/${order.id}`, order)
      .subscribe({
        next: () => {
          this.successMsg = 'Order updated successfully!';
          this.loadOrders();
          this.loadSuppliers();
        },
        error: (err) => {
          this.loadOrders();
          this.loadSuppliers();
        }
      });
  }

  // Delete order
  deleteOrder(id: number): void {
    this.http.delete(`${environment.apiBaseUrl}/api/orders/delete/${id}`)
      .subscribe({
        next: () => {
          this.successMsg = 'Order deleted successfully!';
          this.loadOrders();
          this.loadSuppliers();

        },
        error: (err) => {
          this.loadOrders();
          this.loadSuppliers();
        }
      });
  }

  editOrder() {
    this.submitted = false;
    this.successMsg = 'Edited SuccessFully!!';
  }

  generatePdf() {
    console.log('Generate PDF for order:', this.orderForm.value);
  }
}
