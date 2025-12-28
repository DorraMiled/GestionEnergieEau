package com.example.demo.Entities;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;

@Entity
@Data
public class ComsommationElectrique {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public int id;

	public Double EnergieUtilisee;
	public Long duree;
	public LocalDateTime DateMesure;
	
    @ManyToOne
    @JoinColumn(name = "pompe_id")  
    private Pompe pompe;

}
