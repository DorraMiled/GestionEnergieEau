import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConsommationService } from '../../services/consommation.service';
import { PompeService } from '../../services/pompe.service';
import { ConsommationElectrique } from '../../models/consommation-electrique.model';
import { Pompe } from '../../models/pompe.model';

@Component({
  selector: 'app-consommations',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './consommations.component.html',
  styleUrls: ['./consommations.component.scss']
})
export class ConsommationsComponent implements OnInit {
  displayedColumns: string[] = ['id', 'energieUtilisee', 'duree', 'dateMesure', 'pompeRef', 'actions'];
  dataSource!: MatTableDataSource<ConsommationElectrique>;
  consommationForm: FormGroup;
  showForm = false;
  editMode = false;
  editingId: number | null = null;
  loading = true;
  pompes: Pompe[] = [];
  totalEnergie = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private consommationService: ConsommationService,
    private pompeService: PompeService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.consommationForm = this.fb.group({
      energieUtilisee: ['', [Validators.required, Validators.min(0)]],
      duree: ['', [Validators.required, Validators.min(0)]],
      dateMesure: [new Date(), Validators.required],
      pompe: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadConsommations();
    this.loadPompes();
  }

  loadConsommations() {
    this.loading = true;
    this.consommationService.getAll().subscribe({
      next: (data) => {
        // Mapping des champs backend -> frontend
        const mapped = data.map((c: any) => ({
          ...c,
          energieUtilisee: c.EnergieUtilisee ?? c.energieUtilisee,
          dateMesure: c.DateMesure ?? c.dateMesure,
          duree: c.duree ?? c.Duree
        }));
        this.dataSource = new MatTableDataSource(mapped);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.calculateTotalEnergie(mapped);
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.showNotification('Erreur lors du chargement des consommations');
        this.loading = false;
      }
    });
  }

  loadPompes() {
    this.pompeService.getAll().subscribe({
      next: (data) => this.pompes = data,
      error: (err) => console.error('Erreur chargement pompes:', err)
    });
  }

  calculateTotalEnergie(consommations: ConsommationElectrique[]) {
    this.totalEnergie = consommations.reduce((sum, c) => sum + c.energieUtilisee, 0);
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.consommationForm.reset({ dateMesure: new Date() });
      this.editMode = false;
      this.editingId = null;
    }
  }

  onSubmit() {
    if (this.consommationForm.valid) {
      const formValue = this.consommationForm.value;
      // Utiliser les noms de champs attendus par le backend
      const consommation = {
        id: this.editMode && this.editingId !== null ? this.editingId : 0,
        EnergieUtilisee: Number(formValue.energieUtilisee),
        duree: Number(formValue.duree),
        DateMesure: formValue.dateMesure,
        pompe: { id: formValue.pompe.id }
      };
      if (this.editMode && this.editingId !== null) {
        this.consommationService.update(consommation as any).subscribe({
          next: () => {
            this.showNotification('Consommation modifiée avec succès');
            this.toggleForm();
            this.loadConsommations();
            this.editMode = false;
            this.editingId = null;
          },
          error: (err) => {
            console.error('Erreur:', err);
            this.showNotification('Erreur lors de la modification');
          }
        });
      } else {
        this.consommationService.create(consommation as any).subscribe({
          next: () => {
            this.showNotification('Consommation enregistrée avec succès');
            this.toggleForm();
            this.loadConsommations();
          },
          error: (err) => {
            console.error('Erreur:', err);
            this.showNotification('Erreur lors de l\'enregistrement');
          }
        });
      }
    }
  }

  onEdit(consommation: ConsommationElectrique) {
    this.showForm = true;
    this.editMode = true;
    this.editingId = consommation.id ?? null;
    // Retrouver la pompe complète à partir de la liste (pour le select)
    const pompeObj = this.pompes.find(p => p.id === (consommation.pompe?.id ?? (consommation.pompe as any)?.id));
    this.consommationForm.patchValue({
      energieUtilisee: consommation.energieUtilisee ?? (consommation as any).EnergieUtilisee,
      duree: consommation.duree,
      dateMesure: consommation.dateMesure ?? (consommation as any).DateMesure,
      pompe: pompeObj ?? consommation.pompe
    });
  }

  onDelete(id: number) {
    if (confirm('Voulez-vous vraiment supprimer cette consommation ?')) {
      this.consommationService.delete(id).subscribe(() => {
        this.loadConsommations();
        this.showNotification('Consommation supprimée');
      });
    }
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
