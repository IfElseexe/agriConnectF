import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';

/** What the app provides at the top level, with HTTP faked. For use in specs. */
export const testProviders = [
  provideRouter([]),
  provideHttpClient(),
  provideHttpClientTesting(),
  { provide: MAT_DIALOG_DATA, useValue: {} },
  { provide: MatDialogRef, useValue: { close: () => {} } }
];
