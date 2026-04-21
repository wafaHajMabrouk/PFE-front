import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RefreshService {
  private refreshCandidaturesSource = new Subject<void>();
  refreshCandidatures$ = this.refreshCandidaturesSource.asObservable();

  triggerRefreshCandidatures(): void {
    this.refreshCandidaturesSource.next();
  }
}
