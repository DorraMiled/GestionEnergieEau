package com.example.demo.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Entities.ComsommationElectrique;

public interface ComsommationRepository extends JpaRepository<ComsommationElectrique, Integer> {
	List<ComsommationElectrique> findByPompeId(int pompeId);

}
