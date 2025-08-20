import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-supplier',
    templateUrl: './supplier.component.html',
    styleUrls: ['./supplier.component.css']
})
export class SupplierComponent {

    constructor(private router: Router) { }

    goTo(type: string) {
        if (type === 'add') {
            this.router.navigate(['/supplier/add']);
        } else if (type === 'in') {
            this.router.navigate(['/supplier/in-bill']);
        } else if (type === 'out') {
            this.router.navigate(['/supplier/out-bill']);
        } else if (type === 'all') {
            this.router.navigate(['/supplier/all-bill']);
        } else if (type === 'all-supplier') {
            this.router.navigate(['/supplier/all-supplier']);  // ✅ new case
        }
    }
}
