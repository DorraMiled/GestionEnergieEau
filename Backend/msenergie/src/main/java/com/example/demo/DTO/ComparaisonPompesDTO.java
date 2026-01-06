package com.example.demo.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ComparaisonPompesDTO {
	  private Integer pompeId;
	    private String pompeReference;
	    private Double energieTotale;
	    private Double energieMoyenne;
	    private Long nombreMesures;
	    private Double efficacite; // kWh par heure
}
