import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { BackendPollerService } from './services/backend-poller.service';
import { environment } from 'src/environments/environment';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'front-end';

  constructor(private router: Router, private service: AuthService, private poller: BackendPollerService, private translate: TranslateService) {


    
    translate.addLangs(['en', 'hi', 'gu','ma','ur','pu']); // English, Hindi, Gujarati
    translate.setDefaultLang('en');        // default language
    translate.use('en');

    const browserLang = translate.getBrowserLang();
    translate.use(browserLang.match(/en|hi/) ? browserLang : 'en');
  }


  changeLanguage(lang: string) {
    this.translate.use(lang);
  }

  

  ngOnInit() {
    this.poller.startPolling(); // Starts global polling on app load
  }

  logout() {
    this.service.setLoggedIn(false);

    localStorage.removeItem('username');
    console.log("Is logged in?", !!localStorage.getItem('username')); // false after logout

    this.router.navigate(['/login']);
  }


  downloadBackup() {
    fetch(`${environment.apiBaseUrl}/api/pdf/backup`)
      .then(response => response.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'railway_backup.zip'; // Name of the downloaded file
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .catch(err => console.error('Backup failed:', err));
  }


}
