import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from 'app/core/user/user.types';
import { environment } from 'environments/environment';
import { map, Observable, ReplaySubject, tap } from 'rxjs';


@Injectable({providedIn: 'root'})
export class UserService
{
    private _httpClient = inject(HttpClient);
    private _user: ReplaySubject<User> = new ReplaySubject<User>(1);
    private _apiUrl = environment.apiUrl;

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Setter & getter for user
     *
     * @param value
     */
    set user(value: User)
    {
        // Store the value
        this._user.next(value);
    }

    get user$(): Observable<User>
    {
        return this._user.asObservable();
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Get the current admin profile data
     */
    getAdminProfile(): Observable<User> {
        console.log('Calling admin profile API:', `${this._apiUrl}/admin/profile`);
        
        return this._httpClient.get<any>(`${this._apiUrl}/admin/profile`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
            }
        }).pipe(
            map(response => {
                console.log('Admin profile API response:', response);
                
                // Extract the data from the nested structure
                const userData = response.data || {};
                console.log('User data extracted:', userData);
                
                // Map the backend response to match the expected User type
                const user: User = {
                    id: userData._id || userData.id || 'unknown',
                    name: this._formatAdminName(userData),
                    email: userData.email || 'undefined',
                    avatar: userData.photoProfil || null,
                    status: 'online'
                };
                
                console.log('Formatted user object:', user);
                this._user.next(user);
                return user;
            }),
        );
    }

    /**
     * Format admin name based on available fields in the response
     */
    private _formatAdminName(userData: any): string {
        console.log('Formatting admin name from response:', userData);
        console.log('Available fields:', Object.keys(userData));
        
        // Check for different possible field combinations
        if (userData.nom && userData.prenom) {
            console.log('Using nom and prenom');
            return `${userData.nom} ${userData.prenom}`;
        } else if (userData.firstName && userData.lastName) {
            console.log('Using firstName and lastName');
            return `${userData.lastName} ${userData.firstName}`;
        } else if (userData.lastname && userData.firstname) {
            console.log('Using lastname and firstname');
            return `${userData.lastname} ${userData.firstname}`;
        } else if (userData.name) {
            console.log('Using name');
            return userData.name;
        } else if (userData.fullName) {
            console.log('Using fullName');
            return userData.fullName;
        } else {
            // If no name fields are found, use email or a default
            console.log('No name fields found, using email or default');
            return userData.email ? userData.email.split('@')[0] : 'Admin User';
        }
    }

    /**
     * Update the user
     *
     * @param user
     */
    update(user: User): Observable<any>
    {
        return this._httpClient.patch<User>(`${this._apiUrl}/admin/profile`, {user}).pipe(
            map((response) =>
            {
                this._user.next(response);
            }),
        );
    }
}
