package com.example.demo.Feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "energie",url = "http://ms-energie:8025")

public interface EnergieFeignClient {
	/*@GetMapping("/energy/pompes/pompe/disponible/{id}")
    Boolean isPompeDisponible(@PathVariable("id") int pompeId);*/
	@GetMapping("/pompes/pompe/disponible/{id}")
	Boolean isPompeDisponible(@PathVariable("id") int pompeId);
}
