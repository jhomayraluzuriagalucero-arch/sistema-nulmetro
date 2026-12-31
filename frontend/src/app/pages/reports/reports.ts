
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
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

  unidades: any[] = [];
  totalGeneral = 0;
  totalUnidades = 0;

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
    if (!this.mes) {
      this.error = 'Selecciona un mes.';
      return;
    }

    this.cargando = true;
    this.error = '';
    this.mensaje = '';

    const params = new HttpParams().set('mes', this.mes);

    this.http.get<any>(this.api, { params }).subscribe({
      next: respuesta => {
        this.unidades = respuesta.unidades || [];
        this.totalGeneral = respuesta.totalGeneral || 0;
        this.totalUnidades = respuesta.totalUnidades || 0;

        this.cargando = false;

        if (this.unidades.length === 0) {
          this.mensaje = 'No existen carreras para el mes seleccionado.';
        }
      },
      error: err => {
        this.cargando = false;
        this.error =
          err.error?.message || 'No se pudo cargar el reporte.';
      }
    });
  }

  generarPDF(): void {
    if (!this.mes) {
      this.error = 'Selecciona un mes.';
      return;
    }

    this.cargando = true;
    this.error = '';
    this.mensaje = '';

    const params = new HttpParams().set('mes', this.mes);

    this.http.get<any>(this.api, { params }).subscribe({
      next: respuesta => {
        const unidades = respuesta.unidades || [];

        if (unidades.length === 0) {
          this.cargando = false;
          this.error = 'No existen datos para generar el PDF.';
          return;
        }

        this.descargarPDF(
          unidades,
          respuesta.totalGeneral || 0
        );
      },
      error: err => {
        this.cargando = false;
        this.error =
          err.error?.message || 'No se pudo generar el PDF.';
      }
    });
  }

  private descargarPDF(
    unidades: any[],
    totalGeneral: number
  ): void {

    const pdf = new jsPDF('landscape', 'mm', 'a4');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(17);

    pdf.text(
      'SISTEMA ADMINISTRATIVO NULMETRO',
      148,
      17,
      { align: 'center' }
    );

    pdf.setFontSize(14);

    pdf.text(
      'REPORTE DEL MES',
      148,
      27,
      { align: 'center' }
    );

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);

    pdf.text(`Mes: ${this.mes}`, 14, 38);
    pdf.text(`Total de unidades: ${unidades.length}`, 14, 44);

    const filas = unidades.map(item => [
      item.conductorNombre || 'Sin conductor',
      item.conductorApellido || '',
      String(item.unidad),
      String(item.totalCarreras)
    ]);

    filas.push([
      'TOTAL GENERAL',
      '',
      '',
      String(totalGeneral)
    ]);

    autoTable(pdf, {
      startY: 52,
      head: [[
        'Nombre del conductor',
        'Apellido del conductor',
        'Unidad',
        'Total carreras'
      ]],
      body: filas,
      theme: 'grid',
      styles: {
        fontSize: 10,
        cellPadding: 4,
        halign: 'center'
      },
      headStyles: {
        fillColor: [49, 91, 67],
        textColor: 255,
        fontStyle: 'bold'
      },
      didParseCell: data => {
        if (
          data.section === 'body' &&
          data.row.index === filas.length - 1
        ) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [225, 239, 230];
        }
      }
    });

    pdf.save(`reporte-mensual-nulmetro-${this.mes}.pdf`);

    this.cargando = false;
    this.mensaje = 'PDF generado correctamente.';
  }
}
