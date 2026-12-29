
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.html',
  styleUrl: './reports.scss',
})
export class Reports implements OnInit {
  private api = 'http://localhost:3001/api/reports/careers';

  mes = '';
  carreras: any[] = [];
  pagina = 1;
  limite = 10;
  total = 0;
  totalPaginas = 0;

  cargando = false;
  error = '';
  mensaje = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const hoy = new Date();
    this.mes = `${hoy.getFullYear()}-${String(
      hoy.getMonth() + 1
    ).padStart(2, '0')}`;

    this.generarReporte();
  }

  generarReporte(): void {
    this.pagina = 1;
    this.consultarReporte();
  }

  consultarReporte(): void {
    this.cargando = true;
    this.error = '';
    this.mensaje = '';

    const params = new HttpParams()
      .set('mes', this.mes)
      .set('pagina', this.pagina)
      .set('limite', this.limite);

    this.http.get<any>(this.api, { params }).subscribe({
      next: respuesta => {
        this.carreras = respuesta.carreras || [];
        this.total = respuesta.total || 0;
        this.totalPaginas = respuesta.totalPaginas || 0;
        this.cargando = false;

        if (this.total === 0) {
          this.mensaje = 'No existen carreras en el mes seleccionado.';
        }
      },
      error: err => {
        this.cargando = false;
        this.error = err.error?.message || 'No se pudo cargar el reporte.';
      }
    });
  }

  cambiarPagina(numero: number): void {
    if (numero < 1 || numero > this.totalPaginas) return;
    this.pagina = numero;
    this.consultarReporte();
  }

  cambiarLimite(): void {
    this.pagina = 1;
    this.consultarReporte();
  }

  nombreCliente(carrera: any): string {
    return `${carrera.cliente?.nombre || ''} ${carrera.cliente?.apellido || ''}`.trim();
  }

  nombreVehiculo(carrera: any): string {
    if (!carrera.vehiculo) return 'NO VEHÍCULO';
    return `${carrera.vehiculo.unidad} - ${carrera.vehiculo.placa}`;
  }

  generarPDF(): void {
    if (!this.mes) {
      this.error = 'Selecciona un mes.';
      return;
    }

    this.cargando = true;
    this.error = '';

    const primeraPagina = new HttpParams()
      .set('mes', this.mes)
      .set('pagina', 1)
      .set('limite', 100);

    this.http.get<any>(this.api, { params: primeraPagina }).subscribe({
      next: respuesta => {
        const totalPaginasPDF = respuesta.totalPaginas || 1;

        const solicitudes = [];

        for (let p = 2; p <= totalPaginasPDF; p++) {
          const params = new HttpParams()
            .set('mes', this.mes)
            .set('pagina', p)
            .set('limite', 100);

          solicitudes.push(
            this.http.get<any>(this.api, { params })
          );
        }

        if (solicitudes.length === 0) {
          this.descargarPDF(respuesta.carreras || []);
          return;
        }

        forkJoin(solicitudes).subscribe({
          next: resultados => {
            const todas = [
              ...(respuesta.carreras || []),
              ...resultados.flatMap(r => r.carreras || [])
            ];

            this.descargarPDF(todas);
          },
          error: () => {
            this.cargando = false;
            this.error = 'No se pudieron obtener todos los registros.';
          }
        });
      },
      error: err => {
        this.cargando = false;
        this.error = err.error?.message || 'No se pudo preparar el PDF.';
      }
    });
  }

  private descargarPDF(registros: any[]): void {
    const pdf = new jsPDF('landscape', 'mm', 'a4');

    pdf.setFontSize(17);
    pdf.text('SISTEMA ADMINISTRATIVO NULMETRO', 14, 17);

    pdf.setFontSize(13);
    pdf.text('REPORTE DE CARRERAS', 14, 26);

    pdf.setFontSize(10);
    pdf.text(`Mes: ${this.mes}`, 14, 34);
    pdf.text(`Total de carreras: ${registros.length}`, 14, 40);

    const filas = registros.map(carrera => [
      new Date(carrera.fecha).toLocaleString('es-EC'),
      this.nombreCliente(carrera),
      this.nombreVehiculo(carrera),
      carrera.estado || '',
      carrera.ubicacion || '',
      carrera.sector || '',
      Number(carrera.precio || 0).toFixed(2),
      '—'
    ]);

    autoTable(pdf, {
      startY: 46,
      head: [[
        'Fecha', 'Cliente', 'Vehículo', 'Estado',
        'Destino', 'Sector', 'Costo', 'Turno'
      ]],
      body: filas,
      theme: 'grid',
      styles: {
        fontSize: 8,
        cellPadding: 3
      },
      headStyles: {
        fillColor: [49, 91, 67],
        textColor: 255
      }
    });

    pdf.save(`reporte-carreras-${this.mes}.pdf`);
    this.cargando = false;
  }
}
