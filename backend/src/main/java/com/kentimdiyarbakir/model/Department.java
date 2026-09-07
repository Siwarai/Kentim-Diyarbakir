package com.kentimdiyarbakir.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "departments")
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "parent_department_id")
    private UUID parentDepartmentId;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;

    private String iconSymbol = "🏢";

    private String description;

    private String contactPhone;

    private String managerName;

    private int fieldWorkerCount = 12;

    private int activeTaskCount = 0;

    @Column(name = "is_active")
    private Boolean isActive = true;

    public Department() {}

    public Department(String code, String name, String iconSymbol, String description, String contactPhone, String managerName, int fieldWorkerCount) {
        this.code = code;
        this.name = name;
        this.iconSymbol = iconSymbol;
        this.description = description;
        this.contactPhone = contactPhone;
        this.managerName = managerName;
        this.fieldWorkerCount = fieldWorkerCount;
        this.isActive = true;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getParentDepartmentId() { return parentDepartmentId; }
    public void setParentDepartmentId(UUID parentDepartmentId) { this.parentDepartmentId = parentDepartmentId; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getIconSymbol() { return iconSymbol; }
    public void setIconSymbol(String iconSymbol) { this.iconSymbol = iconSymbol; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public String getManagerName() { return managerName; }
    public void setManagerName(String managerName) { this.managerName = managerName; }

    public int getFieldWorkerCount() { return fieldWorkerCount; }
    public void setFieldWorkerCount(int fieldWorkerCount) { this.fieldWorkerCount = fieldWorkerCount; }

    public int getActiveTaskCount() { return activeTaskCount; }
    public void setActiveTaskCount(int activeTaskCount) { this.activeTaskCount = activeTaskCount; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
