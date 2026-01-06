import { Component, OnInit, ViewChild, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Reservoir } from '../../models/reservoir.model';
import { ReservoirService } from '../../services/reservoir.service';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';

@Component({
  selector: 'app-reservoirs',
  templateUrl: './reservoirs.component.html',
  styleUrls: ['./reservoirs.component.css'],
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
})
export class ReservoirsComponent implements OnInit {
  reservoirs: Reservoir[] = [];
  dataSource = new MatTableDataSource<Reservoir>([]);
  displayedColumns: string[] = ['id', 'reference', 'capaciteTotale', 'localisation', 'volumeActuel', 'tauxRemplissage', 'actions'];
  loading = false;
  showForm = false;
  editMode = false;
  reservoirForm: FormGroup;
  selectedReservoir: Reservoir | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private reservoirService: ReservoirService, 
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.reservoirForm = this.fb.group({
      reference: ['', Validators.required],
      capaciteTotale: [null, [Validators.required, Validators.min(0)]],
      localisation: ['', Validators.required],
      volumeActuel: [null, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.loadReservoirs();
  }

  loadReservoirs() {
    this.loading = true;
    this.reservoirService.getAll().subscribe(data => {
      this.reservoirs = data;
      this.dataSource.data = data;
      this.loading = false;
      setTimeout(() => {
        if (this.paginator) this.dataSource.paginator = this.paginator;
        if (this.sort) this.dataSource.sort = this.sort;
      });
    }, () => this.loading = false);
  }

  toggleForm(edit: boolean = false, reservoir?: Reservoir) {
    this.showForm = !this.showForm;
    this.editMode = edit;
    if (edit && reservoir) {
      this.selectedReservoir = reservoir;
      this.reservoirForm.patchValue({
        reference: reservoir.reference,
        capaciteTotale: reservoir.capaciteTotale,
        localisation: reservoir.localisation,
        volumeActuel: reservoir.volumeActuel
      });
    } else {
      this.selectedReservoir = null;
      this.reservoirForm.reset();
    }
  }

  onSubmit() {
    if (this.reservoirForm.valid) {
      const formValue = this.reservoirForm.value;
      const reservoir: Reservoir = {
        id: this.editMode && this.selectedReservoir ? this.selectedReservoir.id : 0,
        reference: formValue.reference,
        capaciteTotale: formValue.capaciteTotale,
        localisation: formValue.localisation,
        volumeActuel: formValue.volumeActuel
      };
      if (this.editMode && this.selectedReservoir) {
        this.reservoirService.update(reservoir).subscribe(() => {
          this.loadReservoirs();
          this.toggleForm();
        });
      } else {
        this.reservoirService.create(reservoir).subscribe(() => {
          this.loadReservoirs();
          this.toggleForm();
        });
      }
    }
  }

  onEdit(reservoir: Reservoir) {
    this.toggleForm(true, reservoir);
  }

  onView(reservoir: Reservoir) {
    this.dialog.open(ReservoirDetailsDialog, {
      width: '600px',
      data: reservoir
    });
  }

  onDelete(reservoir: Reservoir) {
    if (confirm('Voulez-vous vraiment supprimer ce réservoir ?')) {
      this.reservoirService.delete(reservoir.id).subscribe(() => {
        this.loadReservoirs();
      });
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getTauxRemplissage(reservoir: Reservoir): number {
    if (!reservoir.capaciteTotale || !reservoir.volumeActuel) return 0;
    return (reservoir.volumeActuel / reservoir.capaciteTotale) * 100;
  }

  getTauxColor(taux: number): string {
    if (taux < 30) return 'warn';
    if (taux < 70) return 'accent';
    return 'primary';
  }
}

// Dialog Component pour afficher les détails du réservoir
@Component({
  selector: 'reservoir-details-dialog',
  template: `
    <div class="modern-dialog">
      <div class="header-wave">
        <div class="wave-content">
          <div class="reservoir-icon">
            <mat-icon>water_drop</mat-icon>
          </div>
          <div class="header-info">
            <h2>{{ data.reference }}</h2>
            <p>{{ data.localisation }}</p>
          </div>
        </div>
        <button mat-icon-button mat-dialog-close class="close-btn">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="content-wrapper">
          <!-- Gauge circulaire -->
          <div class="gauge-section">
            <div class="circular-progress" [attr.data-percent]="getTauxRemplissage()">
              <svg viewBox="0 0 200 200">
                <defs>
                  <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" [attr.stop-color]="getGradientStart()" />
                    <stop offset="100%" [attr.stop-color]="getGradientEnd()" />
                  </linearGradient>
                </defs>
                <circle class="progress-bg" cx="100" cy="100" r="80" />
                <circle 
                  class="progress-fill" 
                  cx="100" 
                  cy="100" 
                  r="80"
                  [style.stroke-dashoffset]="502 - (502 * getTauxRemplissage() / 100)"
                />
              </svg>
              <div class="gauge-center">
                <span class="gauge-value">{{ getTauxRemplissage() | number:'1.0-0' }}%</span>
                <span class="gauge-label">Remplissage</span>
              </div>
            </div>
          </div>

          <!-- Métriques en cartes -->
          <div class="metrics-grid">
            <div class="metric-card blue-gradient">
              <div class="metric-icon">
                <mat-icon>water</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-value">{{ data.capaciteTotale }}</span>
                <span class="metric-unit">m³</span>
              </div>
              <span class="metric-label">Capacité totale</span>
            </div>

            <div class="metric-card cyan-gradient">
              <div class="metric-icon">
                <mat-icon>opacity</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-value">{{ data.volumeActuel }}</span>
                <span class="metric-unit">m³</span>
              </div>
              <span class="metric-label">Volume actuel</span>
            </div>

            <div class="metric-card green-gradient">
              <div class="metric-icon">
                <mat-icon>trending_up</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-value">{{ getVolumeDisponible() | number:'1.0-0' }}</span>
                <span class="metric-unit">m³</span>
              </div>
              <span class="metric-label">Disponible</span>
            </div>

            <div class="metric-card purple-gradient">
              <div class="metric-icon">
                <mat-icon>speed</mat-icon>
              </div>
              <div class="metric-data">
                <span class="metric-value">{{ getPercentageDisponible() | number:'1.0-0' }}</span>
                <span class="metric-unit">%</span>
              </div>
              <span class="metric-label">Capacité libre</span>
            </div>
          </div>

          <!-- Status Badge -->
          <div class="status-section">
            <div class="status-badge" [ngClass]="getStatusClass()">
              <mat-icon>{{ getStatusIcon() }}</mat-icon>
              <span>{{ getStatusText() }}</span>
            </div>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions>
        <button mat-raised-button mat-dialog-close class="action-btn">
          <mat-icon>check_circle</mat-icon>
          Compris
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .modern-dialog {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      margin: -24px;
      border-radius: 16px;
      overflow: hidden;
    }

    .header-wave {
      position: relative;
      padding: 32px 24px 80px;
      background: linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #1e88e5 100%);
      clip-path: polygon(0 0, 100% 0, 100% 85%, 0 100%);
    }

    .wave-content {
      display: flex;
      align-items: center;
      gap: 20px;
      color: white;
    }

    .reservoir-icon {
      width: 70px;
      height: 70px;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }

    .reservoir-icon mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: white;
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
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .close-btn {
      position: absolute;
      top: 16px;
      right: 16px;
      color: white;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    mat-dialog-content {
      background: #f8f9fa;
      padding: 0;
      margin: 0;
      max-height: none !important;
    }

    .content-wrapper {
      padding: 24px;
    }

    .gauge-section {
      display: flex;
      justify-content: center;
      margin-bottom: 32px;
    }

    .circular-progress {
      position: relative;
      width: 200px;
      height: 200px;
    }

    .circular-progress svg {
      transform: rotate(-90deg);
    }

    .progress-bg {
      fill: none;
      stroke: #e0e0e0;
      stroke-width: 12;
    }

    .progress-fill {
      fill: none;
      stroke: url(#progressGradient);
      stroke-width: 12;
      stroke-linecap: round;
      stroke-dasharray: 502;
      transition: stroke-dashoffset 1s ease-in-out;
    }

    .gauge-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
    }

    .gauge-value {
      display: block;
      font-size: 36px;
      font-weight: 700;
      color: #1e88e5;
      line-height: 1;
    }

    .gauge-label {
      display: block;
      font-size: 12px;
      color: #666;
      margin-top: 8px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .metric-card {
      position: relative;
      padding: 20px;
      border-radius: 16px;
      color: white;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .metric-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
    }

    .blue-gradient {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .cyan-gradient {
      background: linear-gradient(135deg, #06beb6 0%, #48b1bf 100%);
    }

    .green-gradient {
      background: linear-gradient(135deg, #56ab2f 0%, #a8e063 100%);
    }

    .purple-gradient {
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
      align-items: baseline;
      gap: 4px;
      margin-bottom: 8px;
    }

    .metric-value {
      font-size: 32px;
      font-weight: 700;
      line-height: 1;
    }

    .metric-unit {
      font-size: 16px;
      opacity: 0.9;
    }

    .metric-label {
      display: block;
      font-size: 12px;
      opacity: 0.9;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-section {
      display: flex;
      justify-content: center;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      border-radius: 24px;
      font-weight: 600;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-badge.critical {
      background: #ffebee;
      color: #c62828;
    }

    .status-badge.warning {
      background: #fff3e0;
      color: #e65100;
    }

    .status-badge.normal {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.optimal {
      background: #e3f2fd;
      color: #1565c0;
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
      background: linear-gradient(135deg, #1e88e5 0%, #1565c0 100%);
      color: white;
      border-radius: 24px;
    }

    .action-btn mat-icon {
      margin-right: 8px;
    }
  `],
  standalone: true,
  imports: [CommonModule, MaterialModule]
})
export class ReservoirDetailsDialog {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Reservoir
  ) {}

  getTauxRemplissage(): number {
    if (!this.data.capaciteTotale || !this.data.volumeActuel) return 0;
    return (this.data.volumeActuel / this.data.capaciteTotale) * 100;
  }

  getVolumeDisponible(): number {
    if (!this.data.capaciteTotale || !this.data.volumeActuel) return 0;
    return this.data.capaciteTotale - this.data.volumeActuel;
  }

  getPercentageDisponible(): number {
    return 100 - this.getTauxRemplissage();
  }

  getTauxColor(taux: number): string {
    if (taux < 30) return 'warn';
    if (taux < 70) return 'accent';
    return 'primary';
  }

  getTauxColorClass(taux: number): string {
    if (taux < 30) return 'low';
    if (taux < 70) return 'medium';
    return 'high';
  }

  getGradientStart(): string {
    const taux = this.getTauxRemplissage();
    if (taux < 30) return '#f44336';
    if (taux < 70) return '#ff9800';
    return '#4caf50';
  }

  getGradientEnd(): string {
    const taux = this.getTauxRemplissage();
    if (taux < 30) return '#e91e63';
    if (taux < 70) return '#ffc107';
    return '#8bc34a';
  }

  getStatusClass(): string {
    const taux = this.getTauxRemplissage();
    if (taux < 20) return 'critical';
    if (taux < 40) return 'warning';
    if (taux < 80) return 'normal';
    return 'optimal';
  }

  getStatusIcon(): string {
    const taux = this.getTauxRemplissage();
    if (taux < 20) return 'error';
    if (taux < 40) return 'warning';
    if (taux < 80) return 'check_circle';
    return 'verified';
  }

  getStatusText(): string {
    const taux = this.getTauxRemplissage();
    if (taux < 20) return 'Niveau critique';
    if (taux < 40) return 'Niveau bas';
    if (taux < 80) return 'Niveau normal';
    return 'Niveau optimal';
  }
}
