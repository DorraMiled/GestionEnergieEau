package com.example.demo.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Entities.ComsommationElectrique;
import com.example.demo.Services.ConsommationServcie;
import com.example.demo.DTO.ComparaisonPompesDTO;
import com.example.demo.DTO.StatistiquesEnergieDTO;
import com.example.demo.DTO.TendanceEnergieDTO;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.format.annotation.DateTimeFormat;
import java.util.Map;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/consommations/consommation")
public class ConsommationController {
	@Autowired
	private ConsommationServcie consService;
	
	 @PostMapping("/create")
	    public ComsommationElectrique create(@RequestBody ComsommationElectrique c) {
	        return consService.save(c);
	    }

	 @GetMapping("/pompe/{id}")
	    public List<ComsommationElectrique> listByPompe(@PathVariable int id) {
	        return consService.listByPompe(id);
	    }
	 
	 @GetMapping("/all")
	 public List<ComsommationElectrique>getAll(){
		 return consService.findAll();
	 }
	 
	 @GetMapping("/energieTotale/{pompeId}")
	 public Double getTotalEnergie(@PathVariable int pompeId)
	 {
		 return consService.getTotalEnergyByPompe(pompeId);
	 }
	 @PutMapping("/update")
		public ComsommationElectrique update(@RequestBody ComsommationElectrique c) {
			return consService.update(c.getId(), c);
		}

		@DeleteMapping("/delete/{id}")
		public void delete(@PathVariable int id) {
			consService.delete(id);
		}
		// ============ NOUVEAUX ENDPOINTS POUR SUIVI ÉNERGÉTIQUE DÉTAILLÉ ============
		
				/**
				 * GET /consommations/consommation/historique
				 * Historique complet des consommations
				 */
				@GetMapping("/historique")
				public List<ComsommationElectrique> getHistoriqueComplet() {
					return consService.getHistoriqueComplet();
				}
				
				/**
				 * GET /consommations/consommation/historique/pompe/{pompeId}
				 * Historique par pompe spécifique
				 */
				@GetMapping("/historique/pompe/{pompeId}")
				public List<ComsommationElectrique> getHistoriqueByPompe(@PathVariable int pompeId) {
					return consService.getHistoriqueByPompe(pompeId);
				}
				
				/**
				 * GET /consommations/consommation/statistiques/periode
				 * Statistiques par période (jour/semaine/mois)
				 * Paramètres: debut, fin, pompeId (optionnel)
				 */
				@GetMapping("/statistiques/periode")
				public StatistiquesEnergieDTO getStatistiquesPeriode(
						@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime debut,
						@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin,
						@RequestParam(required = false) Integer pompeId) {
					return consService.getStatistiquesPeriode(debut, fin, pompeId);
				}
				
				/**
				 * GET /consommations/consommation/tendances
				 * Tendances énergétiques avec granularité (jour/semaine/mois)
				 * Paramètres: debut, fin, granularite, pompeId (optionnel)
				 */
				@GetMapping("/tendances")
				public List<TendanceEnergieDTO> getTendances(
						@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime debut,
						@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin,
						@RequestParam(defaultValue = "jour") String granularite,
						@RequestParam(required = false) Integer pompeId) {
					return consService.getTendances(debut, fin, granularite, pompeId);
				}
				
				/**
				 * GET /consommations/consommation/comparaison-pompes
				 * Comparaison entre toutes les pompes
				 * Paramètres: debut, fin
				 */
				@GetMapping("/comparaison-pompes")
				public List<ComparaisonPompesDTO> comparerPompes(
						@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime debut,
						@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin) {
					return consService.comparerPompes(debut, fin);
				}
				
				/**
				 * GET /consommations/consommation/dashboard
				 * Statistiques rapides pour le dashboard
				 */
				@GetMapping("/dashboard")
				public Map<String, Object> getStatistiquesDashboard() {
					return consService.getStatistiquesDashboard();
				}
}
