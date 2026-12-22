import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { metaResponseSchema, type MetaResponse } from '@logigator/contract';
import { ApiBaseService } from './api-base.service';

@Injectable({ providedIn: 'root' })
export class MetaApiService {
  private readonly api = inject(ApiBaseService);

  private _shared: Promise<MetaResponse> | null = null;

  /**
   * GET /api/meta — what the deployment tells clients about itself. Never from
   * the browser's cache, which would answer a restored tab with the deployment
   * it was opened on.
   */
  get(): Observable<MetaResponse> {
    return this.api.get('/api/meta', metaResponseSchema, undefined, 'no-store');
  }

  /** One answer for everything that asks at startup. A failure is not kept. */
  getShared(): Promise<MetaResponse> {
    this._shared ??= firstValueFrom(this.get()).catch((err: unknown) => {
      this._shared = null;
      throw err;
    });
    return this._shared;
  }
}
