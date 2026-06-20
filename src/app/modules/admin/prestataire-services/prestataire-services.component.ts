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
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'environments/environment';

// Define interfaces for the data
export interface Prestataire {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse: string;
  photoProfil: string;
  status: string;
}

export interface Reservation {
  _id: string;
  userId: {
    _id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    adresse: string;
    photoProfil: string;
  };
  status: string;
  reservationDateTime: string;
  paymentStatus: string;
  price: number;
  finalPrice?: number;
  adresse: string;
  description: string;
}

export interface Service {
  _id: string;
  nom: string;
  description: string;
  prix: number;
  duree: number;
  category: any;
  subCategory: any;
  images: string[];
  reservationCounts: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  reservations: Reservation[];
}

@Component({
  selector: 'app-prestataire-services',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
    MatExpansionModule,
    MatChipsModule,
    MatBadgeModule
  ],
  templateUrl: './prestataire-services.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class PrestataireServicesComponent implements OnInit, OnDestroy {
  prestataires: Prestataire[] = [];
  selectedPrestataireId: string = null;
  services: Service[] = [];
  isLoading: boolean = false;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private _apiUrl = environment.apiUrl;

  constructor(private _httpClient: HttpClient) {}

  ngOnInit(): void {
    this.loadPrestataires();
  }

  loadPrestataires(): void {
    this.isLoading = true;
    this._httpClient.get<any>(`${this._apiUrl}/admin/prestataires`)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          if (Array.isArray(response)) {
            this.prestataires = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.prestataires = response.data;
          } else {
            console.error('Unexpected response format:', response);
            this.prestataires = [];
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading prestataires:', error);
          this.isLoading = false;
        }
      });
  }

  loadPrestataireServices(prestataireId: string): void {
    if (!prestataireId) return;
    
    this.isLoading = true;
    this.selectedPrestataireId = prestataireId;
    
    this._httpClient.get<any>(`${this._apiUrl}/admin/prestataires/${prestataireId}/services-with-reservations`)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log('API Response:', response); // Debug the response
          
          // Handle different response formats
          if (Array.isArray(response)) {
            this.services = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.services = response.data;
          } else if (response && typeof response === 'object') {
            // Try to extract services if it's a non-standard format
            const possibleServices = Object.values(response).find(val => Array.isArray(val));
            if (possibleServices && Array.isArray(possibleServices)) {
              this.services = possibleServices as Service[];
            } else {
              // If all else fails, try to convert the object to an array if it looks like a service
              this.services = (response.nom || response._id) ? [response as Service] : [];
            }
          } else {
            console.error('Unexpected response format for services:', response);
            this.services = [];
          }
          
          console.log('Processed services:', this.services); // Debug the processed data
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading prestataire services:', error);
          this.isLoading = false;
          this.services = [];
        }
      });
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'en attente': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100';
      case 'confirmé': return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100';
      case 'terminé': return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
      case 'annulé': return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
    }
  }

  getPaymentStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'payé': return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
      case 'en attente': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100';
      case 'remboursé': return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100';
      case 'annulé': return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
    }
  }

  cleanImageUrl(url: string): string {
    if (!url) return '';
    // Remove any localhost:3000 or similar prefixes if present
    return url.replace(/^https?:\/\/localhost:[0-9]+/, '');
  }

  // New helper methods for the enhanced UI
  getTotalServices(): number {
    return this.services?.length || 0;
  }

  getTotalReservations(): number {
    return this.services?.reduce((total, service) => 
      total + (service.reservations?.length || 0), 0) || 0;
  }

  getPendingReservations(): number {
    return this.services?.reduce((total, service) => 
      total + (service.reservations?.filter(r => 
        r.status?.toLowerCase() === 'en attente')?.length || 0), 0) || 0;
  }

  getTotalRevenue(): number {
    return this.services?.reduce((total, service) => 
      total + service.reservations?.reduce((serviceTotal, reservation) => 
        serviceTotal + (reservation.finalPrice || reservation.price || 0), 0) || 0, 0) || 0;
  }

  getInitials(firstName: string, lastName: string): string {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }


// Add these helper methods for debugging
getObjectKeys(obj: any): string[] {
  return obj ? Object.keys(obj) : [];
}

getPropertyValue(obj: any, key: string): string {
  if (!obj || obj[key] === undefined) return 'undefined';
  if (obj[key] === null) return 'null';
  if (typeof obj[key] === 'object') return '[Object]';
  return String(obj[key]);
}
}