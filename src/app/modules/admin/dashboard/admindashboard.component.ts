import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'environments/environment';

// Import ApexCharts modules
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexNonAxisChartSeries,
  ApexAxisChartSeries,  // Add this import
  ApexResponsive,
  ApexChart,
  ApexFill,
  ApexDataLabels,
  ApexLegend,
  ApexStroke
} from 'ng-apexcharts';

// Create separate types for different chart types
export type PieChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  labels: any;
  fill: ApexFill;
  legend: ApexLegend;
  dataLabels: ApexDataLabels;
  colors: string[];
  stroke: ApexStroke;
};

export type BarChartOptions = {
  series: ApexAxisChartSeries;  // This is the key difference
  chart: ApexChart;
  responsive: ApexResponsive[];
  labels: any;
  fill: ApexFill;
  legend: ApexLegend;
  dataLabels: ApexDataLabels;
  colors: string[];
  stroke: ApexStroke;
};

@Component({
    selector     : 'admindashboard',
    standalone   : true,
    imports      : [CommonModule, MatButtonModule, MatIconModule, NgApexchartsModule],
    templateUrl  : './admindashboard.component.html',
    encapsulation: ViewEncapsulation.None,
})
export class admindashboard implements OnInit, OnDestroy
{
    projectData: any = null;
    user: User;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    
    // Chart options
    public pieChartOptions: Partial<PieChartOptions>;
    public barChartOptions: Partial<BarChartOptions>;

    /**
     * Constructor
     */
    constructor(
        private _httpClient: HttpClient,
        private _userService: UserService
    )
    {
        // Initialize chart options with default values
        this.initChartOptions();
    }

    /**
     * Initialize chart options
     */
    private initChartOptions(): void {
        // Pie chart options
        this.pieChartOptions = {
            series: [0, 0, 0, 0],
            chart: {
                type: 'donut',
                height: 280
            },
            labels: ['Users', 'Prestataires', 'Services', 'Reservations'],
            colors: ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'],
            legend: {
                position: 'bottom'
            },
            dataLabels: {
                enabled: true,
                formatter: function(val) {
                    return typeof val === 'number' ? val.toFixed(1) + "%" : val + "%";
                }
            },
            stroke: {
                width: 0
            }
        };
        
        // Bar chart options for subscriptions
        this.barChartOptions = {
            series: [
                {
                    name: 'Subscription Amount',
                    data: [0]
                }
            ],
            chart: {
                type: 'bar',
                height: 280
            },
            colors: ['#14B8A6', '#8B5CF6', '#EC4899', '#F97316'],
            dataLabels: {
                enabled: false
            }
        };
    }

    /**
     * On init
     */
    ngOnInit(): void
    {
        // Use the dashboard-stats endpoint
        this._httpClient.get(`${environment.apiUrl}/admin/dashboard-stats`).subscribe((response) => {
            // Extract data from the nested response structure
            const data = (response as any).success ? (response as any).stats : response;
            console.log('Dashboard stats loaded:', data);
            
            // Transform the backend data to match the expected dashboard structure
            this.projectData = this.transformDashboardData(data);
            
            // Update chart data
            this.updateChartData(data);
        }, error => {
            console.error('Error loading dashboard stats:', error);
            // Provide fallback data if needed
            this.projectData = this.getFallbackProjectData();
        });
    
        this._userService.user$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((user: User) => {
                this.user = user;
                console.log('Admin profile loaded:', this.user);
            });
    }
    
    /**
     * Update chart data with actual values
     */
    private updateChartData(stats: any): void {
        // Update pie chart data
        if (this.pieChartOptions && this.pieChartOptions.series) {
            this.pieChartOptions.series = [
                stats.totalUsers || 0,
                stats.totalPrestataires || 0,
                stats.totalServices || 0,
                stats.totalReservations || 0
            ];
        }
        
        // Update bar chart for subscriptions
        if (stats.subscriptionsByType && typeof stats.subscriptionsByType === 'object') {
            const labels = [];
            const data = [];
            const colors = ['#14B8A6', '#8B5CF6', '#EC4899', '#F97316', '#3B82F6'];
            
            let colorIndex = 0;
            for (const [type, typeData] of Object.entries(stats.subscriptionsByType)) {
                labels.push(type);
                data.push((typeData as any).totalAmount || 0);
                colorIndex++;
            }
            
            if (this.barChartOptions) {
                this.barChartOptions.labels = labels;
                this.barChartOptions.series = [{
                    name: 'Subscription Amount',
                    data: data
                }];
                this.barChartOptions.colors = colors.slice(0, labels.length);
            }
        }
    }
    
    // Transform the backend data to match the expected dashboard structure
    private transformDashboardData(stats: any): any {
        // Create subscription type entries for the budget details
        const subscriptionRows = [];
        
        // Check if subscriptionsByType exists and is an object
        if (stats.subscriptionsByType && typeof stats.subscriptionsByType === 'object') {
            // Convert subscription types to budget rows
            for (const [type, data] of Object.entries(stats.subscriptionsByType)) {
                const typeData = data as any;
                subscriptionRows.push({
                    type: `${type} Subscriptions`,
                    total: typeData.totalAmount || 0,
                    expensesAmount: Math.floor((typeData.totalAmount || 0) * 0.7),
                    expensesPercentage: 70,
                    remainingAmount: Math.floor((typeData.totalAmount || 0) * 0.3),
                    remainingPercentage: 30,
                    count: typeData.count || 0
                });
            }
        }
        
        return {
            githubIssues: {
                overview: {
                    'this-week': {
                        'new-issues': stats.totalUsers || 0,
                        'closed-issues': stats.totalPrestataires || 0,
                        'fixed': stats.totalServices || 0,
                        'wont-fix': stats.totalReservations || 0
                    }
                }
            },
            taskDistribution: {
                overview: {
                    'this-week': {
                        'new': stats.totalUsers || 0,
                        'completed': stats.totalServices || 0
                    }
                }
            },
            teamMembers: [
                // Sample team member data
                {
                    name: 'Admin User',
                    title: 'Administrator',
                    avatar: 'assets/images/avatars/male-01.jpg'
                }
            ],
            schedule: {
                today: [
                    // Sample schedule data
                    {
                        title: 'System Overview',
                        time: 'Today, 10:30 AM',
                        location: 'Online Meeting'
                    },
                    {
                        title: 'Subscription Review',
                        time: 'Today, 2:00 PM',
                        location: 'Virtual Conference'
                    }
                ]
            },
            budgetDetails: {
                rows: [
                    // Removed Users, Prestataires, and Services rows
                    {
                        type: 'Total Subscriptions',
                        total: stats.totalSubscriptionAmount || 0,
                        expensesAmount: Math.floor((stats.totalSubscriptionAmount || 0) * 0.75),
                        expensesPercentage: 75,
                        remainingAmount: Math.floor((stats.totalSubscriptionAmount || 0) * 0.25),
                        remainingPercentage: 25
                    },
                    ...subscriptionRows // Add the subscription type rows
                ]
            },
            // Add a new section for subscription data
            subscriptionData: {
                totalAmount: stats.totalSubscriptionAmount || 0,
                byType: stats.subscriptionsByType || {}
            }
        };
    }
    
    // Add a fallback method to provide sample data if the API fails
    private getFallbackProjectData(): any {
        return {
            githubIssues: {
                overview: {
                    'this-week': {
                        'new-issues': 0,
                        'closed-issues': 0,
                        'fixed': 0,
                        'wont-fix': 0
                    }
                }
            },
            taskDistribution: {
                overview: {
                    'this-week': {
                        'new': 0,
                        'completed': 0
                    }
                }
            },
            teamMembers: [],
            schedule: {
                today: [] // Empty array for schedule events
            },
            budgetDetails: {
                rows: [] // Empty array for budget rows
            },
            subscriptionData: {
                totalAmount: 0,
                byType: {}
            }
        };
    }

    /**
     * On destroy
     */
    ngOnDestroy(): void
    {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }
}
