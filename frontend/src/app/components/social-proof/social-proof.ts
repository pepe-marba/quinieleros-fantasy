import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Testimonial {
  name: string;
  role: string;
  content: string;
  rating: number;
}

@Component({
  selector: 'app-social-proof',
  imports: [CommonModule],
  templateUrl: './social-proof.html',
  styleUrl: './social-proof.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialProof {
  testimonials = signal<Testimonial[]>([
    {
      name: 'Carlos Mendoza',
      role: 'Campeón Liga 2025',
      content: 'La mejor plataforma de fantasy que he usado. Las estadísticas en tiempo real y el análisis de IA me ayudaron a ganar mi liga este año.',
      rating: 5
    },
    {
      name: 'Ana Rodríguez',
      role: 'Jugadora Destacada',
      content: 'Me encanta poder competir con mis amigos en ligas privadas. La interfaz es intuitiva y las notificaciones en vivo son perfectas.',
      rating: 5
    },
    {
      name: 'Miguel Torres',
      role: 'Top 100 Global',
      content: 'El mercado de transferencias es adictivo y estratégico. He mejorado mis habilidades de análisis gracias a las métricas detalladas.',
      rating: 5
    }
  ]);

  getStarArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < rating);
  }
}
