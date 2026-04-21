import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import 'jasmine';   // ← Ajoute cette ligne
describe('AppComponent', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],   // Standalone component
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the title in the template', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();                    // Important : déclenche le rendu
    const compiled = fixture.nativeElement as HTMLElement;

    // Change 'h1' si ton titre est dans un autre élément (ex: p, div, mat-toolbar, etc.)
    expect(compiled.querySelector('h1')?.textContent?.trim()).toContain('wind-erp');
  });

});
