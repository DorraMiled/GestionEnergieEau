package com.example.demo.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Entities.ComsommationElectrique;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;


public interface ComsommationRepository extends JpaRepository<ComsommationElectrique, Integer> {
	List<ComsommationElectrique> findByPompeId(int pompeId);

	// Recherche par période
	@Query("SELECT c FROM ComsommationElectrique c WHERE c.DateMesure BETWEEN :debut AND :fin")
	List<ComsommationElectrique> findByPeriode(@Param("debut") LocalDateTime debut, @Param("fin") LocalDateTime fin);
	
	// Recherche par pompe et période
	@Query("SELECT c FROM ComsommationElectrique c WHERE c.pompe.id = :pompeId AND c.DateMesure BETWEEN :debut AND :fin")
	List<ComsommationElectrique> findByPompeIdAndPeriode(@Param("pompeId") int pompeId, @Param("debut") LocalDateTime debut, @Param("fin") LocalDateTime fin);
	
	// Historique ordonné par date décroissante
	@Query("SELECT c FROM ComsommationElectrique c ORDER BY c.DateMesure DESC")
	List<ComsommationElectrique> findAllOrderByDateDesc();
	
	// Historique par pompe ordonné par date
	@Query("SELECT c FROM ComsommationElectrique c WHERE c.pompe.id = :pompeId ORDER BY c.DateMesure DESC")
	List<ComsommationElectrique> findByPompeIdOrderByDateDesc(@Param("pompeId") int pompeId);
}
