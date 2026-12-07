import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TagService } from '../../services/tag.service';
import { Tag } from '../../models/note.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-tag-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tag-manager.html',
  styleUrl: './tag-manager.css',
})
export class TagManager implements OnInit {
  @Input() selectedTags: string[] = [];
  @Output() selectedTagsChange = new EventEmitter<string[]>();
  @Output() tagsUpdated = new EventEmitter<void>();

  tags: Tag[] = [];
  isLoading = false;
  showCreateForm = false;
  newTagName = '';
  newTagColor = '#ef4444';

  readonly TAG_COLORS = [
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Lime', value: '#84cc16' },
    { name: 'Emerald', value: '#10b981' },
    { name: 'Cyan', value: '#06b6d4' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Violet', value: '#8b5cf6' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Gray', value: '#6b7280' },
  ];

  constructor(private tagService: TagService) {}

  ngOnInit(): void {
    this.loadTags();
  }

  loadTags(): void {
    this.isLoading = true;
    this.tagService.getTags().subscribe({
      next: (response) => {
        this.tags = response.data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Could not load tags',
          icon: 'error',
          showConfirmButton: false,
          timer: 2600,
        });
      },
    });
  }

  toggleTag(tagId: string): void {
    const index = this.selectedTags.indexOf(tagId);
    if (index > -1) {
      this.selectedTags.splice(index, 1);
    } else {
      this.selectedTags.push(tagId);
    }
    this.selectedTagsChange.emit(this.selectedTags);
  }

  isTagSelected(tagId: string): boolean {
    return this.selectedTags.includes(tagId);
  }

  openCreateForm(): void {
    this.showCreateForm = true;
    this.newTagName = '';
    this.newTagColor = '#ef4444';
  }

  cancelCreate(): void {
    this.showCreateForm = false;
  }

  createTag(): void {
    if (!this.newTagName.trim()) {
      return;
    }

    this.tagService.createTag({ name: this.newTagName.trim(), color: this.newTagColor }).subscribe({
      next: (response) => {
        this.tags.push(response.data);
        this.showCreateForm = false;
        this.tagsUpdated.emit();
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Tag created',
          icon: 'success',
          showConfirmButton: false,
          timer: 1800,
        });
      },
      error: (error) => {
        Swal.fire({
          title: 'Could not create tag',
          text: error.error?.message || 'Please try again.',
          icon: 'error',
          confirmButtonColor: '#315d48',
        });
      },
    });
  }

  deleteTag(tag: Tag, event: Event): void {
    event.stopPropagation();

    Swal.fire({
      title: 'Delete this tag?',
      text: 'This will remove the tag from all notes.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b84e4e',
      cancelButtonColor: '#64736a',
      confirmButtonText: 'Delete tag',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed || !tag._id) return;

      this.tagService.deleteTag(tag._id).subscribe({
        next: () => {
          this.tags = this.tags.filter((t) => t._id !== tag._id);
          const index = this.selectedTags.indexOf(tag._id!);
          if (index > -1) {
            this.selectedTags.splice(index, 1);
            this.selectedTagsChange.emit(this.selectedTags);
          }
          this.tagsUpdated.emit();
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Tag deleted',
            icon: 'success',
            showConfirmButton: false,
            timer: 1800,
          });
        },
        error: () => {
          Swal.fire({
            title: 'Could not delete tag',
            icon: 'error',
            confirmButtonColor: '#315d48',
          });
        },
      });
    });
  }

  getTagById(tagId: string): Tag | undefined {
    return this.tags.find((t) => t._id === tagId);
  }
}
