import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [FormsModule], 
  templateUrl: './login.component.html' ,
   
})
export class LoginComponent {
  email = '';
  password = '';

  constructor(private http: HttpClient, private router: Router) {
    console.log('LoginComponent initialized')
  }

  login() {
    
    console.log('Attempting login with', this.email, this.password);
    this.http.post<any>('http://161.35.220.69:1212/auth/login', {
      email: this.email,
      password: this.password
    }).subscribe(res => {
        
      localStorage.setItem('token', res.token);
            alert('Login clicked'+ res.role); 
      this.redirectByRole(res.role);
    });
  }
   sleep() {
  return new Promise(resolve => setTimeout(resolve, 3000));
}

   async redirectByRole(role: string) {
      console.log('User role:', role);
       await this.sleep(); 
    switch (role) {
      case 'ROLE_CLIENT':
        this.router.navigate(['/client']);
        break;
      case 'ROLE_ADMIN':
        this.router.navigate(['/admin']);
        break;
      case 'ROLE_AGENT':
        this.router.navigate(['/agent']);
        break;
      default:
        this.router.navigate(['/auth']);
    }
  }
}
