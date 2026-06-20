import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { UserService } from 'app/core/user/user.service';
import { environment } from 'environments/environment';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';


@Injectable({providedIn: 'root'})
export class AuthService
{
    private _authenticated: boolean = false;
    private _httpClient = inject(HttpClient);
    private _userService = inject(UserService);
    private _apiUrl = environment.apiUrl;

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Setter & getter for access token
     */
    set accessToken(token: string)
    {
        localStorage.setItem('accessToken', token);
    }

    get accessToken(): string
    {
        return localStorage.getItem('accessToken') ?? '';
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Forgot password
     *
     * @param email
     */
    forgotPassword(email: string): Observable<any>
    {
        return this._httpClient.post('api/auth/forgot-password', email);
    }

    /**
     * Reset password
     *
     * @param password
     */
    resetPassword(password: string): Observable<any>
    {
        return this._httpClient.post('api/auth/reset-password', password);
    }

    /**
     * Sign in
     *
     * @param credentials
     */
    signIn(credentials: { email: string; password: string }): Observable<any>
    {
        // Throw error, if the user is already logged in
        if ( this._authenticated )
        {
            return throwError(() => 'User is already logged in.');
        }

        // Map the password field to motDePasse to match backend expectations
        const backendCredentials = {
            email: credentials.email,
            motDePasse: credentials.password
        };

        console.log('Attempting login with:', backendCredentials);
        console.log('API URL:', `${this._apiUrl}/admin/login`);

        return this._httpClient.post(`${this._apiUrl}/admin/login`, backendCredentials).pipe(
            switchMap((response: any) => {
                console.log('Login response:', response);
                
                // Extract token
                const token = response.token;
                console.log('Token received:', token);
                
                // Store the access token in the local storage
                this.accessToken = token;
                console.log('Token stored in localStorage:', localStorage.getItem('accessToken'));
                
                // Set the authenticated flag to true
                this._authenticated = true;
                console.log('Authentication flag set to:', this._authenticated);
                
                // Extract user data if available
                const userData = response.data || {};
                
                // Store the user on the user service
                const user = {
                    id: userData._id || userData.id || 'unknown',
                    name: this._formatAdminName(userData),
                    email: credentials.email,
                    avatar: userData.photoProfil || null,
                    status: 'online'
                };
                
                this._userService.user = user;
                console.log('User stored in service:', user);
                
                // Fetch the complete admin profile after login
                this._userService.getAdminProfile().subscribe(profileUser => {
                    console.log('Admin profile fetched after login:', profileUser);
                });
                
                // Return a new observable with the response
                return of(response);
            }),
            catchError((error) => {
                console.error('Login error:', error);
                console.error('Error details:', error.error);
                return throwError(error);
            })
        );
    }

    /**
     * Sign in using the access token
     */
    signInUsingToken(): Observable<any>
    {
        // Sign in using the token
        return this._httpClient.post(`${this._apiUrl}/admin/verify-token`, {
            token: this.accessToken,
        }).pipe(
            catchError(() => {
                // Return false
                return of(false);
            }),
            switchMap((response: any) =>
            {
                // Set the authenticated flag to true
                this._authenticated = true;

                // Store the user on the user service if available in response
                if (response.user) {
                    this._userService.user = response.user;
                }

                // Return true
                return of(true);
            }),
        );
    }

    /**
     * Sign out
     */
    signOut(): Observable<any>
    {
        // Remove the access token from the local storage
        localStorage.removeItem('accessToken');

        // Set the authenticated flag to false
        this._authenticated = false;

        // Return the observable
        return of(true);
    }

    /**
     * Sign up
     *
     * @param user
     */
    signUp(user: { name: string; email: string; password: string; company: string }): Observable<any>
    {
        return this._httpClient.post('api/auth/sign-up', user);
    }

    /**
     * Unlock session
     *
     * @param credentials
     */
    unlockSession(credentials: { email: string; password: string }): Observable<any>
    {
        return this._httpClient.post('api/auth/unlock-session', credentials);
    }

    /**
     * Check the authentication status
     */
    // Modify the check method to add more logging
    check(): Observable<boolean>
    {
        console.log('Auth check called, authenticated status:', this._authenticated);
        console.log('Token exists:', !!this.accessToken);
        
        // Check if the user is logged in
        if ( this._authenticated )
        {
            console.log('Already authenticated, returning true');
            return of(true);
        }
    
        // Check the access token availability
        if ( !this.accessToken )
        {
            console.log('No access token, returning false');
            return of(false);
        }
    
        // Check the access token expire date
        if ( AuthUtils.isTokenExpired(this.accessToken) )
        {
            console.log('Token expired, returning false');
            return of(false);
        }
    
        console.log('Token valid, setting authenticated to true');
        // Instead of making another API call, just set authenticated to true
        this._authenticated = true;
        return of(true);
    }

    /**
     * Format admin name based on available fields in the response
     */
    private _formatAdminName(response: any): string {
        console.log('Auth service formatting admin name from response:', response);
        
        // Check for different possible field combinations
        if (response.nom && response.prenom) {
            return `${response.nom} ${response.prenom}`;
        } else if (response.firstName && response.lastName) {
            return `${response.lastName} ${response.firstName}`;
        } else if (response.lastname && response.firstname) {
            return `${response.lastname} ${response.firstname}`;
        } else if (response.name) {
            return response.name;
        } else if (response.fullName) {
            return response.fullName;
        } else {
            // If no name fields are found, use email or a default
            return response.email ? response.email.split('@')[0] : 'Admin User';
        }
    }
}
