package com.example.demo.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Entities.Alerte;
import com.example.demo.Services.AlerteService;
@RestController
@RequestMapping("/alertes")
public class AlerteController {
	 @Autowired
	    private AlerteService alerteService;

	    @GetMapping("/all")
	    public List<Alerte> getAllAlertes() {
	        return alerteService.getAlertes();
	    }
}
