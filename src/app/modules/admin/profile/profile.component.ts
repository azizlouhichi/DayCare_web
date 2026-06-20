import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatInputModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="flex flex-col flex-auto min-w-0 p-6 sm:p-8">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <div class="text-4xl font-extrabold tracking-tight leading-none">Profile</div>
          <div class="mt-2 font-medium">Manage your personal information and account settings</div>
        </div>
      </div>

      <!-- Main content -->
      <div class="flex-auto border rounded-2xl overflow-hidden shadow-sm">
        <div class="flex flex-col">
          <!-- Profile header -->
          <div class="flex flex-col md:flex-row p-8 border-b bg-card">
            <div class="flex items-center">
              <!-- Profile avatar -->
              <div class="relative flex items-center justify-center w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow mr-6">
                <img *ngIf="user?.avatar" [src]="user.avatar" alt="User avatar" class="w-full h-full object-cover">
                <div *ngIf="!user?.avatar" class="flex items-center justify-center w-full h-full bg-indigo-100 text-indigo-500">
                  <mat-icon [svgIcon]="'heroicons_outline:user-circle'" class="text-6xl"></mat-icon>
                </div>
                <button class="absolute bottom-0 right-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary shadow">
                  <mat-icon [svgIcon]="'heroicons_outline:camera'" class="text-sm"></mat-icon>
                </button>
              </div>
              <!-- Profile info -->
              <div class="flex flex-col">
                <div class="text-2xl font-bold">{{ user?.name }}</div>
                <div class="text-lg font-medium text-secondary">{{ user?.email }}</div>
                <div class="flex items-center mt-2">
                  <div class="flex items-center justify-center w-3 h-3 rounded-full" 
                       [ngClass]="{'bg-green-500': user?.status === 'online', 'bg-amber-500': user?.status === 'away', 'bg-red-500': user?.status === 'busy', 'bg-gray-400': user?.status === 'not-visible'}"></div>
                  <div class="ml-2 text-sm font-medium capitalize">{{ user?.status }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tabs -->
          <mat-tab-group class="p-8">
            <!-- Personal Information Tab -->
            <mat-tab label="Personal Information">
              <div class="p-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <mat-form-field class="w-full">
                    <mat-label>Name</mat-label>
                    <input matInput [value]="user?.name" disabled>
                  </mat-form-field>
                  
                  <mat-form-field class="w-full">
                    <mat-label>Email</mat-label>
                    <input matInput [value]="user?.email" disabled>
                  </mat-form-field>
                </div>
              </div>
            </mat-tab>
            
            <!-- Security Tab -->
            <mat-tab label="Security">
              <div class="p-6">
                <div class="text-xl font-bold mb-6">Change Password</div>
                <div class="grid grid-cols-1 gap-6 max-w-md">
                  <mat-form-field class="w-full">
                    <mat-label>Current Password</mat-label>
                    <input matInput type="password">
                  </mat-form-field>
                  
                  <mat-form-field class="w-full">
                    <mat-label>New Password</mat-label>
                    <input matInput type="password">
                  </mat-form-field>
                  
                  <mat-form-field class="w-full">
                    <mat-label>Confirm Password</mat-label>
                    <input matInput type="password">
                  </mat-form-field>
                  
                  <div>
                    <button mat-flat-button color="primary">Update Password</button>
                  </div>
                </div>
              </div>
            </mat-tab>
            
            <!-- Preferences Tab -->
            <mat-tab label="Preferences">
              <div class="p-6">
                <div class="text-xl font-bold mb-6">Notification Settings</div>
                <!-- Add notification preferences here -->
              </div>
            </mat-tab>
          </mat-tab-group>
        </div>
      </div>
    </div>
  `,
  encapsulation: ViewEncapsulation.None
})
export class AdminProfileComponent implements OnInit, OnDestroy {
  user: User;
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(private _userService: UserService) {}

  ngOnInit(): void {
    // Subscribe to user changes
    this._userService.user$
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe((user: User) => {
        this.user = user;
      });
  }

  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }
}