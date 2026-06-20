import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu'; // Add this import
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'environments/environment';

export interface UserData {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  adresse: string;
  telephone: string;
  photoProfil: string;
  choixRole: string;
  isVerified: boolean;
}

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule, 
    MatButtonModule, 
    MatIconModule, 
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatMenuModule // Add this to imports
  ],
  templateUrl: './users-list.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class UsersListComponent implements OnInit, OnDestroy {
  users: UserData[] = [];
  displayedColumns: string[] = ['nom', 'prenom', 'email', 'adresse', 'telephone', 'photoProfil', 'choixRole', 'isVerified', 'actions'];
  isLoading: boolean = true;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private _apiUrl = environment.apiUrl;

  constructor(private _httpClient: HttpClient) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  loadUsers(): void {
    this.isLoading = true;
    this._httpClient.get<any>(`${this._apiUrl}/users`)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log('Raw API response:', response);
          
          // Check if the response is an array or has a data property
          if (Array.isArray(response)) {
            this.users = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.users = response.data;
          } else {
            console.error('Unexpected response format:', response);
            this.users = [];
          }
          
          console.log('Processed users array:', this.users);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading users:', error);
          this.isLoading = false;
        }
      });
  }
}