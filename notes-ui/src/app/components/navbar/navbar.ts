import { Component, OnInit, Inject, DestroyRef, HostListener } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { PLATFORM_ID } from '@angular/core';
import Swal from 'sweetalert2';
import { ProfileService } from '../../services/profile.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  userName: string | null = null;
  userEmail: string | null = null;
  profileImage: string | null = null;
  isAdmin = false;
  isProfileMenuOpen = false;

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
    private profileService: ProfileService,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const decoded: any = jwtDecode(token);
          this.userName = `${decoded.firstName} ${decoded.lastName}`;
          this.userEmail = decoded.email ?? null;
        } catch (err) {
          console.warn('Invalid token:', err);
        }
        this.profileService.profile$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((profile) => {
          if (profile) {
            this.userName = `${profile.firstName} ${profile.lastName}`;
            this.userEmail = profile.email;
            this.profileImage = this.profileService.imageUrl(profile.profileImage);
            this.isAdmin = profile.role === 'admin';
          }
        });
        this.profileService.getProfile().subscribe({ error: () => undefined });
      }
    }
  }

  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  @HostListener('document:click', ['$event'])
  closeProfileMenu(event: MouseEvent): void {
    if (!(event.target as HTMLElement)?.closest('.profile-menu')) {
      this.isProfileMenuOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  closeProfileMenuOnEscape(): void {
    this.isProfileMenuOpen = false;
  }

  logout(): void {
    this.isProfileMenuOpen = false;
    Swal.fire({
      title: 'Logout?',
      text: 'Are you sure you want to logout?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, logout',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.removeItem('token');
        }
        this.router.navigate(['/login']);
      }
    });
  }
}
