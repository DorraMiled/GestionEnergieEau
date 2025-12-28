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

import com.example.demo.Entities.DebitMesure;
import com.example.demo.Services.DebitMesureService;

@RestController
@RequestMapping("/debits/debit")
public class DebitController {

	@Autowired
	DebitMesureService debitService;
	
	 @PostMapping 
	 public DebitMesure  create(@RequestBody  DebitMesure d) { 
		 return debitService.save(d); 
		 }
	 
	 @GetMapping ("/pompe/{id}")
	 public List<DebitMesure> list(@PathVariable  int id) { 
		 return debitService.listByPompe(id);
		 }
	 
	 @GetMapping("/all")
	   public List<DebitMesure> getAll() {
		   return debitService.findAll();
	   }
		@PutMapping("/update")
		public DebitMesure update(@RequestBody DebitMesure d) {
			return debitService.update(d.getId(), d);
		}

		@DeleteMapping("/delete/{id}")
		public void delete(@PathVariable int id) {
			debitService.delete(id);
		}
	}

