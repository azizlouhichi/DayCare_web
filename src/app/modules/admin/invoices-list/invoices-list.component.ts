import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewEncapsulation, OnDestroy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'environments/environment';
import { InvoiceDetailsDialogComponent } from './invoice-details-dialog.component';

interface InvoiceDetails {
  heuresTravail: number;
  tarifHoraire: number;
  equipements: number;
  nombrePersonnel: number;
  coutPersonnel: number;
  additionalServices: any[];
}

interface Invoice {
  _id: string;
  numeroFacture?: string;
  numero?: string; // For backward compatibility
  dateCreation: string;
  montantHT?: number;
  tva?: number;
  montantTotal: number;
  status: string;
  datePaiement?: string;
  dateModification?: string;
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  serviceName?: string;
  details?: InvoiceDetails;
  userId: {
    _id: string;
    nom: string;
    prenom: string;
    email: string;
    adresse: string;
    telephone: string;
    photoProfil?: string;
  };
  prestataireId: {
    _id: string;
    nom: string;
    prenom: string;
    email: string;
    adresse: string;
    telephone: string;
    photoProfil?: string;
  };
  serviceId: {
    _id: string;
    name: string;
    description: string;
    price: number;
    images: string[];
  };
  reservationId: {
    _id: string;
    status: string;
    scheduledAt?: string;
  };
}

@Component({
  selector: 'app-invoices-list',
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
    MatDialogModule
  ],
  templateUrl: './invoices-list.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class InvoicesListComponent implements OnInit, OnDestroy {
  invoices: Invoice[] = [];
  isLoading: boolean = false;
  displayedColumns: string[] = ['numero', 'date', 'client', 'prestataire', 'service', 'reservation', 'montant', 'status', 'actions'];
  
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private _apiUrl = environment.apiUrl;

  constructor(
    private _httpClient: HttpClient,
    private _dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  loadInvoices(): void {
    this.isLoading = true;
    this._httpClient.get<Invoice[]>(`${this._apiUrl}/admin/factures-with-details`)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (invoices) => {
          this.invoices = invoices;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading invoices:', error);
          this.isLoading = false;
        }
      });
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

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  viewInvoiceDetails(invoice: Invoice): void {
    this._dialog.open(InvoiceDetailsDialogComponent, {
      width: '800px',
      data: invoice
    });
  }
}