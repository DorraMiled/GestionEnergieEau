import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { RouterModule } from '@angular/router';

interface MenuItem {
  icon: string;
  label: string;
  route: string;
  color?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, MaterialModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  menuItems: MenuItem[] = [
    { icon: 'dashboard', label: 'Tableau de bord', route: '/dashboard', color: '#1976d2' },
    { icon: 'water', label: 'Réservoirs', route: '/reservoirs', color: '#0288d1' },
    { icon: 'speed', label: 'Débits', route: '/debits', color: '#00acc1' },
    { icon: 'settings_input_component', label: 'Pompes', route: '/pompes', color: '#43a047' },
    { icon: 'bolt', label: 'Consommations', route: '/consommations', color: '#ffa726' },
  ];
}
