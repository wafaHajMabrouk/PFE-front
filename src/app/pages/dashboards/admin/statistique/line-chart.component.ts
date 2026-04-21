import { Component, ElementRef, Input, OnDestroy, AfterViewInit, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-line-chart',
  standalone: true,
  template: `<canvas #chartCanvas class="w-full h-full" style="display: block;"></canvas>`
})
export class LineChartComponent implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('chartCanvas') canvas!: ElementRef<HTMLCanvasElement>;
  @Input() data: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };
  @Input() options: ChartConfiguration<'line'>['options'] = {};
  private chart: Chart | null = null;

  ngAfterViewInit(): void { this.renderChart(); }
  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['data'] || changes['options']) && this.canvas?.nativeElement) this.renderChart();
  }
  private renderChart(): void {
    if (!this.canvas?.nativeElement) return;
    if (!this.data?.labels?.length || !this.data?.datasets?.length) return;
    if (this.chart) this.chart.destroy();
    setTimeout(() => {
      this.chart = new Chart(this.canvas.nativeElement, { type: 'line', data: this.data, options: this.options });
    }, 50);
  }
  ngOnDestroy(): void { if (this.chart) this.chart.destroy(); }
}
