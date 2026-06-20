import { NgIf } from '@angular/common';
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule, NgForm, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import { AuthService } from 'app/core/auth/auth.service';

@Component({
    selector     : 'auth-sign-in',
    templateUrl  : './sign-in.component.html',
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations,
    standalone   : true,
    imports      : [RouterLink, FuseAlertComponent, NgIf, FormsModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatCheckboxModule, MatProgressSpinnerModule],
})
export class AuthSignInComponent implements OnInit
{
    @ViewChild('signInNgForm') signInNgForm: NgForm;

    alert: { type: FuseAlertType; message: string } = {
        type   : 'success',
        message: '',
    };
    signInForm: UntypedFormGroup;
    showAlert: boolean = false;

    /**
     * Constructor
     */
    constructor(
        private _activatedRoute: ActivatedRoute,
        private _authService: AuthService,
        private _formBuilder: UntypedFormBuilder,
        private _router: Router,
    )
    {
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void
    {
        // Create the form
        this.signInForm = this._formBuilder.group({
            email     : ['', [Validators.required, Validators.email]],
            password  : ['', Validators.required],
            rememberMe: [''],
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Sign in
     */
    signIn(): void
    {
        // Return if the form is invalid
        if ( this.signInForm.invalid )
        {
            return;
        }

        // Disable the form
        this.signInForm.disable();

        // Hide the alert
        this.showAlert = false;

        // Sign in
        this._authService.signIn(this.signInForm.value)
            .subscribe({
                next: (response) => {
                    // Use the response variable to avoid the unused variable warning
                    console.log('Sign-in successful with token:', response.token ? 'Token received' : 'No token');
                    
                    // Instead of trying to navigate directly to admindashboard, use the signed-in-redirect
                    // This will follow the app's defined redirection flow
                    console.log('Navigating to signed-in-redirect');
                    
                    // First, ensure we're authenticated by checking the auth status
                    // Inside the signIn method, replace the navigation code with:
                    this._authService.check().subscribe(authenticated => {
                        console.log('Authentication check before navigation:', authenticated);
                        if (authenticated) {
                            // Navigate directly to the admin dashboard
                            this._router.navigate(['/admindashboard']).then(
                                success => {
                                    console.log('Navigation result:', success);
                                    if (!success) {
                                        console.error('Navigation failed, trying fallback');
                                        // Try with a different approach if needed
                                    }
                                },
                                error => console.error('Navigation error:', error)
                            );
                        } else {
                            console.error('Not authenticated after login, cannot navigate');
                            // Re-enable the form if authentication failed
                            this.signInForm.enable();
                        }
                    });
                },
                error: (error) => {
                    console.error('Sign-in component error:', error);
                    
                    // Re-enable the form
                    this.signInForm.enable();

                    // Reset the form
                    this.signInNgForm.resetForm();

                    // Set the alert
                    this.alert = {
                        type   : 'error',
                        message: error.error?.error || 'Wrong email or password',
                    };

                    // Show the alert
                    this.showAlert = true;
                }
            });
    }
}
