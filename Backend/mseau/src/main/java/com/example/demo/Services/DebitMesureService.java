package com.example.demo.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Entities.DebitMesure;
import com.example.demo.Feign.EnergieFeignClient;
import com.example.demo.Repositories.DebitMesureRepository;

@Service

public class DebitMesureService {
	@Autowired
	private DebitMesureRepository debitRepo;
	
	
	@Autowired
	private EnergieFeignClient energieClient;
	
	public DebitMesure save(DebitMesure d) {
        // Vérification synchrone via Feign
        Boolean ok = energieClient.isPompeDisponible(d.getPompeId());
        if (ok == null || !ok) {
            throw new RuntimeException("Pompe non disponible (énergie insuffisante ou service injoignable)");
        }
        return debitRepo.save(d);
    }


	public List<DebitMesure> listByPompe(int pompeId){
		return debitRepo.findByPompeId(pompeId);
	}
	
	public List<DebitMesure> findAll() {
		return debitRepo.findAll();
	}
	public DebitMesure update(int id, DebitMesure debitMesure) {
		DebitMesure existing = debitRepo.findById(id).orElseThrow(() -> new RuntimeException("Mesure de débit non trouvée"));
		existing.setDebit(debitMesure.getDebit());
		existing.setDateMesure(debitMesure.getDateMesure());
		existing.setUnite(debitMesure.getUnite());
		existing.setPompeId(debitMesure.getPompeId());
		return debitRepo.save(existing);
	}

	public void delete(int id) {
		debitRepo.deleteById(id);
	}
}
