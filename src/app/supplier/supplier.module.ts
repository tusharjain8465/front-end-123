import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SupplierRoutingModule } from './supplier-routing.module';
import { SupplierInBillComponent } from './supplier-in-bill/supplier-in-bill.component';
import { AllSupplierComponent } from './all-supplier/all-supplier.component';
import { FormsModule } from '@angular/forms';



@NgModule({
  declarations: [
    SupplierInBillComponent,
    CommonModule,   // 👈 this gives you *ngIf, *ngFor, and pipes like 'date'
    AllSupplierComponent
  ],
  imports: [
    CommonModule,
    SupplierRoutingModule,
    FormsModule,
  ]
})
export class SupplierModule { }
