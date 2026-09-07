package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.Department;
import com.kentimdiyarbakir.repository.DepartmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/departments")
@CrossOrigin(origins = "*")
public class DepartmentController {

    @Autowired
    private DepartmentRepository departmentRepository;

    /**
     * Tüm Aktif Diyarbakır BB Daire Başkanlıkları ve Birimleri Getirir (15 Departman)
     */
    @GetMapping
    public ResponseEntity<List<Department>> getAllDepartments() {
        List<Department> departments = departmentRepository.findByIsActiveTrueOrderByNameAsc();
        return ResponseEntity.ok(departments);
    }

    /**
     * Koduna Göre Departman Detayı Getirme
     */
    @GetMapping("/code/{code}")
    public ResponseEntity<Department> getDepartmentByCode(@PathVariable String code) {
        Optional<Department> optionalDepartment = departmentRepository.findByCode(code.toUpperCase());
        return optionalDepartment.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * Yeni Departman Ekleme veya Güncelleme
     */
    @PostMapping
    public ResponseEntity<Department> saveDepartment(@RequestBody Department department) {
        Department saved = departmentRepository.save(department);
        return ResponseEntity.ok(saved);
    }
}
