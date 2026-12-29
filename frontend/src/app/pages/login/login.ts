
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  correo = '';
  password = '';
  mostrarPassword = false;
  cargando = false;
  error = '';

  private api = 'http://localhost:3001/api/auth/login';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  iniciarSesion() {

    this.error = '';

    if (!this.correo || !this.password) {
      this.error = 'Ingresa tu usuario y contraseña';
      return;
    }

    this.cargando = true;

    this.http.post<any>(this.api, {
      correo: this.correo,
      password: this.password
    }).subscribe({
      next: (respuesta) => {

        localStorage.setItem(
          'token',
          respuesta.access_token
        );

        if (respuesta.user) {
          localStorage.setItem(
            'usuario',
            JSON.stringify(respuesta.user)
          );
        }

        this.router.navigate(['/inicio']);
      },

      error: (err) => {
        this.error =
          err.error?.message ||
          'Usuario o contraseña incorrectos';

        this.cargando = false;
      }
    });
  }
}
