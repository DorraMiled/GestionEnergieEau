package com.example.demo.Config;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.annotation.EnableRabbit;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableRabbit
public class RavvitMQConfig {

	@Bean
	public TopicExchange energyExchange(){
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
}
