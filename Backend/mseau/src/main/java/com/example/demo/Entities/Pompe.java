package com.example.demo.Entities;

import java.time.LocalDateTime;

import lombok.Data;

@Data

public class Pompe {
	public int id;
	public String reference;
	public Double puissance;
	public String statut;
	public LocalDateTime  dateMiseEnService;
}
