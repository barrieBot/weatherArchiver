import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Startpage } from './startpage';

describe('Startpage', () => {
  let component: Startpage;
  let fixture: ComponentFixture<Startpage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Startpage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Startpage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
