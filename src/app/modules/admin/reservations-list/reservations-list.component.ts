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
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'environments/environment';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ReservationDetailsDialogComponent } from './reservation-details-dialog/reservation-details-dialog.component';

export interface ReservationData {
  _id: string;
  userId: {
    _id: string;
    nom: string;
    prenom: string;
    email: string;
    photoProfil?: string; // Add this for user profile photo
  };
  prestataireId: {
    _id: string;
    nom: string;
    prenom: string;
    photoProfil?: string; // Add this for provider profile photo
  };
  serviceId: {
    _id: string;
  };
  serviceName: string; // Add this field to match API response
  reservationDateTime: string; // This contains both date and time
  status: string;
  paymentStatus: string;
  description: string;
  adresse: string;
  price: number;
  images: string[]; // Array of image URLs
  additionalServices: Array<{
    name: string;
    description: string;
    price: number;
    _id: string;
  }>;
  createdAt: string;
  updatedAt: string;
  finalPrice?: number;
  workHours?: number;
  invoiceId?: string;
  invoicePreparation?: {
    details: {
      tarifHoraire: number;
      equipements: number;
      nombrePersonnel: number;
      coutPersonnel: number;
    };
    workHours: number;
    tva: number;
    tauxTVA: number;
    preparedAt: string;
    montantHT: number;
    montantTotal: number;
  };
}

@Component({
  selector: 'app-reservations-list',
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
    MatDialogModule // Add this
  ],
  templateUrl: './reservations-list.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class ReservationsListComponent implements OnInit, OnDestroy {
  reservations: ReservationData[] = [];
  displayedColumns: string[] = ['user', 'prestataire', 'service', 'date', 'heure', 'status', 'paymentStatus', 'actions'];
  isLoading: boolean = true;
  selectedUserId: string = '';
  users: any[] = [];
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private _apiUrl = environment.apiUrl;

  constructor(
    private _httpClient: HttpClient,
    private _dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadReservations();
  }

  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  loadUsers(): void {
    this._httpClient.get<any>(`${this._apiUrl}/users`)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          if (Array.isArray(response)) {
            this.users = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.users = response.data;
          } else {
            console.error('Unexpected response format:', response);
            this.users = [];
          }
        },
        error: (error) => {
          console.error('Error loading users:', error);
        }
      });
  }

  loadReservations(): void {
    this.isLoading = true;
    let url = `${this._apiUrl}/admin/reservations/filter`;
    
    // Add query parameters if a user is selected
    if (this.selectedUserId) {
      url += `?userId=${this.selectedUserId}`;
    }
  
    this._httpClient.get<any>(url)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log('Raw API response:', response);
          
          // Detailed logging of the first item
          if (Array.isArray(response) && response.length > 0) {
            console.log('First reservation structure:', JSON.stringify(response[0], null, 2));
          }
          
          // Check if the response is an array or has a data property
          if (Array.isArray(response)) {
            this.reservations = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.reservations = response.data;
          } else {
            console.error('Unexpected response format:', response);
            this.reservations = [];
          }
          
          console.log('Processed reservations array:', this.reservations);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading reservations:', error);
          this.isLoading = false;
        }
      });
  }

  onUserChange(): void {
    this.loadReservations();
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'pending':
      case 'en attente':
        return 'bg-amber-100 text-amber-800';
      case 'confirmed':
      case 'confirmé':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
      case 'annulé':
        return 'bg-red-100 text-red-800';
      case 'completed':
      case 'terminé':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getPaymentStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'payé':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'en attente':
        return 'bg-amber-100 text-amber-800';
      case 'failed':
      case 'échoué':
        return 'bg-red-100 text-red-800';
      case 'non facturé':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  // Add this method to open the dialog
  openDetailsDialog(reservation: ReservationData): void {
    this._dialog.open(ReservationDetailsDialogComponent, {
      width: '800px',
      data: reservation
    });
  }

  // Add this method to clean image URLs
  cleanImageUrl(url: string): string {
    if (!url) return '';
    // Remove any backticks or extra quotes from the URL
    return url.replace(/[`'"]/g, '').trim();
  }
}