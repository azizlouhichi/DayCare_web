import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { environment } from 'environments/environment';
import { catchError, Observable, throwError } from 'rxjs';

/**
 * Intercept
 *
 * @param req
 * @param next
 */
export const authInterceptor = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> =>
{
    const authService = inject(AuthService);

    // Clone the request object
    let newReq = req.clone();

    // Only add the Authorization header for requests to your real backend
    // Skip for other requests (like assets, etc.)
    if (req.url.includes(environment.apiUrl))
    {
        if (authService.accessToken && !AuthUtils.isTokenExpired(authService.accessToken))
        {
            newReq = req.clone({
                headers: req.headers
                    .set('Authorization', 'Bearer ' + authService.accessToken)
                    .set('Content-Type', 'application/json')
                    .set('Accept', 'application/json')
            });
        }
        else {
            newReq = req.clone({
                headers: req.headers
                    .set('Content-Type', 'application/json')
                    .set('Accept', 'application/json')
            });
        }
    }

    // Response
    return next(newReq).pipe(
        catchError((error) =>
        {
            console.error('HTTP error in interceptor:', error);
            console.error('Error status:', error.status);
            console.error('Error message:', error.message);
            
            // Catch "401 Unauthorized" responses
            if (error instanceof HttpErrorResponse && error.status === 401)
            {
                console.error('401 Unauthorized error detected, signing out');
                // Sign out
                authService.signOut();
            
                // Reload the app - commenting this out to prevent automatic reloads
                // location.reload();
                
                // Instead, we'll let the error propagate so it can be handled by the component
            }

            return throwError(error);
        }),
    );
};
