
import { inject } from '@angular/core';
import { forkJoin } from 'rxjs';
import { NavigationService } from 'app/core/navigation/navigation.service';

export const initialDataResolver = () =>
{
    const _navigationService = inject(NavigationService);
    
    return forkJoin([
        _navigationService.getNavigation()
    ]);
};
