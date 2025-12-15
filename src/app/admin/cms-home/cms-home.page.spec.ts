import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CmsHomePage } from './cms-home.page';

describe('CmsHomePage', () => {
  let component: CmsHomePage;
  let fixture: ComponentFixture<CmsHomePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CmsHomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
