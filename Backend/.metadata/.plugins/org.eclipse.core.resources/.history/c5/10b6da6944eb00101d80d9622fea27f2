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
}
