package com.example.demo.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Entities.DebitMesure;

public interface DebitMesureRepository extends JpaRepository<DebitMesure, Integer> {
	 List<DebitMesure> findByPompeId(int pompeId);

}
