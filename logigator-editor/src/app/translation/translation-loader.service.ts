import { inject, Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { LoadFailuresService } from '../app-version/load-failures.service';
import { LoggingService } from '../logging/logging.service';

@Injectable({
  providedIn: 'root'
})
export class TranslationLoaderService implements TranslocoLoader {
  private readonly loggingService = inject(LoggingService);
  private readonly loadFailures = inject(LoadFailuresService);

  async getTranslation(lang: string): Promise<Translation> {
    try {
      const module = await import(`../../i18n/${lang}.ts`);
      return module.default;
    } catch (err) {
      this.loggingService.error(
        `Language file for '${lang}' not found. Fallback to 'en'`,
        'TranslationLoaderService'
      );

      const module = await import('../../i18n/en');
      this.loadFailures.report(err, 'TranslationLoaderService');
      return module.default;
    }
  }
}
