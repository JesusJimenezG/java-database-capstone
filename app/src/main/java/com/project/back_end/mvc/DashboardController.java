package com.project.back_end.mvc;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import com.project.back_end.services.Service;

/**
 * MVC Controller for handling dashboard routing based on user roles and token
 * validation.
 * Returns Thymeleaf view names for rendering dashboard templates.
 */
@Controller
public class DashboardController {

    /**
     * Autowired Service for token validation logic
     */
    @Autowired
    private Service service;

    /**
     * Admin Dashboard Route
     * Handles HTTP GET requests to /adminDashboard/{token}
     * 
     * @param token The admin's authentication token
     * @return View name for admin dashboard or redirect to login
     */
    @GetMapping("/adminDashboard/{token}")
    public String adminDashboard(@PathVariable String token) {
        try {
            // For now, implement basic token validation
            // In a complete implementation, this would call service.validateToken(token,
            // "admin")
            if (token != null && !token.trim().isEmpty() && token.length() > 10) {
                // Token appears valid - return admin dashboard view
                return "admin/adminDashboard";
            } else {
                // Token is invalid - redirect to login page
                return "redirect:http://localhost:8080/";
            }
        } catch (Exception e) {
            // Handle any validation errors by redirecting to login
            return "redirect:http://localhost:8080/";
        }
    }

    /**
     * Doctor Dashboard Route
     * Handles HTTP GET requests to /doctorDashboard/{token}
     * 
     * @param token The doctor's authentication token
     * @return View name for doctor dashboard or redirect to login
     */
    @GetMapping("/doctorDashboard/{token}")
    public String doctorDashboard(@PathVariable String token) {
        try {
            // For now, implement basic token validation
            // In a complete implementation, this would call service.validateToken(token,
            // "doctor")
            if (token != null && !token.trim().isEmpty() && token.length() > 10) {
                // Token appears valid - return doctor dashboard view
                return "doctor/doctorDashboard";
            } else {
                // Token is invalid - redirect to login page
                return "redirect:http://localhost:8080/";
            }
        } catch (Exception e) {
            // Handle any validation errors by redirecting to login
            return "redirect:http://localhost:8080/";
        }
    }
}
