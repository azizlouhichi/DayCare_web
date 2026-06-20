import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ReservationData } from '../reservations-list.component';

@Component({
  selector: 'app-reservation-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>Reservation Details</h2>
    <mat-dialog-content>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <h3 class="text-lg font-semibold mb-2">Basic Information</h3>
          <p><strong>Service:</strong> {{ data.serviceName }}</p>
          <p><strong>Date & Time:</strong> {{ data.reservationDateTime | date:'medium' }}</p>
          <p><strong>Status:</strong> <span [ngClass]="getStatusClass(data.status)">{{ data.status }}</span></p>
          <p><strong>Payment Status:</strong> <span [ngClass]="getPaymentStatusClass(data.paymentStatus)">{{ data.paymentStatus }}</span></p>
          <p><strong>Price:</strong> {{ data.price }} €</p>
          <p *ngIf="data.finalPrice"><strong>Final Price:</strong> {{ data.finalPrice }} €</p>
          <p><strong>Address:</strong> {{ data.adresse }}</p>
          <p><strong>Description:</strong> {{ data.description }}</p>
        </div>
        
        <div>
          <h3 class="text-lg font-semibold mb-2">User Information</h3>
          <div class="flex items-center mb-2">
            <img *ngIf="data.userId?.photoProfil" [src]="data.userId?.photoProfil" class="w-12 h-12 rounded-full mr-3" alt="User profile">
            <div>
              <p><strong>Name:</strong> {{ data.userId?.nom }} {{ data.userId?.prenom }}</p>
              <p><strong>Email:</strong> {{ data.userId?.email }}</p>
            </div>
          </div>
          
          <h3 class="text-lg font-semibold mb-2 mt-4">Provider Information</h3>
          <div class="flex items-center mb-2">
            <img *ngIf="data.prestataireId?.photoProfil" [src]="data.prestataireId?.photoProfil" class="w-12 h-12 rounded-full mr-3" alt="Provider profile">
            <div>
              <p><strong>Name:</strong> {{ data.prestataireId?.nom }} {{ data.prestataireId?.prenom }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div *ngIf="data.additionalServices && data.additionalServices.length > 0">
        <h3 class="text-lg font-semibold mb-2">Additional Services</h3>
        <div *ngFor="let service of data.additionalServices" class="mb-2 p-2 border rounded">
          <p><strong>{{ service.name }}</strong> - {{ service.price }} €</p>
          <p *ngIf="service.description">{{ service.description }}</p>
        </div>
      </div>
      
      <div *ngIf="data.images && data.images.length > 0" class="mt-4">
        <h3 class="text-lg font-semibold mb-2">Images</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div *ngFor="let image of data.images" class="overflow-hidden rounded-lg">
            <img [src]="cleanImageUrl(image)" class="w-full h-auto object-cover" alt="Reservation image">
          </div>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      max-height: 70vh;
      overflow-y: auto;
    }
  `]
})
export class ReservationDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ReservationDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ReservationData
  ) {}

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending':
      case 'en attente':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800';
      case 'confirmed':
      case 'confirmé':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800';
      case 'cancelled':
      case 'annulé':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800';
      case 'completed':
      case 'terminé':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800';
      default:
        return 'px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800';
    }
  }

  getPaymentStatusClass(status: string): string {
    switch (status) {
      case 'paid':
      case 'payé':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800';
      case 'pending':
      case 'en attente':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800';
      case 'failed':
      case 'échoué':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800';
      case 'non facturé':
        return 'px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800';
      default:
        return 'px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800';
    }
  }

  cleanImageUrl(url: string): string {
    // Remove any backticks or extra quotes from the URL
    return url.replace(/[`'"]/g, '').trim();
  }
}