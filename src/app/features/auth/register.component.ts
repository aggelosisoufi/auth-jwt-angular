import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { backendPasswordValidator } from '../../core/validators/password-strength.validator';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  msg = '';
  error = '';

  form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, backendPasswordValidator()]],
  });

  submit() {
    if (!this.form.valid) return;
    this.loading = true; this.msg = ''; this.error = '';

    this.auth.register(this.form.getRawValue()).subscribe({
      next: (resp) => {
        this.msg = resp.message;
        this.router.navigate(['/login']);
      },
      error: (err: unknown) => {
        this.error = this.auth.getAuthErrorMessage(err, 'Registration failed');
        this.loading = false;
      }
    });
  }
}
