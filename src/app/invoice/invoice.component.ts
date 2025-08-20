import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface Item {
  description: string;
  qty: number;
  rate: number;
  gstPercent: number;
  amount?: number;
}

@Component({
  selector: 'app-invoice',
  templateUrl: './invoice.component.html',
  styleUrls: ['./invoice.component.css']
})
export class InvoiceComponent {

  constructor(private http: HttpClient) {
    this.invoice.invoiceNo = this.generateInvoiceNo();
  }

  private pdfBaseUrl = `${environment.apiBaseUrl}/api/pdf/generate-gst-bill`;

  invoice = {
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    shop: {
      name: 'Arihant Mobile Shop',
      address: 'Veer Savarkar Shopping Center, Songadh',
      phone: '9537886555',
      gstin: ''
    },
    customer: {
      name: '',
      address: '',
      phone: '',
      gstin: ''
    },
    items: <Item[]>[
      { description: '', qty: 1, rate: 0, gstPercent: 18 }
    ],
    discount: 0,
    terms: 'Goods once sold will not be taken back. Payment due within 7 days.',
    invoiceBgColor: '#FFFFFF',
    customerBoxColor: '#87CEEB',
    headerColor: '#0079B6'
  };


  addItem() {
    this.invoice.items.push({ description: '', qty: 1, rate: 0, gstPercent: 18 });
  }

  removeItem(index: number) {
    this.invoice.items.splice(index, 1);
  }

  calculateTotals() {
    let subTotal = 0;
    let gst = 0;
    this.invoice.items.forEach(item => {
      item.amount = item.qty * item.rate;
      const gstAmt = (item.amount * item.gstPercent) / 100;
      subTotal += item.amount;
      gst += gstAmt;
    });

    return {
      subTotal: subTotal,
      gst: gst,
      totalAmount: subTotal - this.invoice.discount + gst
    };
  }

  generateInvoice() {
    const totals = this.calculateTotals();

    const payload = {
      ...this.invoice,
      subTotal: totals.subTotal,
      gst: totals.gst,
      totalAmount: totals.totalAmount
    };

    this.http.post(this.pdfBaseUrl, payload, { responseType: 'blob' }).subscribe((res: Blob) => {
      const file = new Blob([res], { type: 'application/pdf' });
      const fileURL = window.URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = fileURL;
      a.download = 'invoice.pdf';
      a.click();
    });
  }

  generateInvoiceNo(): string {
    const customerName = this.invoice.customer.name || "Customer";
    const shopName = this.invoice.shop.name || "Shop";
    const dateStr = this.invoice.invoiceDate.replace(/-/g, ""); // YYYYMMDD

    const cleanCustomer = customerName.trim().replace(/\s+/g, "_");
    const cleanShop = shopName.trim().replace(/\s+/g, "_");

    const invoiceNo = `${cleanShop}_${cleanCustomer}_${dateStr}`;
    this.invoice.invoiceNo = invoiceNo;  // update invoice object
    return invoiceNo;
  }

}
