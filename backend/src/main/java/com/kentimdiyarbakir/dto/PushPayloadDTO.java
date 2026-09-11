package com.kentimdiyarbakir.dto;

import java.util.HashMap;
import java.util.Map;

public class PushPayloadDTO {

    private String title;
    private String body;
    private String targetToken;
    private Long targetUserId;
    private String topic; // e.g. "ALL_CITIZENS", "SUR_DISTRICT", "EMERGENCY"
    private Map<String, String> dataPayload = new HashMap<>();

    public PushPayloadDTO() {}

    public PushPayloadDTO(String title, String body, String targetToken, Long targetUserId, String topic, Map<String, String> dataPayload) {
        this.title = title;
        this.body = body;
        this.targetToken = targetToken;
        this.targetUserId = targetUserId;
        this.topic = topic;
        this.dataPayload = dataPayload != null ? dataPayload : new HashMap<>();
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getBody() { return body; }
    public void setBody(String body) { this.body = body; }

    public String getTargetToken() { return targetToken; }
    public void setTargetToken(String targetToken) { this.targetToken = targetToken; }

    public Long getTargetUserId() { return targetUserId; }
    public void setTargetUserId(Long targetUserId) { this.targetUserId = targetUserId; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public Map<String, String> getDataPayload() { return dataPayload; }
    public void setDataPayload(Map<String, String> dataPayload) { this.dataPayload = dataPayload; }
}
