import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ReservoirsComponent } from './components/reservoirs/reservoirs.component';
import { DebitsComponent } from './components/debits/debits.component';
import { PompesComponent } from './components/pompes/pompes.component';
import { ConsommationsComponent } from './components/consommations/consommations.component';
import { AlertesComponent } from './alertes/alertes.component';
import { SuiviEnergetiqueComponent } from './components/suivi-energetique/suivi-energetique.component';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'reservoirs', component: ReservoirsComponent },
  { path: 'debits', component: DebitsComponent },
  { path: 'pompes', component: PompesComponent },
  { path: 'consommations', component: ConsommationsComponent },
  { path: 'alertes', component: AlertesComponent },
  { path: 'suivi-energetique', component: SuiviEnergetiqueComponent },
  { path: '**', redirectTo: '/dashboard' }
];
