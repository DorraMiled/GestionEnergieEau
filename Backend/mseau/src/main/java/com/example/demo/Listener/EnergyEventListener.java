package com.example.demo.Listener;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.example.demo.Entities.Alerte;
import com.example.demo.Event.OverConsumptionEvent;
import com.example.demo.Services.AlerteService;

@Component
public class EnergyEventListener {
	//pour ecouter les eve de surconsommation publies par MSEnergie
	
			private static final Logger logger = LoggerFactory.getLogger(EnergyEventListener.class);
			@Autowired
			private AlerteService alerteService;
			@RabbitListener(queues = "queue.energy.overconsumption")
			public void handleOverConsumption(OverConsumptionEvent event) {
				logger.warn("⚠️ ALERTE SURCONSOMMATION - Pompe: {}, Énergie: {} kWh, Date: {}", 
							event.getPompeId(), event.getEnergieUtilisee(), event.getDateMesure());

				Alerte  alerte = new Alerte(
					event.getPompeId(),
					event.getEnergieUtilisee(),
					event.getDateMesure(),
					"Surconsommation détectée pour la pompe " + event.getPompeId()
				);
				alerteService.enregistrerAlerte(alerte);
			}
}
