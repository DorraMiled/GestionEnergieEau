package com.example.demo.Event;

import java.io.Serializable;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor

public class OverConsumptionEvent implements Serializable {
	private static final long serialVersionUID = 1L;

	 private int mesureId;
	    private int pompeId;
	    private Double energieUtilisee;
	    private LocalDateTime dateMesure;
}
