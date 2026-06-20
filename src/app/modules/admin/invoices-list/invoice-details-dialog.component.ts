import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-invoice-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="p-6">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold">Invoice Details</h2>
          <p class="text-gray-500">Invoice #{{ invoice.numeroFacture || invoice.numero }}</p>
        </div>
        <button mat-icon-button (click)="close()" class="text-gray-500 hover:text-gray-700">
          <mat-icon [svgIcon]="'heroicons_outline:x-mark'"></mat-icon>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Invoice Information -->
        <div class="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
          <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Invoice Information</h3>
          <div class="space-y-3">
            <div class="flex justify-between"><span class="font-medium text-gray-600">Invoice #:</span> <span>{{ invoice.numeroFacture || invoice.numero }}</span></div>
            <div class="flex justify-between"><span class="font-medium text-gray-600">Date:</span> <span>{{ formatDate(invoice.dateCreation) }}</span></div>
            <div class="flex justify-between items-center">
              <span class="font-medium text-gray-600">Status:</span> 
              <span class="px-3 py-1 rounded-full text-xs font-medium shadow-sm" [ngClass]="getStatusClass(invoice.status)">
                {{ invoice.status }}
              </span>
            </div>
            <div *ngIf="invoice.datePaiement" class="flex justify-between"><span class="font-medium text-gray-600">Payment Date:</span> <span>{{ formatDate(invoice.datePaiement) }}</span></div>
            <div *ngIf="invoice.stripePaymentIntentId" class="flex justify-between"><span class="font-medium text-gray-600">Payment ID:</span> <span class="text-sm">{{ invoice.stripePaymentIntentId }}</span></div>
          </div>
        </div>

        <!-- Service Details -->
        <div class="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
          <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Service Information</h3>
          <div class="space-y-3">
            <div class="flex justify-between"><span class="font-medium text-gray-600">Service:</span> <span>{{ invoice.serviceId.name }}</span></div>
            <div><span class="font-medium text-gray-600">Description:</span> <p class="mt-1 text-sm text-gray-600">{{ invoice.serviceId.description }}</p></div>
            <div class="flex justify-between"><span class="font-medium text-gray-600">Base Price:</span> <span>{{ invoice.serviceId.price | currency }}</span></div>
            <div *ngIf="invoice.details?.heuresTravail" class="flex justify-between"><span class="font-medium text-gray-600">Hours Worked:</span> <span>{{ invoice.details.heuresTravail }}</span></div>
            <div *ngIf="invoice.details?.tarifHoraire" class="flex justify-between"><span class="font-medium text-gray-600">Hourly Rate:</span> <span>{{ invoice.details.tarifHoraire | currency }}</span></div>
          </div>
        </div>

        <!-- Client Information -->
        <div class="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
          <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Client Information</h3>
          <div class="flex items-start mb-4">
            <div class="flex-shrink-0 h-16 w-16 mr-4 rounded-full overflow-hidden border-2 border-white shadow">
              <img *ngIf="invoice.userId?.photoProfil" [src]="invoice.userId.photoProfil" alt="Client photo" class="h-full w-full object-cover">
              <div *ngIf="!invoice.userId?.photoProfil" class="h-full w-full bg-indigo-100 flex items-center justify-center text-indigo-500">
                <mat-icon [svgIcon]="'heroicons_outline:user-circle'"></mat-icon>
              </div>
            </div>
            <div>
              <div class="font-medium text-lg">{{ invoice.userId.nom }} {{ invoice.userId.prenom }}</div>
              <div class="text-gray-600">{{ invoice.userId.email }}</div>
              <div class="text-gray-600 text-sm">{{ invoice.userId.telephone }}</div>
            </div>
          </div>
          <div class="mt-2">
            <div><span class="font-medium text-gray-600">Address:</span> <p class="mt-1 text-sm text-gray-600">{{ invoice.userId.adresse }}</p></div>
          </div>
        </div>

        <!-- Provider Information -->
        <div class="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
          <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Provider Information</h3>
          <div class="flex items-start mb-4">
            <div class="flex-shrink-0 h-16 w-16 mr-4 rounded-full overflow-hidden border-2 border-white shadow">
              <img *ngIf="invoice.prestataireId?.photoProfil" [src]="invoice.prestataireId.photoProfil" alt="Provider photo" class="h-full w-full object-cover">
              <div *ngIf="!invoice.prestataireId?.photoProfil" class="h-full w-full bg-indigo-100 flex items-center justify-center text-indigo-500">
                <mat-icon [svgIcon]="'heroicons_outline:user-circle'"></mat-icon>
              </div>
            </div>
            <div>
              <div class="font-medium text-lg">{{ invoice.prestataireId.nom }} {{ invoice.prestataireId.prenom }}</div>
              <div class="text-gray-600">{{ invoice.prestataireId.email }}</div>
              <div class="text-gray-600 text-sm">{{ invoice.prestataireId.telephone }}</div>
            </div>
          </div>
          <div class="mt-2">
            <div><span class="font-medium text-gray-600">Address:</span> <p class="mt-1 text-sm text-gray-600">{{ invoice.prestataireId.adresse }}</p></div>
          </div>
        </div>

        <!-- Cost Breakdown -->
        <div class="bg-white p-5 rounded-lg shadow-sm border border-gray-100 col-span-1 md:col-span-2">
          <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Cost Breakdown</h3>
          <div class="space-y-3">
            <div *ngIf="invoice.montantHT" class="flex justify-between"><span class="font-medium text-gray-600">Subtotal:</span> <span>{{ invoice.montantHT | currency }}</span></div>
            <div *ngIf="invoice.tva" class="flex justify-between"><span class="font-medium text-gray-600">VAT ({{ invoice.tva * 100 }}%):</span> <span>{{ invoice.montantHT * invoice.tva | currency }}</span></div>
            <div *ngIf="invoice.details?.equipements" class="flex justify-between"><span class="font-medium text-gray-600">Equipment:</span> <span>{{ invoice.details.equipements | currency }}</span></div>
            <div *ngIf="invoice.details?.nombrePersonnel" class="flex justify-between"><span class="font-medium text-gray-600">Staff Count:</span> <span>{{ invoice.details.nombrePersonnel }}</span></div>
            <div *ngIf="invoice.details?.coutPersonnel" class="flex justify-between"><span class="font-medium text-gray-600">Staff Cost:</span> <span>{{ invoice.details.coutPersonnel | currency }}</span></div>
            <div class="flex justify-between text-lg font-bold mt-4 pt-3 border-t"><span>Total:</span> <span>{{ invoice.montantTotal | currency }}</span></div>
          </div>
        </div>
      </div>

      <div class="mt-6 flex justify-end space-x-3">
        <button mat-stroked-button (click)="close()">Close</button>
        <button mat-flat-button color="primary">
          <mat-icon [svgIcon]="'heroicons_outline:printer'" class="mr-2"></mat-icon>
          Print Invoice
        </button>
      </div>
    </div>
  `,
})
export class InvoiceDetailsDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public invoice: any,
    private dialogRef: MatDialogRef<InvoiceDetailsDialogComponent>
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'payée':
      case 'payé':
        return 'bg-green-500 text-white shadow-green-200';
      case 'pending':
      case 'en attente':
        return 'bg-amber-500 text-white shadow-amber-200';
      case 'cancelled':
      case 'annulé':
        return 'bg-red-500 text-white shadow-red-200';
      case 'terminé':
      case 'completed':
        return 'bg-blue-500 text-white shadow-blue-200';
      case 'processing':
      case 'en cours':
        return 'bg-purple-500 text-white shadow-purple-200';
      case 'refunded':
      case 'remboursé':
        return 'bg-indigo-500 text-white shadow-indigo-200';
      default:
        return 'bg-gray-500 text-white shadow-gray-200';
    }
  }
}