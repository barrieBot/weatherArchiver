import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Statgraph } from './statgraph';

describe('Statgraph', () => {
  let component: Statgraph;
  let fixture: ComponentFixture<Statgraph>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Statgraph],
    }).compileComponents();

    fixture = TestBed.createComponent(Statgraph);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
