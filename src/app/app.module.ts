import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';

import { AppRoutingModule } from './app-routing.module';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { AppComponent } from './app.component';

// Auth components
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ForgotPasswordComponent } from './auth/forgetpassword/forgetpassword.component';

// Main navigation
import { CentralNavigationComponent } from './central-navigation/central-navigation.component';

// Client management
import { AddClientComponent } from './client-management/add-client/add-client.component';
import { ExistingClientsComponent } from './client-management/existing-clients/existing-clients.component';

// Sales
import { SalesManagementComponent } from './sales-management/sales-management.component';
import { SalesDashboardComponent } from './sales-dashboard/sales-dashboard.component';
import { ViewSalesComponent } from './view-sales/view-sales.component';

// Other modules
import { ProfitComponent } from './profit/profit.component';
import { ViewHistoryComponent } from './view-history/view-history.component';
import { SendPdfComponent } from './send-pdf/send-pdf.component';

// Deposit
import { DepositComponent } from './deposit/deposit.component';
import { AddDepositComponent } from './deposit/add-deposit/add-deposit.component';

// Supplier
import { SupplierComponent } from './supplier/supplier.component';
import { SupplierAddComponent } from './supplier/supplier-add/supplier-add.component';
import { SupplierOutBillComponent } from './supplier/supplier-out-bill/supplier-out-bill.component';
import { SupplierAllBillsComponent } from './supplier/supplier-all-bills/supplier-all-bills.component';
import { SupplierInBillComponent } from './supplier/supplier-in-bill/supplier-in-bill.component';
import { AllSupplierComponent } from './supplier/all-supplier/all-supplier.component';

// Other components
import { TrashComponent } from './trash/trash.component';
import { OrderBookComponent } from './order-book/order-book.component';
import { ExistingOrdersComponent } from './existing-orders/existing-orders.component';
import { TruncateWordsPipe } from './order-book/truncate.pipe';
import { ClientManagementComponent } from './client-management/client-management.component';
import { InvoiceComponent } from './invoice/invoice.component';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,
    CentralNavigationComponent,
    AddClientComponent,
    ExistingClientsComponent,
    SalesManagementComponent,
    SalesDashboardComponent,
    ViewSalesComponent,
    ProfitComponent,
    ViewHistoryComponent,
    SendPdfComponent,
    DepositComponent,
    AddDepositComponent,
    SupplierComponent,
    SupplierInBillComponent,
    SupplierAddComponent,
    SupplierOutBillComponent,
    SupplierAllBillsComponent,
    AllSupplierComponent,
    TrashComponent,
    OrderBookComponent,
    ExistingOrdersComponent,
    TruncateWordsPipe,
    ClientManagementComponent,
    InvoiceComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,       // Must be before TranslateModule
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule,
    TranslateModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot(),
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
