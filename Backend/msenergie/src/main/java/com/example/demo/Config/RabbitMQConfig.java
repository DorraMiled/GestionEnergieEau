package com.example.demo.Config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration

public class RabbitMQConfig {
	public static final String QUEUE_ALERTES = "alertes.surconsommation";

	 @Bean
	    public TopicExchange energyExchange() {
	        return new TopicExchange("exchange.energy");
	    }

	    @Bean
	    public Queue overconsumptionQueue() {
	        return new Queue("queue.energy.overconsumption", true);
	    }

	    @Bean
	    public Binding binding(Queue overconsumptionQueue, TopicExchange energyExchange) {
	        return BindingBuilder.bind(overconsumptionQueue)
	                .to(energyExchange)
	                .with("routing.overconsumption");
	    }
	    @Bean
	    public Jackson2JsonMessageConverter messageConverter() {
	        return new Jackson2JsonMessageConverter();
	    }
	
}
