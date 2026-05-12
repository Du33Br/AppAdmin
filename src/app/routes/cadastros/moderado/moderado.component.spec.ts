import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModeradoComponent } from './moderado.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';

describe('ModeradoComponent', () => {
  let component: ModeradoComponent;
  let fixture: ComponentFixture<ModeradoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModeradoComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAnimations(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ModeradoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve exibir o título "Moderadores"', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h2')?.textContent).toContain('Moderadores');
  });
});
