import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierInBillComponent } from './supplier-in-bill.component';

describe('SupplierInBillComponent', () => {
  let component: SupplierInBillComponent;
  let fixture: ComponentFixture<SupplierInBillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplierInBillComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupplierInBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
