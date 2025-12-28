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

import com.example.demo.Entities.Reservoir;
import com.example.demo.Services.ReservoirService;

@RestController 
@RequestMapping ("/reservoirs/reservoir")
public class ReservoirController {
	@Autowired 
	private ReservoirService  reservoirService;
	
	   @PostMapping ("/create")
	    public Reservoir   create(@RequestBody    Reservoir r) { 
		   return reservoirService.save(r); 
		   }

	    @GetMapping ("/all")
	    public List <Reservoir> list() { 
	    	return reservoirService.findAll(); 
	    	}
	    
	    @GetMapping("/{id}")
	    public Reservoir get(@PathVariable   int id) { 
	    	return reservoirService.getById(id); 
	    	}
	    
	   @GetMapping("/{id}/tauxRemplissage")
	   public Double getTauxRemplissage(@PathVariable int id) {
		   return reservoirService.getTauxRemplissage(id);
		   }
	   
	   @PostMapping("/{id}/volume")
	   public Reservoir updateVolume(@PathVariable int id, @RequestBody Double volume) {
	    	return reservoirService.updateVolume(id, volume);
	    }
	   @PutMapping("/update")
		public Reservoir update(@RequestBody Reservoir r) {
			return reservoirService.update(r.getId(), r);
		}
	   @DeleteMapping("/delete/{id}")
		public void delete(@PathVariable int id) {
		    reservoirService.delete(id);
		}
}
