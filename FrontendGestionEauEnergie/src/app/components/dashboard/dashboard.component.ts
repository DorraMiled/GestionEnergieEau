import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { ReservoirService } from '../../services/reservoir.service';
import { PompeService } from '../../services/pompe.service';
import { ConsommationService } from '../../services/consommation.service';
import { DebitMesureService } from '../../services/debit-mesure.service';
import { SuiviEnergetiqueComponent } from '../suivi-energetique/suivi-energetique.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule,SuiviEnergetiqueComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats = {
    totalReservoirs: 0,
    totalPompes: 0,
    totalDebits: 0,
    totalConsommations: 0
  };

  loading = true;

  constructor(
    private reservoirService: ReservoirService,
    private pompeService: PompeService,
    private consommationService: ConsommationService,
    private debitService: DebitMesureService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.loading = true;
    
    this.reservoirService.getAll().subscribe({
      next: (data) => this.stats.totalReservoirs = data.length,
      error: (err) => console.error('Erreur chargement réservoirs:', err)
    });

    this.pompeService.getAll().subscribe({
      next: (data) => this.stats.totalPompes = data.length,
      error: (err) => console.error('Erreur chargement pompes:', err)
    });

    this.debitService.getAll().subscribe({
      next: (data) => this.stats.totalDebits = data.length,
      error: (err) => console.error('Erreur chargement débits:', err)
    });

    this.consommationService.getAll().subscribe({
      next: (data) => {
        this.stats.totalConsommations = data.length;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement consommations:', err);
        this.loading = false;
      }
    });
  }
}
