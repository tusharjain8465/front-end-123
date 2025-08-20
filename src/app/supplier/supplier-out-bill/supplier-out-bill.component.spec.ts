import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierOutBillComponent } from './supplier-out-bill.component';

describe('SupplierOutBillComponent', () => {
  let component: SupplierOutBillComponent;
  let fixture: ComponentFixture<SupplierOutBillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplierOutBillComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupplierOutBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
