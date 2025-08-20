import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierAllBillsComponent } from './supplier-all-bills.component';

describe('SupplierAllBillsComponent', () => {
  let component: SupplierAllBillsComponent;
  let fixture: ComponentFixture<SupplierAllBillsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplierAllBillsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupplierAllBillsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
