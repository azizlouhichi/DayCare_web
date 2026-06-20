import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationService } from 'app/core/navigation/navigation.service';

@Component({
    selector   : 'app-root',
    templateUrl: './app.component.html',
    styleUrls  : ['./app.component.scss'],
    standalone : true,
    imports    : [RouterOutlet],
})

export class AppComponent implements OnInit
{
    /**
     * Constructor
     */
    constructor(
        private _navigationService: NavigationService
    )
    {}

    /**
     * On init
     */
    ngOnInit(): void
    {
        // Initialize navigation data
        this._navigationService.getNavigation().subscribe();
    }
}
