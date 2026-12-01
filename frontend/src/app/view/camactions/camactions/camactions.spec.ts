import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Camactions } from './camactions';

describe('Camactions', () => {
  let component: Camactions;
  let fixture: ComponentFixture<Camactions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Camactions],
    }).compileComponents();

    fixture = TestBed.createComponent(Camactions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
