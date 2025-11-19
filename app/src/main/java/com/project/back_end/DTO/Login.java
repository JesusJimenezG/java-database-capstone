package com.project.back_end.DTO;

/**
 * DTO representing login credentials sent by the client.
 * Used in @RequestBody parameters; not persisted.
 */
public class Login {

    // Unique identifier: email (Doctor/Patient) or username (Admin)
    private String identifier;

    // User's password
    private String password;

    public Login() {
    }

    public String getIdentifier() {
        return identifier;
    }

    public void setIdentifier(String identifier) {
        this.identifier = identifier;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
