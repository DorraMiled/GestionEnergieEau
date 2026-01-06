import { Component, OnInit, ViewChild, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { PompeService } from '../../services/pompe.service';
import { Pompe } from '../../models/pompe.model';

@Component({
  selector: 'app-pompes',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './pompes.component.html',
  styleUrls: ['./pompes.component.scss']
})
export class PompesComponent implements OnInit {
  displayedColumns: string[] = ['id', 'reference', 'puissance', 'statut', 'dateMiseEnService', 'actions'];
  dataSource!: MatTableDataSource<Pompe>;
  pompeForm: FormGroup;
  showForm = false;
  loading = true;
  editMode = false;
  currentPompeId?: number;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private pompeService: PompeService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.pompeForm = this.fb.group({
      reference: ['', Validators.required],
      puissance: ['', [Validators.required, Validators.min(0)]],
      statut: ['ACTIF', Validators.required],
      dateMiseEnService: [new Date(), Validators.required]
    });
  }

  ngOnInit() {
    this.loadPompes();
  }

  loadPompes() {
    this.loading = true;
    this.pompeService.getAll().subscribe({
      next: (data) => {
        this.dataSource = new MatTableDataSource(data);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.showNotification('Erreur lors du chargement des pompes');
        this.loading = false;
      }
    });
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.pompeForm.reset({ statut: 'ACTIF', dateMiseEnService: new Date() });
      this.editMode = false;
      this.currentPompeId = undefined;
    }
  }

  onSubmit() {
    if (this.pompeForm.valid) {
      if (this.editMode && this.currentPompeId) {
        this.pompeService.update(this.currentPompeId, this.pompeForm.value).subscribe({
          next: () => {
            this.showNotification('Pompe modifiée avec succès');
            this.toggleForm();
            this.loadPompes();
          },
          error: (err) => {
            console.error('Erreur:', err);
            this.showNotification('Erreur lors de la modification');
          }
        });
      } else {
        this.pompeService.create(this.pompeForm.value).subscribe({
          next: () => {
            this.showNotification('Pompe créée avec succès');
            this.toggleForm();
            this.loadPompes();
          },
          error: (err) => {
            console.error('Erreur:', err);
            this.showNotification('Erreur lors de la création');
          }
        });
      }
    }
  }

  editPompe(pompe: Pompe) {
    this.editMode = true;
    this.currentPompeId = pompe.id;
    this.showForm = true;
    this.pompeForm.patchValue(pompe);
  }

  onView(pompe: Pompe) {
    this.dialog.open(PompeDetailsDialog, {
      width: '650px',
      data: pompe
    });
  }

  deletePompe(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette pompe ?')) {
      this.pompeService.delete(id).subscribe({
        next: () => {
          this.showNotification('Pompe supprimée avec succès');
          this.loadPompes();
        },
        error: (err) => {
          console.error('Erreur:', err);
          this.showNotification('Erreur lors de la suppression');
        }
      });
    }
  }

  getStatutColor(statut: string): string {
    const statutColors: { [key: string]: string } = {
      'ACTIF': 'primary',
      'INACTIF': 'warn',
      'EN_MAINTENANCE': 'accent'
    };
    return statutColors[statut] || 'basic';
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  showNotification(message: string) {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });
  }
}

// Dialog Component pour afficher les détails de la pompe
@Component({
  selector: 'pompe-details-dialog',
  template: `
    <div class="modern-dialog">
      <div class="header-electric">
        <div class="wave-content">
          <div class="pompe-icon">
            <mat-icon>power</mat-icon>
          </div>
          <div class="header-info">
            <h2>{{ data.reference }}</h2>
            <p>{{ getStatutLabel() }}</p>
          </div>
        </div>
        <button mat-icon-button mat-dialog-close class="close-btn">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="content-wrapper">
          <!-- Indicateur de puissance -->
          <div class="power-section">
            <div class="power-display">
              <div class="power-circle">
                <mat-icon>bolt</mat-icon>
                <span class="power-value">{{ data.puissance }}</span>
                <span class="power-unit">kW</span>
              </div>
            </div>
          </div>

          <!-- Métriques en cartes -->
          <div class="metrics-grid">
            <div class="metric-card electric-gradient">
              <div class="metric-icon">
                <mat-icon>label</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-label">Référence</span>
                <span class="metric-value-text">{{ data.reference }}</span>
              </div>
            </div>

            <div class="metric-card status-gradient" [ngClass]="getStatutClass()">
              <div class="metric-icon">
                <mat-icon>{{ getStatutIcon() }}</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-label">Statut</span>
                <span class="metric-value-text">{{ getStatutLabel() }}</span>
              </div>
            </div>

            <div class="metric-card date-gradient">
              <div class="metric-icon">
                <mat-icon>event</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-label">Mise en service</span>
                <span class="metric-value-text">{{ data.dateMiseEnService | date:'dd/MM/yyyy' }}</span>
              </div>
            </div>

            <div class="metric-card duration-gradient">
              <div class="metric-icon">
                <mat-icon>schedule</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-label">En service depuis</span>
                <span class="metric-value-text">{{ getServiceDuration() }}</span>
              </div>
            </div>
          </div>

         

          
        </div>
      </mat-dialog-content>

      <mat-dialog-actions>
        <button mat-raised-button mat-dialog-close class="action-btn">
          <mat-icon>check_circle</mat-icon>
          Fermer
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .modern-dialog {
      background: #f8f9fa;
      margin: -24px;
      border-radius: 16px;
      overflow: hidden;
    }

    .header-electric {
      position: relative;
      padding: 32px 24px 80px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
      clip-path: polygon(0 0, 100% 0, 100% 85%, 0 100%);
    }

    .wave-content {
      display: flex;
      align-items: center;
      gap: 20px;
      color: white;
    }

    .pompe-icon {
      width: 70px;
      height: 70px;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }

    .pompe-icon mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #ffd700;
    }

    .header-info h2 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      color: white;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .header-info p {
      margin: 4px 0 0 0;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.9);
    }

    .close-btn {
      position: absolute;
      top: 16px;
      right: 16px;
      color: white;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
    }

    mat-dialog-content {
      padding: 0;
      margin: 0;
      max-height: none !important;
    }

    .content-wrapper {
      padding: 24px;
    }

    .power-section {
      display: flex;
      justify-content: center;
      margin-bottom: 32px;
    }

    .power-display {
      position: relative;
    }

    .power-circle {
      width: 180px;
      height: 180px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 32px rgba(102, 126, 234, 0.4);
      position: relative;
      overflow: hidden;
    }

    .power-circle::before {
      content: '';
      position: absolute;
      width: 150px;
      height: 150px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
    }

    .power-circle mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #ffd700;
      z-index: 1;
      animation: electric 1.5s infinite;
    }

    @keyframes electric {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .power-value {
      font-size: 36px;
      font-weight: 700;
      color: white;
      z-index: 1;
      margin-top: 8px;
    }

    .power-unit {
      font-size: 16px;
      color: rgba(255, 255, 255, 0.9);
      z-index: 1;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .metric-card {
      padding: 20px;
      border-radius: 16px;
      color: white;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .metric-card:hover {
      transform: translateY(-4px);
    }

    .electric-gradient {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .status-gradient {
      background: linear-gradient(135deg, #06beb6 0%, #48b1bf 100%);
    }

    .status-gradient.actif {
      background: linear-gradient(135deg, #56ab2f 0%, #a8e063 100%);
    }

    .status-gradient.inactif {
      background: linear-gradient(135deg, #ee0979 0%, #ff6a00 100%);
    }

    .status-gradient.maintenance {
      background: linear-gradient(135deg, #f2994a 0%, #f2c94c 100%);
    }

    .date-gradient {
      background: linear-gradient(135deg, #4776e6 0%, #8e54e9 100%);
    }

    .duration-gradient {
      background: linear-gradient(135deg, #9d50bb 0%, #6e48aa 100%);
    }

    .metric-icon {
      position: absolute;
      top: 16px;
      right: 16px;
      opacity: 0.3;
    }

    .metric-icon mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }

    .metric-data {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .metric-label {
      font-size: 11px;
      opacity: 0.9;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .metric-value-text {
      font-size: 18px;
      font-weight: 700;
    }

    .power-bar-section {
      background: white;
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }

    .power-bar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .power-bar-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: #666;
      font-weight: 600;
    }

    .power-bar-value {
      font-size: 16px;
      font-weight: 700;
      color: #667eea;
    }

    .power-bar-container {
      height: 24px;
      background: #e0e0e0;
      border-radius: 12px;
      overflow: hidden;
      position: relative;
    }

    .power-bar {
      height: 100%;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      position: relative;
      transition: width 1s ease-in-out;
    }

    .power-bar-glow {
      position: absolute;
      top: 0;
      right: 0;
      width: 50px;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4));
      animation: shimmer 2s infinite;
    }

    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }

    .power-labels {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
      font-size: 11px;
      color: #999;
    }

    .info-section {
      margin-bottom: 16px;
    }

    .info-card {
      background: white;
      border-radius: 16px;
      padding: 20px;
      display: flex;
      gap: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }

    .info-card > mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #667eea;
    }

    .info-content {
      flex: 1;
    }

    .info-content h4 {
      margin: 0 0 12px 0;
      color: #333;
      font-size: 16px;
      font-weight: 600;
    }

    .info-details {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .info-key {
      color: #666;
      font-size: 13px;
    }

    .info-value {
      color: #333;
      font-weight: 600;
      font-size: 13px;
    }

    mat-dialog-actions {
      background: #f8f9fa;
      padding: 20px 24px;
      margin: 0;
      border-top: 1px solid #e0e0e0;
      justify-content: center;
    }

    .action-btn {
      padding: 12px 32px;
      font-size: 16px;
      font-weight: 600;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 24px;
    }
  `],
  standalone: true,
  imports: [CommonModule, MaterialModule]
})
export class PompeDetailsDialog {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Pompe
  ) {}

  getStatutLabel(): string {
    const labels: { [key: string]: string } = {
      'ACTIF': 'Actif',
      'INACTIF': 'Inactif',
      'EN_MAINTENANCE': 'En maintenance'
    };
    return labels[this.data.statut] || this.data.statut;
  }

  getStatutClass(): string {
    const classes: { [key: string]: string } = {
      'ACTIF': 'actif',
      'INACTIF': 'inactif',
      'EN_MAINTENANCE': 'maintenance'
    };
    return classes[this.data.statut] || '';
  }

  getStatutIcon(): string {
    const icons: { [key: string]: string } = {
      'ACTIF': 'check_circle',
      'INACTIF': 'cancel',
      'EN_MAINTENANCE': 'build'
    };
    return icons[this.data.statut] || 'help';
  }

  getServiceDuration(): string {
    if (!this.data.dateMiseEnService) return 'N/A';
    const now = new Date();
    const serviceDate = new Date(this.data.dateMiseEnService);
    const diff = now.getTime() - serviceDate.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    
    if (years > 0) {
      return `${years} an${years > 1 ? 's' : ''} ${months} mois`;
    } else if (months > 0) {
      return `${months} mois`;
    } else {
      return `${days} jours`;
    }
  }

  getPowerLevel(): string {
    const power = this.data.puissance || 0;
    if (power < 20) return 'Faible';
    if (power < 50) return 'Moyenne';
    if (power < 75) return 'Élevée';
    return 'Très élevée';
  }

  getPowerPercentage(): number {
    const power = this.data.puissance || 0;
    return Math.min((power / 100) * 100, 100);
  }


}
