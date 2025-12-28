package com.example.demo.Services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.Entities.Alerte;

@Service

public class AlerteService {
	 private final List <Alerte > alertes = new ArrayList<>() ;

	    public void enregistrerAlerte(Alerte alerte) {
	        alertes.add(alerte);
	    }

	    public List<Alerte> getAlertes() {
	        return new ArrayList<>(alertes);
	    }
}
