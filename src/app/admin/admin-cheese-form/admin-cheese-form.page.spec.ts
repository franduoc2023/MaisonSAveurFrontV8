import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminCheeseFormPage } from './admin-cheese-form.page';

describe('AdminCheeseFormPage', () => {
  let component: AdminCheeseFormPage;
  let fixture: ComponentFixture<AdminCheeseFormPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminCheeseFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
