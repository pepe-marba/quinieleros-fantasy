import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HeroSection } from '../../components/hero-section/hero-section';
import { FeaturesGrid } from '../../components/features-grid/features-grid';
import { SocialProof } from '../../components/social-proof/social-proof';
import { CtaSection } from '../../components/cta-section/cta-section';
import { SkeletonLoader } from '../../components/skeleton-loader/skeleton-loader';

@Component({
  selector: 'app-landing',
  imports: [HeroSection, FeaturesGrid, SocialProof, CtaSection, SkeletonLoader],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Landing {}
