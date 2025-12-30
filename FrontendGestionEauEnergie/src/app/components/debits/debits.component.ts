import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ErrorDialogComponent } from './error-dialog.component';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DebitMesure } from '../../models/debit-mesure.model';
import { Pompe } from '../../models/pompe.model';
import { DebitMesureService } from '../../services/debit-mesure.service';
import { PompeService } from '../../services/pompe.service';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

@Component({
  selector: 'app-debits',
  templateUrl: './debits.component.html',
  styleUrls: ['./debits.component.css'],
    standalone: true,

  imports: [CommonModule, MaterialModule, ReactiveFormsModule, ErrorDialogComponent],
})
export class DebitsComponent implements OnInit {
  debits: DebitMesure[] = [];
  pompes: Pompe[] = [];
  showForm = false;
  editMode = false;
  editingId: number | null = null;
  debitForm: FormGroup;
  dataSource = new MatTableDataSource<DebitMesure>([]);
  displayedColumns: string[] = ['id', 'debit', 'unite', 'dateMesure', 'pompeId', 'actions'];
  loading = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private debitService: DebitMesureService,
    private pompeService: PompeService,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.debitForm = this.fb.group({
      debit: [null, [Validators.required, Validators.min(0)]],
      unite: ['m³/h', Validators.required],
      pompeId: [null, Validators.required],
      dateMesure: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadDebits();
    this.loadPompes();
  }

  loadDebits() {
    this.loading = true;
    this.debitService.getAll().subscribe(data => {
      this.debits = data;
      this.dataSource.data = data;
      this.loading = false;
      setTimeout(() => {
        if (this.paginator) this.dataSource.paginator = this.paginator;
        if (this.sort) this.dataSource.sort = this.sort;
      });
    }, () => this.loading = false);
  }

  loadPompes() {
    this.pompeService.getAll().subscribe(data => this.pompes = data);
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.debitForm.reset({ unite: 'm³/h' });
      this.editMode = false;
      this.editingId = null;
    }
  }

  onSubmit() {
    if (this.debitForm.valid) {
      const formValue = this.debitForm.value;
      const debit: DebitMesure = {
        id: this.editMode && this.editingId !== null ? this.editingId : 0,
        debit: formValue.debit,
        unite: formValue.unite,
        dateMesure: formValue.dateMesure,
        pompeId: formValue.pompeId
      };
      if (this.editMode && this.editingId !== null) {
        this.debitService.update(debit).subscribe(() => {
          this.loadDebits();
          this.toggleForm();
          this.editMode = false;
          this.editingId = null;
        }, err => {
          this.openErrorDialog(err?.error?.message || 'Erreur lors de la modification de la mesure.');
        });
      } else {
        this.debitService.create(debit).subscribe(() => {
          this.loadDebits();
          this.toggleForm();
        }, err => {
          let msg = err?.error?.message || 'Erreur lors de la création de la mesure.';
          if (msg.toLowerCase().includes('inactive') || msg.toLowerCase().includes('maintenance')) {
            msg = "Impossible d'enregistrer la mesure : la pompe est inactive ou en maintenance.";
          }
          this.openErrorDialog(msg);
        });
      }
    }
  }

  openErrorDialog(message: string) {
    this.dialog.open(ErrorDialogComponent, {
      data: { message },
      width: '350px',
      panelClass: 'error-dialog-panel'
    });
  }

  onEdit(debit: DebitMesure) {
    this.showForm = true;
    this.editMode = true;
    this.editingId = debit.id;
    this.debitForm.patchValue({
      debit: debit.debit,
      unite: debit.unite,
      dateMesure: debit.dateMesure,
      pompeId: debit.pompeId
    });
  }

  onDelete(id: number) {
    if (confirm('Voulez-vous vraiment supprimer cette mesure de débit ?')) {
      this.debitService.delete(id).subscribe(() => {
        this.loadDebits();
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
}
