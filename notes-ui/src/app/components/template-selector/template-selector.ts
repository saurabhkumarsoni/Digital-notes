import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TemplateService, Template } from '../../services/template.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-template-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ showVariables ? 'Fill Template Variables' : 'Select Template' }}</h3>
          <button class="close-btn" (click)="closeModal()">&times;</button>
        </div>

        <div class="modal-body">
          <div *ngIf="!showVariables">
            <!-- Template selection -->
            <div class="search-box">
              <input
                type="text"
                [(ngModel)]="searchTerm"
                (ngModelChange)="searchTemplates()"
                placeholder="Search templates..."
                class="form-control"
              />
            </div>

            <div class="filter-tabs">
              <button
                *ngFor="let cat of categories"
                (click)="filterByCategory(cat)"
                [class.active]="selectedCategory === cat"
                class="tab-btn"
              >
                {{ cat }}
              </button>
            </div>

            <div class="templates-grid" *ngIf="!isLoading">
              <div
                *ngFor="let template of filteredTemplates"
                (click)="selectTemplate(template)"
                class="template-card"
              >
                <h4>{{ template.name }}</h4>
                <p>{{ template.description }}</p>
                <div class="template-meta">
                  <span class="category-badge">{{ template.category }}</span>
                  <span class="usage-count" *ngIf="template.usageCount">
                    📊 {{ template.usageCount }} uses
                  </span>
                </div>
                <div class="template-tags" *ngIf="template.tags.length > 0">
                  <span *ngFor="let tag of template.tags" class="tag">{{ tag }}</span>
                </div>
              </div>
            </div>

            <div *ngIf="isLoading" class="loading">
              Loading templates...
            </div>

            <div *ngIf="!isLoading && filteredTemplates.length === 0" class="empty-state">
              No templates found
            </div>
          </div>

          <div *ngIf="showVariables && selectedTemplate">
            <!-- Variable filling form -->
            <div class="template-preview">
              <h4>{{ selectedTemplate.name }}</h4>
              <p>{{ selectedTemplate.description }}</p>
            </div>

            <div class="variables-form" *ngIf="selectedTemplate.variables.length > 0">
              <h5>Fill in the following variables:</h5>
              <div *ngFor="let variable of selectedTemplate.variables" class="form-group">
                <label>{{ variable.placeholder }}</label>
                <input
                  type="text"
                  [(ngModel)]="variableValues[variable.name]"
                  [placeholder]="variable.defaultValue || variable.placeholder"
                  class="form-control"
                />
              </div>
            </div>

            <div *ngIf="selectedTemplate.variables.length === 0" class="alert alert-info">
              This template has no variables to fill.
            </div>

            <div class="modal-actions">
              <button (click)="createNote()" class="btn btn-primary" [disabled]="isCreating">
                {{ isCreating ? 'Creating...' : '✨ Create Note' }}
              </button>
              <button (click)="showVariables = false" class="btn btn-secondary">Back</button>
              <button (click)="closeModal()" class="btn btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      width: 90%;
      max-width: 800px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .modal-header h3 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #6b7280;
    }

    .modal-body {
      padding: 1.5rem;
    }

    .search-box {
      margin-bottom: 1rem;
    }

    .form-control {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 0.875rem;
    }

    .filter-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }

    .tab-btn {
      padding: 0.5rem 1rem;
      border: 1px solid #d1d5db;
      background: white;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .tab-btn:hover {
      background: #f3f4f6;
    }

    .tab-btn.active {
      background: #3b82f6;
      color: white;
      border-color: #3b82f6;
    }

    .templates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 1rem;
    }

    .template-card {
      padding: 1rem;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .template-card:hover {
      border-color: #3b82f6;
      box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
      transform: translateY(-2px);
    }

    .template-card h4 {
      margin: 0 0 0.5rem 0;
      font-size: 1rem;
      font-weight: 600;
      color: #111827;
    }

    .template-card p {
      margin: 0 0 0.75rem 0;
      font-size: 0.875rem;
      color: #6b7280;
      line-height: 1.4;
    }

    .template-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .category-badge {
      padding: 0.25rem 0.5rem;
      background: #dbeafe;
      color: #1e40af;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .usage-count {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .template-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }

    .tag {
      padding: 0.125rem 0.5rem;
      background: #f3f4f6;
      color: #374151;
      border-radius: 4px;
      font-size: 0.75rem;
    }

    .template-preview {
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 8px;
    }

    .template-preview h4 {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .template-preview p {
      margin: 0;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .variables-form h5 {
      margin: 0 0 1rem 0;
      font-size: 1rem;
      font-weight: 600;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: #374151;
    }

    .alert {
      padding: 1rem;
      border-radius: 4px;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .alert-info {
      background-color: #dbeafe;
      color: #1e40af;
      border: 1px solid #bfdbfe;
    }

    .modal-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 1.5rem;
    }

    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      transition: background-color 0.2s;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background-color: #3b82f6;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #2563eb;
    }

    .btn-secondary {
      background-color: #6b7280;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #4b5563;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 3rem;
      color: #6b7280;
    }
  `]
})
export class TemplateSelector implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() noteCreated = new EventEmitter<any>();

  templates: Template[] = [];
  filteredTemplates: Template[] = [];
  searchTerm = '';
  selectedCategory = 'All';
  categories = ['All', 'Personal', 'Work', 'Meetings', 'Planning', 'Other'];

  selectedTemplate: Template | null = null;
  showVariables = false;
  variableValues: Record<string, string> = {};

  isLoading = false;
  isCreating = false;

  constructor(private templateService: TemplateService) {}

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.isLoading = true;
    this.templateService.getTemplates().subscribe({
      next: (response) => {
        this.templates = response.data;
        this.filteredTemplates = this.templates;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load templates:', error);
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load templates', 'error');
      }
    });
  }

  searchTemplates(): void {
    this.applyFilters();
  }

  filterByCategory(category: string): void {
    this.selectedCategory = category;
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = this.templates;

    if (this.selectedCategory !== 'All') {
      filtered = filtered.filter(t => t.category === this.selectedCategory);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(t =>
        t.name.toLowerCase().includes(term) ||
        t.description.toLowerCase().includes(term) ||
        t.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    this.filteredTemplates = filtered;
  }

  selectTemplate(template: Template): void {
    this.selectedTemplate = template;
    this.showVariables = true;
    this.variableValues = {};

    // Initialize with default values
    template.variables.forEach(v => {
      if (v.defaultValue) {
        this.variableValues[v.name] = v.defaultValue;
      }
    });
  }

  createNote(): void {
    if (!this.selectedTemplate) return;

    this.isCreating = true;
    this.templateService.createNoteFromTemplate(this.selectedTemplate._id!, this.variableValues).subscribe({
      next: (response) => {
        this.isCreating = false;
        Swal.fire('Success', '✨ Note created from template', 'success');
        this.noteCreated.emit(response.data);
        this.closeModal();
      },
      error: (error) => {
        this.isCreating = false;
        Swal.fire('Error', error.error?.message || 'Failed to create note', 'error');
      }
    });
  }

  closeModal(): void {
    this.close.emit();
  }
}
