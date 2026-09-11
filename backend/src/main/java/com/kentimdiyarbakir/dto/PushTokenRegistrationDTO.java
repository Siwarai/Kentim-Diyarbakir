package com.kentimdiyarbakir.dto;

public class PushTokenRegistrationDTO {

    private String deviceToken;
    private String deviceOs; // e.g. "ANDROID", "IOS", "WEB"
    private Long userId;
    private String platformProvider; // e.g. "FIREBASE_FCM", "ONESIGNAL"

    public PushTokenRegistrationDTO() {}

    public PushTokenRegistrationDTO(String deviceToken, String deviceOs, Long userId, String platformProvider) {
        this.deviceToken = deviceToken;
        this.deviceOs = deviceOs;
        this.userId = userId;
        this.platformProvider = platformProvider;
    }

    public String getDeviceToken() { return deviceToken; }
    public void setDeviceToken(String deviceToken) { this.deviceToken = deviceToken; }

    public String getDeviceOs() { return deviceOs; }
    public void setDeviceOs(String deviceOs) { this.deviceOs = deviceOs; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getPlatformProvider() { return platformProvider; }
    public void setPlatformProvider(String platformProvider) { this.platformProvider = platformProvider; }
}
