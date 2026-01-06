package com.example.demo.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data 
@AllArgsConstructor 
@NoArgsConstructor 
public class StatistiquesEnergieDTO {
	private Double energieTotale;
    private Double energieMoyenne;
    private Double energieMin;
    private Double energieMax;
    private Long nombreMesures;
    private Double dureeTotale; // en heures
}
