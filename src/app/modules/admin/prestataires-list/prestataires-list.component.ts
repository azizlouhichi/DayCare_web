import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'environments/environment';

export interface PrestataireData {
  _id: string;  // Change from id to _id to match your API response
  nom: string;
  prenom: string;
  email: string;
  adresse: string;
  telephone: string;
  photoProfil: string;
  choixRole: string;
  isVerified: boolean;
  status?: string; // Added status field
  approvedBy?: string;
  approvalDate?: Date;
}

@Component({
  selector: 'app-prestataires-list',
  standalone: true,
  imports: [
    CommonModule, 
    MatButtonModule, 
    MatIconModule, 
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatMenuModule
  ],
  templateUrl: './prestataires-list.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class PrestatairesListComponent implements OnInit, OnDestroy {
  prestataires: PrestataireData[] = [];
  displayedColumns: string[] = ['nom', 'prenom', 'email', 'adresse', 'telephone', 'photoProfil', 'choixRole', 'status', 'isVerified', 'actions'];
  isLoading: boolean = true;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private _apiUrl = environment.apiUrl;

  constructor(private _httpClient: HttpClient) {}

  ngOnInit(): void {
    this.loadPrestataires();
  }

  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  loadPrestataires(): void {
    this.isLoading = true;
    this._httpClient.get<any>(`${this._apiUrl}/admin/prestataires`)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log('Raw API response:', response);
          
          // Check if the response is an array or has a data property
          if (Array.isArray(response)) {
            this.prestataires = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.prestataires = response.data;
          } else {
            console.error('Unexpected response format:', response);
            this.prestataires = [];
          }
          
          console.log('Processed prestataires array:', this.prestataires);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading prestataires:', error);
          this.isLoading = false;
        }
      });
  }

  // Add method to approve or reject prestataire
  approvePrestataire(prestataireId: string, status: 'approved' | 'rejected'): void {
    this.isLoading = true;
    this._httpClient.patch<any>(`${this._apiUrl}/admin/prestataires/${prestataireId}/approve`, { status })
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log(`Prestataire ${status} successfully:`, response);
          // Reload the prestataires list to reflect the changes
          this.loadPrestataires();
        },
        error: (error) => {
          console.error(`Error ${status} prestataire:`, error);
          this.isLoading = false;
        }
      });
  }
}