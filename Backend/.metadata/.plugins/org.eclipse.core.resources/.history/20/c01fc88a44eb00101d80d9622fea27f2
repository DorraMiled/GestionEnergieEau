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

import com.example.demo.Entities.ComsommationElectrique;
import com.example.demo.Services.ConsommationServcie;

@RestController
@RequestMapping("/consommations/consommation")
public class ConsommationController {
	@Autowired
	private ConsommationServcie consService;
	
	 @PostMapping("/create")
	    public ComsommationElectrique create(@RequestBody ComsommationElectrique c) {
	        return consService.save(c);
	    }

	 @GetMapping("/pompe/{id}")
	    public List<ComsommationElectrique> listByPompe(@PathVariable int id) {
	        return consService.listByPompe(id);
	    }
	 
	 @GetMapping("/all")
	 public List<ComsommationElectrique>getAll(){
		 return consService.findAll();
	 }
	 
	 @GetMapping("/energieTotale/{pompeId}")
	 public Double getTotalEnergie(@PathVariable int pompeId)
	 {
		 return consService.getTotalEnergyByPompe(pompeId);
	 }
	 @PutMapping("/update")
		public ComsommationElectrique update(@RequestBody ComsommationElectrique c) {
			return consService.update(c.getId(), c);
		}

		@DeleteMapping("/delete/{id}")
		public void delete(@PathVariable int id) {
			consService.delete(id);
		}
}
