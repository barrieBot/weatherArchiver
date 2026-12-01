import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Camviewer } from './camviewer';

describe('Camviewer', () => {
  let component: Camviewer;
  let fixture: ComponentFixture<Camviewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Camviewer],
    }).compileComponents();

    fixture = TestBed.createComponent(Camviewer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
