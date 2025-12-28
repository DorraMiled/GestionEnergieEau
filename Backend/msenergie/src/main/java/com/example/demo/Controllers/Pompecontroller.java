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

import com.example.demo.Entities.Pompe;
import com.example.demo.Services.PompeService;

@RestController
@RequestMapping("/pompes/pompe")
public class Pompecontroller {
	@Autowired
	private PompeService pompeService;
	
	  @PostMapping("/create")
	    public Pompe create(@RequestBody Pompe pompe) {
	        return pompeService.save(pompe);
	    }

	    @GetMapping("/all")
	    public List<Pompe> list() {
	        return pompeService.findAll();
	    }

	    @GetMapping("/get/{id}")
	    public Pompe get(@PathVariable  int id) {
	        return pompeService.findById(id);
	    }

	    @PutMapping("/update/{id}")
	    public Pompe update(@PathVariable int  id, @RequestBody Pompe pompe) {
	        return pompeService.update(id, pompe);
	    }

	    @DeleteMapping("/delete/{id}")
	    public void delete(@PathVariable int id) {
	        pompeService.delete(id);
	    }
	    
	    // endpoint pour verif dispo de pompe (appele par mseau via fiegn )
	    @GetMapping("/disponible/{id}")
	    public Boolean isPompeDisponible(@PathVariable int id) {
	    	return pompeService.isPompeDisponible(id);
	    }
}
