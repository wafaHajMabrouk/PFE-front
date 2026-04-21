import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router'; // <-- import RouterOutlet

@Component({
  selector: 'app-recruteur',
  standalone: true,
  imports: [CommonModule, RouterOutlet], // <-- add RouterOutlet here
  templateUrl: './recruteur.component.html',
  styleUrls: ['./recruteur.component.css']
})
export class RecruteurComponent {
}
