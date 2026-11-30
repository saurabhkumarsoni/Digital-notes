import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { concatMap, of } from 'rxjs';
import { ProfileService, UserProfile } from '../../services/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit, OnDestroy {
  readonly form: FormGroup;

  profile: UserProfile | null = null;
  selectedImage: File | null = null;
  previewUrl: string | null = null;
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private profileService: ProfileService,
    private changeDetector: ChangeDetectorRef,
    private router: Router,
  ) {
    this.form = this.formBuilder.nonNullable.group({
      firstName: ['', [Validators.required, Validators.maxLength(60)]],
      lastName: ['', [Validators.required, Validators.maxLength(60)]],
      userId: ['', [Validators.required, Validators.maxLength(40)]],
    });
  }

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.form.patchValue(profile);
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load your profile. Please try again.';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.selectedImage = null;
      this.clearPreview();
      this.errorMessage = 'Choose a JPG, PNG, or WebP image.';
      input.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.selectedImage = null;
      this.clearPreview();
      this.errorMessage = 'Choose an image smaller than 2 MB.';
      input.value = '';
      return;
    }

    this.clearPreview();
    this.selectedImage = file;
    this.previewUrl = URL.createObjectURL(file);
    this.errorMessage = '';
    this.successMessage = '';
  }

  saveProfile(): void {
    if (this.form.invalid || this.isSaving) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const image = this.selectedImage;

    this.profileService.updateProfile(this.form.getRawValue()).pipe(
      concatMap((profile) => image ? this.profileService.uploadProfileImage(image) : of(profile)),
    ).subscribe({
      next: (profile) => {
        this.profile = profile;
        this.selectedImage = null;
        this.clearPreview();
        this.successMessage = 'Your profile has been saved.';
        this.isSaving = false;
        this.changeDetector.markForCheck();
        setTimeout(() => this.router.navigate(['/notes']), 600);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Could not save your profile. Please try again.';
        this.isSaving = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  imageSource(): string | null {
    return this.previewUrl || this.profileService.imageUrl(this.profile?.profileImage ?? null);
  }

  initials(): string {
    const first = this.profile?.firstName?.charAt(0) ?? '';
    const last = this.profile?.lastName?.charAt(0) ?? '';
    return `${first}${last}`.toUpperCase() || 'U';
  }

  ngOnDestroy(): void {
    this.clearPreview();
  }

  private clearPreview(): void {
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = null;
  }
}
