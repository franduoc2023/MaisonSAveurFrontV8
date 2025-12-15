import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SellerAnalyticsPage } from './seller-analytics.page';

describe('SellerAnalyticsPage', () => {
  let component: SellerAnalyticsPage;
  let fixture: ComponentFixture<SellerAnalyticsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SellerAnalyticsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
