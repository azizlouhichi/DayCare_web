import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'environments/environment';

// Define interfaces for the hierarchical data structure
export interface Provider {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse: string;
  photoProfil: string;
  status: string;
  availability: any;
}

export interface Service {
  _id: string;
  nom: string;
  description: string;
  prix: number;
  duree: number;
  prestataireId: Provider;
  category: any;
  subCategory: any;
  createdAt: string;
  images: string[]; // Add this field for service images
}

export interface ProviderWithServices {
  provider: Provider;
  services: Service[];
}

export interface SubCategory {
  _id: string;
  name: string;
  description: string;
  status: string;
  servicesByProvider: ProviderWithServices[];
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  status: string;
  subcategories: SubCategory[];
}

@Component({
  selector: 'app-categories-hierarchy',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatExpansionModule,
    MatCardModule,
    MatDividerModule,
    MatChipsModule,
    MatBadgeModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatMenuModule
  ],
  templateUrl: './categories-hierarchy.component.html',
  styleUrls: ['./categories-hierarchy.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CategoriesHierarchyComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  loading = false;
  error: string | null = null;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private _apiUrl = environment.apiUrl;

  constructor(private _httpClient: HttpClient) {}

  ngOnInit(): void {
    this.loadCategoriesHierarchy();
  }

  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  loadCategoriesHierarchy(): void {
    this.loading = true;
    this.error = null;

    this._httpClient.get<Category[]>(`${this._apiUrl}/admin/categories-with-providers`)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log('Categories hierarchy response:', response);
          this.categories = response;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading categories hierarchy:', error);
          this.error = 'Failed to load categories hierarchy. Please try again.';
          this.loading = false;
        }
      });
  }

  // Helper method to get status color class
  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'active':
      case 'actif':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'en attente':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
      case 'inactive':
      case 'inactif':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  // Clean image URL if needed
  cleanImageUrl(url: string): string {
    if (!url) return '';
    return url.replace(/[`'"]/g, '');
  }

  // Add methods to approve or reject categories and subcategories
  approveCategory(categoryId: string, status: 'approved' | 'rejected'): void {
    this.loading = true;
    this._httpClient.patch<any>(`${this._apiUrl}/admin/categories/${categoryId}/approve`, { status })
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log(`Category ${status} successfully:`, response);
          // Reload the categories hierarchy to reflect the changes
          this.loadCategoriesHierarchy();
        },
        error: (error) => {
          console.error(`Error ${status} category:`, error);
          this.loading = false;
        }
      });
  }

  approveSubCategory(subCategoryId: string, status: 'approved' | 'rejected'): void {
    this.loading = true;
    this._httpClient.patch<any>(`${this._apiUrl}/admin/subcategories/${subCategoryId}/approve`, { status })
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          console.log(`Subcategory ${status} successfully:`, response);
          // Reload the categories hierarchy to reflect the changes
          this.loadCategoriesHierarchy();
        },
        error: (error) => {
          console.error(`Error ${status} subcategory:`, error);
          this.loading = false;
        }
      });
  }
}