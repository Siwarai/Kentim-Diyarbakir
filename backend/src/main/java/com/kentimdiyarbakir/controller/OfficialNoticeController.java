package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.OfficialNotice;
import com.kentimdiyarbakir.repository.OfficialNoticeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/official-notices")
@CrossOrigin(origins = "*")
public class OfficialNoticeController {

    @Autowired
    private OfficialNoticeRepository noticeRepository;

    @GetMapping
    public ResponseEntity<List<OfficialNotice>> getPublishedNotices() {
        return ResponseEntity.ok(noticeRepository.findByStatusOrderByCreatedAtDesc("PUBLISHED"));
    }

    @PostMapping
    public ResponseEntity<OfficialNotice> createNotice(@RequestBody OfficialNotice notice) {
        OfficialNotice saved = noticeRepository.save(notice);
        return ResponseEntity.ok(saved);
    }
}
