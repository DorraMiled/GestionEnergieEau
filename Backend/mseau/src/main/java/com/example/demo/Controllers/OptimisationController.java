package com.example.demo.Controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Services.OptimisationService;

@RestController
@RequestMapping("/optimisation")
public class OptimisationController {
	@Autowired
	private OptimisationService optimisationService;
	
	//analyse etat sys
	@GetMapping ("/etat-systeme")
    public Map<String, Object> analyseEtatSysteme() {
        return optimisationService.analyseEtatSysteme();
    }
	
	//Recommander le demarrage de la pompe
	 @GetMapping("/recommander-demarrage")
	    public Map <String, Object> recommanderDemarrage(
	            @RequestParam  int pompeId, 
	            @RequestParam int reservoirId) {
	        return optimisationService.recommanderDemarragePompe(pompeId, reservoirId);
	    }

	 //optimiser ustilisation pompe
	 @GetMapping("/optimisation-globale")
	    public Map<String, Object> optimiserUtilisation() {
	        return optimisationService.optimiserUtilisationGlobale();
	    }
	 
	 //stat de debit pour unr pompe
	 @GetMapping("/statistiques-pompe/{pompeId}")
	    public Map<String, Object> getStatistiquesPompe(@PathVariable  int pompeId) {
	        return optimisationService.getStatistiquesPompe(pompeId);
	    }
}
