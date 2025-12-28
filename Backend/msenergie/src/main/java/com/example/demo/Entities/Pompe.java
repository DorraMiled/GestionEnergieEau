package com.example.demo.Entities;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Data
@Entity
public class Pompe {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public int id;
	public String reference;
	public Double puissance;
	public String statut;
	public LocalDateTime  dateMiseEnService;
}
