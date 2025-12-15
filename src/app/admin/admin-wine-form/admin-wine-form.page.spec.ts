import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminWineFormPage } from './admin-wine-form.page';

describe('AdminWineFormPage', () => {
  let component: AdminWineFormPage;
  let fixture: ComponentFixture<AdminWineFormPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminWineFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
