import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfissaoComponent } from './profissao.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';

describe('ProfissaoComponent', () => {
  let component: ProfissaoComponent;
  let fixture: ComponentFixture<ProfissaoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfissaoComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAnimations(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfissaoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve exibir o título "Profissões"', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h2')?.textContent).toContain('Profissões');
  });
});
