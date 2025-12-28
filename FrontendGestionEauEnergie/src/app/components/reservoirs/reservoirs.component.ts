import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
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

  constructor(private reservoirService: ReservoirService, private fb: FormBuilder) {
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
