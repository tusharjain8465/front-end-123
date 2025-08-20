import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface Supplier {
  id: number;
  name: string;
}

interface Bill {
  id: number;
  supplierName: string;
  dateTime: string;
  amount: number;
  type: string;
  isEditing?: boolean;
  originalAmount?: number;
}

@Component({
  selector: 'app-supplier-all-bills',
  templateUrl: './supplier-all-bills.component.html',
  styleUrls: ['./supplier-all-bills.component.css']
})
export class SupplierAllBillsComponent implements OnInit {

  suppliers: Supplier[] = [];
  bills: Bill[] = [];
  filteredBills: Bill[] = [];
  groupedBills: { [key: string]: Bill[] } = {};

  selectedSupplierId: number | null = null;
  selectedBillType: string = '';
  startDate: string = '';
  endDate: string = '';
  searchText: string = '';

  page: number = 0;
  size: number = 20;
  totalPages: number = 0;
  totalElements: number = 0;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.fetchSuppliers();
    this.fetchBills();
  }

  fetchSuppliers(): void {
    this.http.get<Supplier[]>(`${environment.apiBaseUrl}/api/suppliers/all-supplier`).subscribe(
      res => this.suppliers = res,
      err => console.error(err)
    );
  }

  fetchBills(): void {
    let params = new HttpParams()
      .set('page', this.page.toString())
      .set('size', this.size.toString());

    if (this.selectedSupplierId) {
      const supplierName = this.getSupplierNameById(this.selectedSupplierId);
      if (supplierName) params = params.set('supplier', supplierName);
    }

    if (this.startDate) params = params.set('startDate', this.startDate);
    if (this.endDate) params = params.set('endDate', this.endDate);
    if (this.searchText) params = params.set('search', this.searchText);

    // ✅ Add Bill Type as request param
    if (this.selectedBillType) {
      params = params.set('type', this.selectedBillType);
    }

    this.http.get<any>(`${environment.apiBaseUrl}/api/in-bills/all-bills`, { params }).subscribe(
      data => {
        const billsData = data.content || [];

        this.bills = billsData.map((b: any) => ({
          id: b.id,
          supplierName: b.supplierName,
          dateTime: b.dateTime,
          amount: b.amount,
          type: b.type.toLowerCase(),
          isEditing: false,
          originalAmount: b.amount
        }));

        this.totalPages = data.totalPages;
        this.totalElements = data.totalElements;

        this.filterBills();
      },
      err => console.error(err)
    );
  }

  get groupedDates(): string[] {
    return Object.keys(this.groupedBills);
  }

  filterBills(): void {
    this.filteredBills = this.bills.filter(bill => {
      let match = true;

      if (this.selectedBillType) match = match && bill.type === this.selectedBillType;
      return match;
    });

    // Group by date
    this.groupedBills = {};
    this.filteredBills.forEach(bill => {
      const dateKey = new Date(bill.dateTime).toDateString();
      if (!this.groupedBills[dateKey]) this.groupedBills[dateKey] = [];
      this.groupedBills[dateKey].push(bill);
    });
  }

  getSupplierNameById(id: number): string {
    const supplier = this.suppliers.find(s => s.id === id);
    return supplier ? supplier.name : '';
  }

  resetFilters(): void {
    this.selectedSupplierId = null;
    this.selectedBillType = '';
    this.startDate = '';
    this.endDate = '';
    this.searchText = '';
    this.page = 0;
    this.fetchBills();
  }

  // Edit/Discard
  editBill(bill: Bill): void {
    bill.isEditing = true;
  }

  discardEdit(bill: Bill): void {
    bill.amount = bill.originalAmount!;
    bill.isEditing = false;
  }

  submitEdit(bill: Bill): void {
    const params = new HttpParams().set('amount', bill.amount.toString());
    this.http.put(`${environment.apiBaseUrl}/api/in-bills/amount-edit/${bill.id}`, null, { params }).subscribe(
      () => {
        bill.isEditing = false;
        bill.originalAmount = bill.amount;
      },
      err => console.error(err)
    );
  }

  // Delete
  deleteBill(bill: Bill): void {
    if (confirm('Are you sure you want to delete this bill?')) {
      this.http.delete(`${environment.apiBaseUrl}/api/in-bills/delete/${bill.id}`).subscribe(
        () => this.fetchBills(),
        err => this.fetchBills()
      );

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


  // Pagination
  goToPage(pageIndex: number) {
    if (pageIndex < 0 || pageIndex >= this.totalPages) return;
    this.page = pageIndex;
    this.fetchBills();
  }

  nextPage() {
    this.goToPage(this.page + 1);
  }

  prevPage() {
    this.goToPage(this.page - 1);
  }

  onSearchChange() {
    this.page = 0;
    this.fetchBills();
  }
}
