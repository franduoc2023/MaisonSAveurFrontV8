import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SellerProductPage } from './seller-product.page';

describe('SellerProductPage', () => {
  let component: SellerProductPage;
  let fixture: ComponentFixture<SellerProductPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SellerProductPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
