import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Navigation } from 'app/core/navigation/navigation.types';
import { Observable, ReplaySubject, tap, of } from 'rxjs';
import { environment } from 'environments/environment';

@Injectable({providedIn: 'root'})
export class NavigationService
{
    private _httpClient = inject(HttpClient);
    private _navigation: ReplaySubject<Navigation> = new ReplaySubject<Navigation>(1);
    private _apiUrl = environment.apiUrl;

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for navigation
     */
    get navigation$(): Observable<Navigation>
    {
        return this._navigation.asObservable();
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Get all navigation data
     */
    getNavigation(): Observable<Navigation>
    {
        // Create a default navigation structure if you don't have an API endpoint
        // Inside the getNavigation method, add this new item to each navigation array's children
        const defaultNavigation: Navigation = {
            compact: [
                {
                    id      : 'dashboards',
                    title   : 'Dashboards',
                    type    : 'group',
                    children: [
                        {
                            id   : 'admindashboard',
                            title: 'Admin Dashboard',
                            type : 'basic',
                            icon : 'heroicons_outline:home',
                            link : '/admindashboard'
                        },
                        {
                            id   : 'users-list',
                            title: 'Users List',
                            type : 'basic',
                            icon : 'heroicons_outline:users',
                            link : '/users-list'
                        },
                        {
                            id   : 'prestataires-list',
                            title: 'Prestataires List',
                            type : 'basic',
                            icon : 'heroicons_outline:user-group',
                            link : '/prestataires-list'
                        },
                        {
                            id   : 'reservations-list',
                            title: 'Reservations List',
                            type : 'basic',
                            icon : 'heroicons_outline:calendar',
                            link : '/reservations-list'
                        },
                        {
                            id   : 'categories-hierarchy',
                            title: 'Categories Hierarchy',
                            type : 'basic',
                            icon : 'heroicons_outline:squares-2x2',
                            link : '/categories-hierarchy'
                        },
                        {
                            id   : 'prestataire-services',
                            title: 'Prestataire Services',
                            type : 'basic',
                            icon : 'heroicons_outline:clipboard-document-list',
                            link : '/prestataire-services'
                        },
                        // In the default navigation array, add after prestataire-services:
                        {
                            id   : 'invoices-list',
                            title: 'Invoices',
                            type : 'basic',
                            icon : 'heroicons_outline:document-text',
                            link : '/invoices-list'
                        }
                        
                        // Also add the same item to the futuristic and horizontal navigation arrays
                    ]
                }
            ],
            default: [
                {
                    id      : 'dashboards',
                    title   : 'Dashboards',
                    type    : 'group',
                    children: [
                        {
                            id   : 'admindashboard',
                            title: 'Admin Dashboard',
                            type : 'basic',
                            icon : 'heroicons_outline:home',
                            link : '/admindashboard'
                        },
                        {
                            id   : 'users-list',
                            title: 'Users List',
                            type : 'basic',
                            icon : 'heroicons_outline:users',
                            link : '/users-list'
                        },
                        {
                            id   : 'prestataires-list',
                            title: 'Prestataires List',
                            type : 'basic',
                            icon : 'heroicons_outline:user-group',
                            link : '/prestataires-list'
                        },
                        {
                            id   : 'reservations-list',
                            title: 'Reservations List',
                            type : 'basic',
                            icon : 'heroicons_outline:calendar',
                            link : '/reservations-list'
                        },
                        {
                            id   : 'categories-hierarchy',
                            title: 'Categories Hierarchy',
                            type : 'basic',
                            icon : 'heroicons_outline:squares-2x2',
                            link : '/categories-hierarchy'
                        },
                        {
                            id   : 'prestataire-services',
                            title: 'Prestataire Services',
                            type : 'basic',
                            icon : 'heroicons_outline:clipboard-document-list',
                            link : '/prestataire-services'
                        },
                        {
                            id   : 'invoices-list',
                            title: 'Invoices',
                            type : 'basic',
                            icon : 'heroicons_outline:document-text',
                            link : '/invoices-list'
                        }
                    ]
                }
            ],
            futuristic: [
                {
                    id      : 'dashboards',
                    title   : 'Dashboards',
                    type    : 'group',
                    children: [
                        {
                            id   : 'admindashboard',
                            title: 'Admin Dashboard',
                            type : 'basic',
                            icon : 'heroicons_outline:home',
                            link : '/admindashboard'
                        },
                        {
                            id   : 'users-list',
                            title: 'Users List',
                            type : 'basic',
                            icon : 'heroicons_outline:users',
                            link : '/users-list'
                        },
                        {
                            id   : 'prestataires-list',
                            title: 'Prestataires List',
                            type : 'basic',
                            icon : 'heroicons_outline:user-group',
                            link : '/prestataires-list'
                        },
                        {
                            id   : 'reservations-list',
                            title: 'Reservations List',
                            type : 'basic',
                            icon : 'heroicons_outline:calendar',
                            link : '/reservations-list'
                        },
                        {
                            id   : 'categories-hierarchy',
                            title: 'Categories Hierarchy',
                            type : 'basic',
                            icon : 'heroicons_outline:squares-2x2',
                            link : '/categories-hierarchy'
                        },
                        {
                            id   : 'prestataire-services',
                            title: 'Prestataire Services',
                            type : 'basic',
                            icon : 'heroicons_outline:clipboard-document-list',
                            link : '/prestataire-services'
                        },
                        {
                            id   : 'invoices-list',
                            title: 'Invoices',
                            type : 'basic',
                            icon : 'heroicons_outline:document-text',
                            link : '/invoices-list'
                        }

                    ]
                }
            ],
            horizontal: [
                {
                    id      : 'dashboards',
                    title   : 'Dashboards',
                    type    : 'group',
                    children: [
                        {
                            id   : 'admindashboard',
                            title: 'Admin Dashboard',
                            type : 'basic',
                            icon : 'heroicons_outline:home',
                            link : '/admindashboard'
                        },
                        {
                            id   : 'users-list',
                            title: 'Users List',
                            type : 'basic',
                            icon : 'heroicons_outline:users',
                            link : '/users-list'
                        },
                        {
                            id   : 'prestataires-list',
                            title: 'Prestataires List',
                            type : 'basic',
                            icon : 'heroicons_outline:user-group',
                            link : '/prestataires-list'
                        },
                        {
                            id   : 'reservations-list',
                            title: 'Reservations List',
                            type : 'basic',
                            icon : 'heroicons_outline:calendar',
                            link : '/reservations-list'
                        },
                        {
                            id   : 'categories-hierarchy',
                            title: 'Categories Hierarchy',
                            type : 'basic',
                            icon : 'heroicons_outline:squares-2x2',
                            link : '/categories-hierarchy'
                        },
                        {
                            id   : 'prestataire-services',
                            title: 'Prestataire Services',
                            type : 'basic',
                            icon : 'heroicons_outline:clipboard-document-list',
                            link : '/prestataire-services'
                        },
                        {
                            id   : 'invoices-list',
                            title: 'Invoices',
                            type : 'basic',
                            icon : 'heroicons_outline:document-text',
                            link : '/invoices-list'
                        }
                    ]
                }
            ]
        };

        // Update the navigation
        this._navigation.next(defaultNavigation);

        // Return the observable
        return of(defaultNavigation);
    }
}
