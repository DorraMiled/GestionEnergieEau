package com.example.demo.Entities;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Transient;
import lombok.Data;

@Data
@Entity
public class DebitMesure {
	@Id
	@GeneratedValue (strategy = GenerationType.IDENTITY)
		public int id;
		public Double debit;
		public LocalDateTime dateMesure;
		public String unite;
		public int pompeId;
		@Transient
		private Pompe pompe;
}
