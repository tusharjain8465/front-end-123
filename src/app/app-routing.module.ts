import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { CentralNavigationComponent } from './central-navigation/central-navigation.component';

import { ClientManagementComponent } from './client-management/client-management.component';
import { SalesManagementComponent } from './sales-management/sales-management.component';
import { ProfitComponent } from './profit/profit.component';
import { ViewHistoryComponent } from './view-history/view-history.component';
import { ViewSalesComponent } from './view-sales/view-sales.component';
import { SendPdfComponent } from './send-pdf/send-pdf.component';
import { AddClientComponent } from './client-management/add-client/add-client.component';
import { ExistingClientsComponent } from './client-management/existing-clients/existing-clients.component';
import { ForgotPasswordComponent } from './auth/forgetpassword/forgetpassword.component';
import { AuthGuard } from './auth/auth.guard'; // 👈 Import the guard
import { SalesDashboardComponent } from './sales-dashboard/sales-dashboard.component';
import { DepositComponent } from './deposit/deposit.component';
import { AddDepositComponent } from './deposit/add-deposit/add-deposit.component';
import { SupplierAddComponent } from './supplier/supplier-add/supplier-add.component';
import { SupplierOutBillComponent } from './supplier/supplier-out-bill/supplier-out-bill.component';
import { SupplierAllBillsComponent } from './supplier/supplier-all-bills/supplier-all-bills.component';
import { SupplierComponent } from './supplier/supplier.component';
import { SupplierInBillComponent } from './supplier/supplier-in-bill/supplier-in-bill.component';
import { AllSupplierComponent } from './supplier/all-supplier/all-supplier.component';
import { TrashComponent } from './trash/trash.component';
import { OrderBookComponent } from './order-book/order-book.component';
import { ExistingOrdersComponent } from './existing-orders/existing-orders.component';
import { InvoiceComponent } from './invoice/invoice.component';


const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forget-password', component: ForgotPasswordComponent },

  // 👇 All protected with AuthGuard
  { path: 'central-navigation', component: CentralNavigationComponent, canActivate: [AuthGuard] },
  { path: 'client-management', component: ClientManagementComponent, canActivate: [AuthGuard] },
  { path: 'sales-management', component: SalesManagementComponent, canActivate: [AuthGuard] },
  { path: 'profit', component: ProfitComponent, canActivate: [AuthGuard] },
  { path: 'view-history', component: ViewHistoryComponent, canActivate: [AuthGuard] },
  { path: 'view-sales', component: ViewSalesComponent, canActivate: [AuthGuard] },
  { path: 'send-pdf', component: SendPdfComponent, canActivate: [AuthGuard] },
  { path: 'sales-dashboard', component: SalesDashboardComponent, canActivate: [AuthGuard] },

  // 👇 Deposit routes
  { path: 'deposit', component: DepositComponent, canActivate: [AuthGuard] },
  { path: 'deposit/add', component: AddDepositComponent, canActivate: [AuthGuard] },

  { path: 'add-client', component: AddClientComponent, canActivate: [AuthGuard] },
  { path: 'existing-clients', component: ExistingClientsComponent, canActivate: [AuthGuard] },

  { path: 'supplier', component: SupplierComponent, canActivate: [AuthGuard] },
  { path: 'supplier/add', component: SupplierAddComponent, canActivate: [AuthGuard] },
  { path: 'supplier/out-bill', component: SupplierOutBillComponent, canActivate: [AuthGuard] },
  { path: 'supplier/in-bill', component: SupplierInBillComponent, canActivate: [AuthGuard] },

  { path: 'supplier/all-bill', component: SupplierAllBillsComponent, canActivate: [AuthGuard] },
  { path: 'supplier/all-supplier', component: AllSupplierComponent, canActivate: [AuthGuard] },
  { path: 'trash', component: TrashComponent, canActivate: [AuthGuard] },
  { path: 'order', component: OrderBookComponent, canActivate: [AuthGuard] },
  { path: 'existing-order', component: ExistingOrdersComponent, canActivate: [AuthGuard] },
  { path: 'invoice', component: InvoiceComponent, canActivate: [AuthGuard] },







  // Wildcard route (optional)
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
