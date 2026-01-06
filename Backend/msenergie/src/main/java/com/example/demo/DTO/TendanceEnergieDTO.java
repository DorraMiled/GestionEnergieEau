package com.example.demo.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor 
public class TendanceEnergieDTO {
	 private String periode; // date ou période
	    private Double energieConsommee;
	    private Long nombreMesures;
	    private Double dureeTotale;
}
