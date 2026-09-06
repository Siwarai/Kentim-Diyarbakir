package com.kentimdiyarbakir.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "report_categories")
public class ReportCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "map_color", length = 20)
    private String mapColor = "#3b82f6";

    @Column(name = "icon_key", length = 80)
    private String iconKey;

    @Column(name = "default_department_id")
    private UUID defaultDepartmentId;

    @Column(name = "is_emergency")
    private Boolean isEmergency = false;

    @Column(name = "allow_public")
    private Boolean allowPublic = true;

    @Column(name = "is_active")
    private Boolean isActive = true;

    public ReportCategory() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getMapColor() { return mapColor; }
    public void setMapColor(String mapColor) { this.mapColor = mapColor; }

    public String getIconKey() { return iconKey; }
    public void setIconKey(String iconKey) { this.iconKey = iconKey; }

    public UUID getDefaultDepartmentId() { return defaultDepartmentId; }
    public void setDefaultDepartmentId(UUID defaultDepartmentId) { this.defaultDepartmentId = defaultDepartmentId; }

    public Boolean getIsEmergency() { return isEmergency; }
    public void setIsEmergency(Boolean isEmergency) { this.isEmergency = isEmergency; }

    public Boolean getAllowPublic() { return allowPublic; }
    public void setAllowPublic(Boolean allowPublic) { this.allowPublic = allowPublic; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
