import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AlerteService, Alerte } from '../services/alerte.service';

@Component({
  selector: 'app-alertes',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatCardModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './alertes.component.html',
  styleUrls: ['./alertes.component.css']
})
export class AlertesComponent implements OnInit {
  alertes: Alerte[] = [];
  loading = true;
  error = '';

  constructor(private alerteService: AlerteService) {}

  ngOnInit(): void {
    this.alerteService.getAlertes().subscribe({
      next: (data) => {
        this.alertes = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des alertes';
        this.loading = false;
      }
    });
  }
}
