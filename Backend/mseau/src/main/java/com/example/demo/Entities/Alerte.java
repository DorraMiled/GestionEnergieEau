package com.example.demo.Entities;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data 
@NoArgsConstructor 
@AllArgsConstructor 
public class Alerte {
	  private int pompeId;
	    private Double energieUtilisee;
	    private LocalDateTime  dateAlerte;
	    private String message;
}
