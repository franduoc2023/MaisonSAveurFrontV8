import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SellerProductsPage } from './seller-products.page';

describe('SellerProductsPage', () => {
  let component: SellerProductsPage;
  let fixture: ComponentFixture<SellerProductsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SellerProductsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
