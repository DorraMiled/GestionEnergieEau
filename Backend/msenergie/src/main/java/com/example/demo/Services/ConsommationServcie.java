package com.example.demo.Services;

import java.util.List;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Entities.ComsommationElectrique;
import com.example.demo.Entities.Pompe;
import com.example.demo.Event.OverConsumptionEvent;
import com.example.demo.Repositories.ComsommationRepository;
import com.example.demo.Repositories.PompeRepository;

import jakarta.annotation.PostConstruct;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.DoubleSummaryStatistics;
import java.util.Map;
import java.util.stream.Collectors;

import com.example.demo.DTO.ComparaisonPompesDTO;
import com.example.demo.DTO.StatistiquesEnergieDTO;
import com.example.demo.DTO.TendanceEnergieDTO;

@Service
public class ConsommationServcie {
	@Autowired
    private ComsommationRepository consRepo;

    @Autowired
    private PompeRepository pompeRepo;

    @Autowired
    private RabbitTemplate rabbitTemplate;
    

    @Autowired
    private Jackson2JsonMessageConverter messageConverter;

    private final Double THRESHOLD = 100.0;

    public ComsommationElectrique save(ComsommationElectrique m) {

        // Vérifier existence pompe
        Pompe p = pompeRepo.findById(m.getPompe().getId())
                .orElseThrow(() -> new RuntimeException("Pompe non trouvée"));

        m.setPompe(p);

        // Sauvegarde
        ComsommationElectrique saved = consRepo.save(m);

        // Declenchement evenement si seuil depasse
        if (m.getEnergieUtilisee() > THRESHOLD) {
            OverConsumptionEvent evt = new OverConsumptionEvent(
                    saved.getId(),
                    p.getId(),
                    m.getEnergieUtilisee(),
                    m.getDateMesure()
            );

            rabbitTemplate.convertAndSend(
                    "exchange.energy",
                    "routing.overconsumption",
                    evt
            );
        }

        return saved;
    }
    
    public List<ComsommationElectrique> listByPompe(int pompeId){
    	return consRepo.findByPompeId(pompeId);
    }
    
    public List<ComsommationElectrique> findAll(){
    	return consRepo.findAll();
    	}
    
    public Double getTotalEnergyByPompe(int pompeId) {
    	return consRepo.findByPompeId(pompeId).stream().mapToDouble(ComsommationElectrique::getEnergieUtilisee)
                .sum();
    }
    public ComsommationElectrique update(int id, ComsommationElectrique c) {
        ComsommationElectrique existing = consRepo.findById(id).orElseThrow(() -> new RuntimeException("Consommation non trouvée"));
        existing.setEnergieUtilisee(c.getEnergieUtilisee());
        existing.setDateMesure(c.getDateMesure());
        existing.setDuree(c.getDuree());
        existing.setPompe(c.getPompe());
        return consRepo.save(existing);
    }

    public void delete(int id) {
        consRepo.deleteById(id);
    }
    @PostConstruct
    public void init() {
        rabbitTemplate.setMessageConverter(messageConverter);
    }
// ============ NOUVEAUX SERVICES POUR SUIVI ÉNERGÉTIQUE DÉTAILLÉ ============
    
    /**
     * Historique complet des consommations ordonné par date décroissante
     */
    public List<ComsommationElectrique> getHistoriqueComplet() {
        return consRepo.findAllOrderByDateDesc();
    }
    
    /**
     * Historique par pompe
     */
    public List<ComsommationElectrique> getHistoriqueByPompe(int pompeId) {
        return consRepo.findByPompeIdOrderByDateDesc(pompeId);
    }
    
    /**
     * Statistiques par période (jour/semaine/mois)
     */
    public StatistiquesEnergieDTO getStatistiquesPeriode(LocalDateTime debut, LocalDateTime fin, Integer pompeId) {
        List<ComsommationElectrique> consommations;
        
        if (pompeId != null) {
            consommations = consRepo.findByPompeIdAndPeriode(pompeId, debut, fin);
        } else {
            consommations = consRepo.findByPeriode(debut, fin);
        }
        
        if (consommations.isEmpty()) {
            return new StatistiquesEnergieDTO(0.0, 0.0, 0.0, 0.0, 0L, 0.0);
        }
        
        DoubleSummaryStatistics stats = consommations.stream()
                .mapToDouble(ComsommationElectrique::getEnergieUtilisee)
                .summaryStatistics();
        
        Double dureeTotale = consommations.stream()
                .mapToDouble(c -> c.getDuree() != null ? c.getDuree() / 3600.0 : 0.0) // Conversion en heures
                .sum();
        
        return new StatistiquesEnergieDTO(
                stats.getSum(),
                stats.getAverage(),
                stats.getMin(),
                stats.getMax(),
                stats.getCount(),
                dureeTotale
        );
    }
    
    /**
     * Tendances énergétiques (groupées par jour/semaine/mois)
     */
    public List<TendanceEnergieDTO> getTendances(LocalDateTime debut, LocalDateTime fin, String granularite, Integer pompeId) {
        List<ComsommationElectrique> consommations;
        
        if (pompeId != null) {
            consommations = consRepo.findByPompeIdAndPeriode(pompeId, debut, fin);
        } else {
            consommations = consRepo.findByPeriode(debut, fin);
        }
        
        DateTimeFormatter formatter;
        switch (granularite.toLowerCase()) {
            case "jour":
                formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                break;
            case "semaine":
                formatter = DateTimeFormatter.ofPattern("yyyy-'W'ww");
                break;
            case "mois":
                formatter = DateTimeFormatter.ofPattern("yyyy-MM");
                break;
            default:
                formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        }
        
        Map<String, List<ComsommationElectrique>> groupees = consommations.stream()
                .collect(Collectors.groupingBy(c -> c.getDateMesure().format(formatter)));
        
        List<TendanceEnergieDTO> tendances = new ArrayList<>();
        
        groupees.forEach((periode, liste) -> {
            Double energieTotale = liste.stream()
                    .mapToDouble(ComsommationElectrique::getEnergieUtilisee)
                    .sum();
            
            Double dureeTotale = liste.stream()
                    .mapToDouble(c -> c.getDuree() != null ? c.getDuree() / 3600.0 : 0.0)
                    .sum();
            
            tendances.add(new TendanceEnergieDTO(
                    periode,
                    energieTotale,
                    (long) liste.size(),
                    dureeTotale
            ));
        });
        
        // Trier par période
        tendances.sort(Comparator.comparing(TendanceEnergieDTO::getPeriode));
        
        return tendances;
    }
    
    /**
     * Comparaison entre pompes
     */
    public List<ComparaisonPompesDTO> comparerPompes(LocalDateTime debut, LocalDateTime fin) {
        List<Pompe> pompes = pompeRepo.findAll();
        List<ComparaisonPompesDTO> comparaisons = new ArrayList<>();
        
        for (Pompe pompe : pompes) {
            List<ComsommationElectrique> consommations = consRepo.findByPompeIdAndPeriode(pompe.getId(), debut, fin);
            
            if (consommations.isEmpty()) {
                comparaisons.add(new ComparaisonPompesDTO(
                        pompe.getId(),
                        pompe.getReference(),
                        0.0,
                        0.0,
                        0L,
                        0.0
                ));
                continue;
            }
            
            DoubleSummaryStatistics stats = consommations.stream()
                    .mapToDouble(ComsommationElectrique::getEnergieUtilisee)
                    .summaryStatistics();
            
            Double dureeTotale = consommations.stream()
                    .mapToDouble(c -> c.getDuree() != null ? c.getDuree() / 3600.0 : 0.0)
                    .sum();
            
            Double efficacite = dureeTotale > 0 ? stats.getSum() / dureeTotale : 0.0;
            
            comparaisons.add(new ComparaisonPompesDTO(
                    pompe.getId(),
                    pompe.getReference(),
                    stats.getSum(),
                    stats.getAverage(),
                    stats.getCount(),
                    efficacite
            ));
        }
        
        // Trier par énergie totale décroissante
        comparaisons.sort(Comparator.comparing(ComparaisonPompesDTO::getEnergieTotale).reversed());
        
        return comparaisons;
    }
    
    /**
     * Statistiques rapides pour dashboard
     */
    public Map<String, Object> getStatistiquesDashboard() {
        List<ComsommationElectrique> toutes = consRepo.findAll();
        
        LocalDateTime maintenant = LocalDateTime.now();
        LocalDateTime debutJour = maintenant.toLocalDate().atStartOfDay();
        LocalDateTime debutSemaine = maintenant.minusWeeks(1);
        LocalDateTime debutMois = maintenant.minusMonths(1);
        
        return Map.of(
                "aujourdhui", getStatistiquesPeriode(debutJour, maintenant, null),
                "derniereSemaine", getStatistiquesPeriode(debutSemaine, maintenant, null),
                "dernierMois", getStatistiquesPeriode(debutMois, maintenant, null),
                "total", getStatistiquesPeriode(LocalDateTime.of(2000, 1, 1, 0, 0), maintenant, null),
                "nombrePompes", pompeRepo.count(),
                "nombreMesures", toutes.size()
        );
    }
}
