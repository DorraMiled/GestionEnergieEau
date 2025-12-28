package com.example.demo.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Entities.Reservoir;

public interface ReservoiRepository extends JpaRepository<Reservoir, Integer> {

}
