package com.kentimdiyarbakir.dto;

import java.util.List;
import java.util.UUID;

public class UserDto {

    private UUID id;
    private String email;
    private String publicDisplayName;
    private String firstName;
    private String lastName;
    private String phone;
    private List<String> roles;

    private String status;
    private String requestedRole;

    public UserDto() {}

    public UserDto(UUID id, String email, String publicDisplayName, String firstName, String lastName, String phone, List<String> roles) {
        this.id = id;
        this.email = email;
        this.publicDisplayName = publicDisplayName;
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.roles = roles;
    }

    public UserDto(UUID id, String email, String publicDisplayName, String firstName, String lastName, String phone, List<String> roles, String status, String requestedRole) {
        this.id = id;
        this.email = email;
        this.publicDisplayName = publicDisplayName;
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.roles = roles;
        this.status = status;
        this.requestedRole = requestedRole;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPublicDisplayName() { return publicDisplayName; }
    public void setPublicDisplayName(String publicDisplayName) { this.publicDisplayName = publicDisplayName; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public List<String> getRoles() { return roles; }
    public void setRoles(List<String> roles) { this.roles = roles; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getRequestedRole() { return requestedRole; }
    public void setRequestedRole(String requestedRole) { this.requestedRole = requestedRole; }

    public String getDisplayName() {
        if (firstName != null && !firstName.isEmpty()) {
            return firstName + (lastName != null && !lastName.isEmpty() ? " " + lastName : "");
        }
        return publicDisplayName != null ? publicDisplayName : email;
    }
}
