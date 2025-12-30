import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-dialog',
  standalone: true,
  imports: [MatDialogModule, CommonModule, MatIconModule],
  template: `
    <div class="error-dialog-content">
      <div class="error-icon">
        <mat-icon color="warn">error_outline</mat-icon>
      </div>
      <h2 mat-dialog-title>Erreur</h2>
      <div mat-dialog-content>
        <p>{{ data.message }}</p>
      </div>
      <div mat-dialog-actions align="end">
        <button mat-raised-button mat-dialog-close color="warn">Fermer</button>
      </div>
    </div>
  `,
  styles: [`
    .error-dialog-content {
      padding: 16px 0 8px 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 280px;
    }
    .error-icon {
      margin-bottom: 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
    }
    .error-icon .mat-icon {
      font-size: 64px !important;
      height: 64px !important;
      width: 64px !important;
      line-height: 64px !important;
      display: block;
    }
    h2 {
      color: #d32f2f;
      margin-bottom: 8px;
      font-weight: 700;
      letter-spacing: 1px;
      text-align: center;
    }
    p {
      color: #333;
      font-size: 1.13em;
      text-align: center;
      margin: 0 0 8px 0;
    }
    [mat-dialog-actions] {
      margin-top: 18px;
      width: 100%;
      display: flex;
      justify-content: flex-end;
    }
    button[mat-dialog-close] {
      font-weight: 600;
      border-radius: 8px;
      min-width: 90px;
    }
  `]
})
export class ErrorDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: { message: string }) {}
}
