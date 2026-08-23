package com.shophub.gateway.config;

import org.junit.jupiter.api.Test;
import org.springframework.web.cors.reactive.CorsWebFilter;

import static org.assertj.core.api.Assertions.assertThat;

class CorsConfigTest {

    @Test
    void corsWebFilter_shouldBeCreated() {
        CorsConfig corsConfig = new CorsConfig();
        CorsWebFilter filter = corsConfig.corsWebFilter();

        assertThat(filter).isNotNull();
    }

    @Test
    void corsWebFilter_shouldNotBeNull() {
        CorsConfig corsConfig = new CorsConfig();

        assertThat(corsConfig.corsWebFilter()).isNotNull();
    }
}
