import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SuiviEnergiqueService, StatistiquesEnergie, TendanceEnergie, ComparaisonPompes, DashboardStats } from '../../services/suivi-energetique.service';
import { PompeService } from '../../services/pompe.service';

@Component({
  selector: 'app-suivi-energetique',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './suivi-energetique.component.html',
  styleUrls: ['./suivi-energetique.component.scss']
})
export class SuiviEnergetiqueComponent implements OnInit {
  
  // Dashboard stats
  dashboardStats?: DashboardStats;
  
  // Filtres
  periodeSelectionnee: 'jour' | 'semaine' | 'mois' = 'semaine';
  pompeSelectionnee?: number;
  pompes: any[] = [];
  
  // Données
  statistiques?: StatistiquesEnergie;
  tendances: TendanceEnergie[] = [];
  comparaisons: ComparaisonPompes[] = [];
  historique: any[] = [];
  
  // États
  loading = false;
  error: string | null = null;
  
  constructor(
    private suiviService: SuiviEnergiqueService,
    private pompeService: PompeService
  ) {}
  
  ngOnInit(): void {
    this.chargerDashboard();
    this.chargerPompes();
    this.chargerDonnees();
  }
  
  chargerDashboard(): void {
    this.loading = true;
    this.suiviService.getDashboardStats().subscribe({
      next: (stats) => {
        this.dashboardStats = stats;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement dashboard:', err);
        this.error = 'Impossible de charger les statistiques du dashboard';
        this.loading = false;
      }
    });
  }
  
  chargerPompes(): void {
    this.pompeService.getAll().subscribe({
      next: (pompes) => {
        this.pompes = pompes;
      },
      error: (err) => {
        console.error('Erreur chargement pompes:', err);
      }
    });
  }
  
  chargerDonnees(): void {
    this.loading = true;
    this.error = null;
    
    // Charger statistiques selon la période
    this.chargerStatistiques();
    
    // Charger tendances
    this.chargerTendances();
    
    // Charger comparaisons (uniquement si pas de pompe sélectionnée)
    if (!this.pompeSelectionnee) {
      this.chargerComparaisons();
    }
    
    // Charger historique
    this.chargerHistorique();
  }
  
  chargerStatistiques(): void {
    let observable;
    
    switch (this.periodeSelectionnee) {
      case 'jour':
        observable = this.suiviService.getStatsAujourdhui(this.pompeSelectionnee);
        break;
      case 'semaine':
        observable = this.suiviService.getStatsSemaine(this.pompeSelectionnee);
        break;
      case 'mois':
        observable = this.suiviService.getStatsMois(this.pompeSelectionnee);
        break;
    }
    
    observable.subscribe({
      next: (stats) => {
        this.statistiques = stats;
      },
      error: (err) => {
        console.error('Erreur chargement statistiques:', err);
        this.error = 'Impossible de charger les statistiques';
      }
    });
  }
  
  chargerTendances(): void {
    let observable;
    
    switch (this.periodeSelectionnee) {
      case 'jour':
        observable = this.suiviService.getTendancesJournalieres(30, this.pompeSelectionnee);
        break;
      case 'semaine':
        observable = this.suiviService.getTendancesHebdomadaires(12, this.pompeSelectionnee);
        break;
      case 'mois':
        observable = this.suiviService.getTendancesMensuelles(12, this.pompeSelectionnee);
        break;
    }
    
    observable.subscribe({
      next: (tendances) => {
        this.tendances = tendances;
      },
      error: (err) => {
        console.error('Erreur chargement tendances:', err);
      }
    });
  }
  
  chargerComparaisons(): void {
    const fin = new Date();
    const debut = new Date();
    
    switch (this.periodeSelectionnee) {
      case 'jour':
        debut.setDate(debut.getDate() - 1);
        break;
      case 'semaine':
        debut.setDate(debut.getDate() - 7);
        break;
      case 'mois':
        debut.setMonth(debut.getMonth() - 1);
        break;
    }
    
    this.suiviService.comparerPompes(debut, fin).subscribe({
      next: (comparaisons) => {
        this.comparaisons = comparaisons;
      },
      error: (err) => {
        console.error('Erreur chargement comparaisons:', err);
      }
    });
  }
  
  chargerHistorique(): void {
    const observable = this.pompeSelectionnee
      ? this.suiviService.getHistoriqueByPompe(this.pompeSelectionnee)
      : this.suiviService.getHistoriqueComplet();
    
    observable.subscribe({
      next: (historique) => {
        console.log('📊 Données historique reçues:', historique);
        if (historique && historique.length > 0) {
          console.log('📋 Premier élément:', historique[0]);
          console.log('🔑 Clés disponibles:', Object.keys(historique[0]));
        }
        this.historique = historique?.slice(0, 50) || []; // Limiter à 50 dernières entrées
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Erreur chargement historique:', err);
        this.loading = false;
      }
    });
  }
  
  onPeriodeChange(): void {
    this.chargerDonnees();
  }
  
  onPompeChange(): void {
    this.chargerDonnees();
  }
  
  rafraichir(): void {
    this.chargerDashboard();
    this.chargerDonnees();
  }
  
  exporterDonnees(): void {
    // TODO: Implémenter l'export CSV/Excel
    console.log('Export des données...');
  }
  
  formaterDate(date: string | Date | null | undefined): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Date invalide';
    return d.toLocaleString('fr-FR');
  }
  
  formaterNombre(nombre: number | null | undefined, decimales: number = 2): string {
    if (nombre === null || nombre === undefined || isNaN(nombre)) {
      return decimales === 0 ? '0' : '0.00';
    }
    return nombre.toFixed(decimales);
  }

  formaterDureeMinutes(dureeSecondes: number | null | undefined): string {
    if (dureeSecondes === null || dureeSecondes === undefined || isNaN(dureeSecondes)) {
      return '0';
    }
    // Afficher directement la valeur (elle semble déjà être en minutes)
    return Math.round(dureeSecondes).toString();
  }
  
  getMaxEnergie(): number {
    if (this.tendances.length === 0) return 1;
    return Math.max(...this.tendances.map(t => t.energieConsommee));
  }
}
