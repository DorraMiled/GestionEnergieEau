package com.example.demo.Entities;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;
@Data 
@Entity 
public class Reservoir {

	@Id
	@GeneratedValue (strategy = GenerationType .IDENTITY)
	public int id;
	public String reference;
	public Double capaciteTotale;
	public String localisation;
	public Double volumeActuel;
}
