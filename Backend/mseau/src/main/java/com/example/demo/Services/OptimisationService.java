package com.example.demo.Services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Entities.DebitMesure;
import com.example.demo.Entities.Reservoir;
import com.example.demo.Feign.EnergieFeignClient;

@Service

public class OptimisationService {
	//Service d'optimisation conjointe énergie-eau  * Coordonne l'utilisation des pompes en fonction de la disponibilité énergétique et des besoins en eau

    private static final Logger logger = LoggerFactory.getLogger(OptimisationService.class);

    @Autowired
    private ReservoirService reservoirService;
    @Autowired
    private DebitMesureService debitService;
    
    @Autowired
    private EnergieFeignClient energieClient;
    
    //analyser etat global du sys => reservoir et energie
    public Map<String, Object> analyseEtatSysteme() {
        Map<String, Object> analyse = new HashMap<>();
        
        List<Reservoir> reservoirs = reservoirService.findAll();
        
        // Calcul des métriques sur les réservoirs
        double tauxMoyenRemplissage = 0;
        int reservoirsCritiques = 0;
        
        for (Reservoir r : reservoirs) {
            double taux = reservoirService.getTauxRemplissage(r.getId());
            tauxMoyenRemplissage += taux;
            if (taux < 20) {
                reservoirsCritiques++;
            }
        }
        
        if (!reservoirs.isEmpty()) {
            tauxMoyenRemplissage /= reservoirs.size();
        }
        
        analyse.put("nombreReservoirs", reservoirs.size());
        analyse.put("tauxMoyenRemplissage", tauxMoyenRemplissage);
        analyse.put("reservoirsCritiques", reservoirsCritiques);
        
        return analyse;
    }

    /**
     * Recommande le démarrage d'une pompe en tenant compte de l'énergie et de l'eau
     */
    public Map<String, Object> recommanderDemarragePompe(int pompeId, int reservoirId) {
        Map<String, Object> recommandation = new HashMap<>();
        
        try {
            // Vérifier la disponibilité énergétique
            Boolean energieDisponible = energieClient.isPompeDisponible(pompeId);
            
            // Vérifier l'état du réservoir
            Reservoir reservoir = reservoirService.getById(reservoirId);
            double tauxRemplissage = reservoirService.getTauxRemplissage(reservoirId);
            
            boolean recommande = false;
            String raison = "";
            
            if (!energieDisponible) {
                raison = "Énergie insuffisante ou pompe non disponible";
            } else if (tauxRemplissage > 95) {
                raison = "Réservoir presque plein (" + String.format("%.1f", tauxRemplissage) + "%)";
            } else if (tauxRemplissage < 30) {
                recommande = true;
                raison = "Remplissage prioritaire recommandé (niveau critique: " + 
                         String.format("%.1f", tauxRemplissage) + "%)";
            } else if (energieDisponible) {
                recommande = true;
                raison = "Conditions optimales pour le pompage";
            }
            
            recommandation.put("recommande", recommande);
            recommandation.put("raison", raison);
            recommandation.put("pompeId", pompeId);
            recommandation.put("reservoirId", reservoirId);
            recommandation.put("tauxRemplissage", tauxRemplissage);
            recommandation.put("energieDisponible", energieDisponible);
            
            logger.info("Recommandation pompe {} -> réservoir {}: {} ({})", 
                       pompeId, reservoirId, recommande, raison);
            
        } catch (Exception e) {
            logger.error("Erreur lors de l'analyse: {}", e.getMessage());
            recommandation.put("recommande", false);
            recommandation.put("raison", "Erreur technique: " + e.getMessage());
        }
        
        return recommandation;
    }

    /**
     * Optimise l'utilisation des pompes pour tous les réservoirs
     */
    public Map<String, Object> optimiserUtilisationGlobale() {
        Map<String, Object> optimisation = new HashMap<>();
        
        List<Reservoir> reservoirs = reservoirService.findAll();
        
        // Trier les réservoirs par priorité (niveau le plus bas en premier)
        reservoirs.sort((r1, r2) -> {
            double taux1 = reservoirService.getTauxRemplissage(r1.getId());
            double taux2 = reservoirService.getTauxRemplissage(r2.getId());
            return Double.compare(taux1, taux2);
        });
        
        optimisation.put("reservoirsParPriorite", reservoirs);
        optimisation.put("timestamp", java.time.LocalDateTime.now());
        
        return optimisation;
    }

    /**
     * Calcule les statistiques de débit pour une pompe
     */
    public Map<String, Object> getStatistiquesPompe(int pompeId) {
        Map<String, Object> stats = new HashMap<>();
        
        List<DebitMesure> mesures = debitService.listByPompe(pompeId);
        
        if (mesures.isEmpty()) {
            stats.put("nombreMesures", 0);
            stats.put("debitMoyen", 0.0);
            return stats;
        }
        
        double debitMoyen = mesures.stream()
                .mapToDouble(DebitMesure::getDebit)
                .average()
                .orElse(0.0);
        
        double debitMax = mesures.stream()
                .mapToDouble(DebitMesure::getDebit)
                .max()
                .orElse(0.0);
        
        double debitMin = mesures.stream()
                .mapToDouble(DebitMesure::getDebit)
                .min()
                .orElse(0.0);
        
        stats.put("nombreMesures", mesures.size());
        stats.put("debitMoyen", debitMoyen);
        stats.put("debitMax", debitMax);
        stats.put("debitMin", debitMin);
        stats.put("pompeId", pompeId);
        
        return stats;
    }
}
