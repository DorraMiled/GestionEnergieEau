package com.example.demo.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Entities.Pompe;
import com.example.demo.Repositories.PompeRepository;

@Service
public class PompeService {
	@Autowired
	private PompeRepository pompeRepo;
	
	public Pompe save(Pompe pompe) {
		return pompeRepo.save(pompe);
	}
	
	public Pompe findById(int id) {
		return pompeRepo.findById(id).orElseThrow(()-> new RuntimeException("Pompe non trouvé !!"));
	}
	
	public List<Pompe> findAll(){
		return pompeRepo.findAll();
		
	}
	
	public Pompe update(int id, Pompe pompe) {
		Pompe p= findById(id);
		
		p.setReference(pompe.getReference());
		p.setPuissance(pompe.getPuissance());
		p.setStatut(pompe.getStatut());
		p.setDateMiseEnService(pompe.getDateMiseEnService());
		
		return pompeRepo.save(p);
		
	}
	
	public void delete(int id) {
		pompeRepo.deleteById(id);
	}
	
	//verifier si la pompe est dispo
	public Boolean isPompeDisponible(int pompeId) {
		try {
			Pompe pompe=findById(pompeId);
			//verif si pompe active
			if (pompe.getStatut()!=null && pompe.getStatut().equalsIgnoreCase("ACTIF")) {
				return true;
			}
			return false;
		}catch(Exception e) {
			return false;
			}
	}
}
