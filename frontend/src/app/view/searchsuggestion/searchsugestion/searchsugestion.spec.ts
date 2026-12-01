import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Searchsugestion } from './searchsugestion';

describe('Searchsugestion', () => {
  let component: Searchsugestion;
  let fixture: ComponentFixture<Searchsugestion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Searchsugestion],
    }).compileComponents();

    fixture = TestBed.createComponent(Searchsugestion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
