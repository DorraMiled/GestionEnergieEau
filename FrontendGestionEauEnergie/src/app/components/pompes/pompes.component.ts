import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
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
