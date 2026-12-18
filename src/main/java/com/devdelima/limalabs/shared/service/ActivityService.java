package com.devdelima.limalabs.shared.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ActivityService {

    public record Activity(String agent, String status, String task, Instant since) {}

    private final Map<String, Activity> activities = new ConcurrentHashMap<>();

    public void working(String agent, String task) {
        activities.put(agent, new Activity(agent, "WORKING", task, Instant.now()));
    }

    public void meeting(String agent, String task) {
        activities.put(agent, new Activity(agent, "MEETING", task, Instant.now()));
    }

    public void waiting(String agent, String task) {
        activities.put(agent, new Activity(agent, "WAITING", task, Instant.now()));
    }

    public void idle(String agent) {
        activities.put(agent, new Activity(agent, "IDLE", "", Instant.now()));
    }

    public Map<String, Activity> all() {
        return activities;
    }
}