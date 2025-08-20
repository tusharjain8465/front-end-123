import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface PeriodData {
  label: string;  // day, date, or month
  sale: number;
  profit: number;
}

@Component({
  selector: 'app-sales-dashboard',
  templateUrl: './sales-dashboard.component.html',
  styleUrls: ['./sales-dashboard.component.css']
})
export class SalesDashboardComponent implements OnInit {
  currentPeriod: 'today' | 'week' | 'month' = 'today';
    private baseUrl = environment.apiBaseUrl;
  

  averageSale = 0;
  averageProfit = 0;
  highestSale = 0;
  highestProfit = 0;

  periodData: PeriodData[] = [];

  totalSale = 0;
  totalProfit = 0;

  private apiUrl =  `${this.baseUrl}/api/sales/graph-data`;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchDataFromApi();
  }

  onPeriodChange(period: 'today' | 'week' | 'month') {
    this.currentPeriod = period;
    this.fetchDataFromApi();
  }

  fetchDataFromApi() {
    this.http.get<any>(`${this.apiUrl}?period=${this.currentPeriod}`).subscribe({
      next: (res) => {
        this.averageSale = res.averageSale;
        this.averageProfit = res.averageProfit;
        this.highestSale = res.highestSale;
        this.highestProfit = res.highestProfit;

        // Transform backend response to periodData for table
        this.periodData = res.labels.map((label: string, index: number) => ({
          label: label,
          sale: res.salesData[index] || 0,
          profit: res.profitData[index] || 0
        }));

        // Calculate total sale & profit
        this.totalSale = this.periodData.reduce((sum, item) => sum + item.sale, 0);
        this.totalProfit = this.periodData.reduce((sum, item) => sum + item.profit, 0);
      },
      error: (err) => {
        console.error('Error fetching sales data:', err);
      }
    });
  }
}
