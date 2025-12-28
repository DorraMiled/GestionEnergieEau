package com.example.demo.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Entities.Reservoir;
import com.example.demo.Repositories.ReservoiRepository;

@Service

public class ReservoirService {
	@Autowired
	private ReservoiRepository reservoirRepo;
	
	 public Reservoir save(Reservoir r) { 
		 return reservoirRepo.save(r); 
		 }
	   
	 public List<Reservoir> findAll() { 
		 return reservoirRepo.findAll(); 
		 }
	    
	 public Reservoir getById(int id) {
		 return reservoirRepo.findById(id).orElseThrow(() -> new RuntimeException("Réservoir non trouvé"));
	    }
	 
	 //mettre a jour le volume du reservoir 
	 public Reservoir updateVolume(int id, Double nouveauVolume) {
		 Reservoir r= getById(id);
		 if (nouveauVolume <0 || nouveauVolume > r.getCapaciteTotale()) {
			 throw new RuntimeException("Volume invalide");
		 }
		 r.setVolumeActuel(nouveauVolume);
		 return reservoirRepo.save(r);
	 }
	 
	 
	 //calculer taux de remplissage d'un reservoir
	 public Double getTauxRemplissage(int id) {
		 Reservoir r=getById(id);
		 if (r.getCapaciteTotale()==null || r.getCapaciteTotale()==0) {
			 return 0.0;
		 }
		 return (r.getVolumeActuel() / r.getCapaciteTotale())*100;
	 }
	 
	 //Mise a jour du tout le  reservoir
	 
	 public Reservoir update(int id, Reservoir reservoir) {
		 Reservoir r = getById(id);
		 r.setReference(reservoir.getReference());
		 r.setCapaciteTotale(reservoir.getCapaciteTotale());
		 r.setLocalisation(reservoir.getLocalisation());
		 if(reservoir.getVolumeActuel()!= null){
			 r.setVolumeActuel(reservoir.getVolumeActuel()); 
		 }
		 return reservoirRepo.save(r);
	 }
		public void delete(int id) {
			reservoirRepo.deleteById(id);
		}
}
