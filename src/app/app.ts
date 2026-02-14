import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CsrfService } from './core/csrf.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected title = 'auth-app';

  constructor(private auth: CsrfService) {}

  ngOnInit() {
    this.auth.initCsrf();
  }
}
