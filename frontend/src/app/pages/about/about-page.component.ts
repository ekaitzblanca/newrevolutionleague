import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SiteLanguageService } from '../../services/site-language.service';

@Component({
  selector: 'app-about-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about-page.component.html',
  styleUrls: ['../info-page.css', './about-page.component.css'],
})
export class AboutPageComponent {
  private readonly siteLanguage = inject(SiteLanguageService);

  readonly copy = computed(() =>
    this.siteLanguage.language() === 'es'
      ? {
          title: 'Conócenos',
          identityTitle: '¿Quiénes somos?',
          identity: [
            'New Revolution League nace de la iniciativa de dos personas con un objetivo en común: mantener vivo e impulsar el ámbito competitivo de Rocket League en España.',
            'Este es nuestro primer proyecto como organización. Trabajamos en diferentes áreas, complementando nuestras habilidades y dedicando nuestro tiempo y esfuerzo a construir una competición de calidad.',
          ],
          purposeTitle: 'Nuestro propósito',
          purpose: [
            'Queremos ofrecer a la comunidad española de Rocket League un espacio competitivo, organizado y accesible, donde los equipos puedan demostrar su nivel, disfrutar de la competición y seguir creciendo.',
            'Nuestra intención es contribuir al crecimiento de la comunidad, fomentar la participación y construir un proyecto basado en el respeto, el compromiso y la pasión por el juego.',
            'Sabemos que estamos dando nuestros primeros pasos, pero queremos crecer junto a vosotros y hacer de New Revolution League un punto de encuentro para la comunidad competitiva española.',
          ],
        }
      : {
          title: 'About us',
          identityTitle: 'Who are we?',
          identity: [
            'New Revolution League was started by two people with a shared goal: to keep the competitive Rocket League scene in Spain alive and help it grow.',
            'This is our first project as an organization. We take on different roles, combining our skills and putting our time and effort into building a high-quality competition.',
          ],
          purposeTitle: 'Our purpose',
          purpose: [
            'We want to give the Spanish Rocket League community an organized, accessible competitive space where teams can show what they can do, enjoy the competition and keep improving.',
            'We aim to help the community grow, encourage participation and build a project founded on respect, commitment and a passion for the game.',
            'We are just getting started, but we want to grow alongside you and make New Revolution League a meeting place for the Spanish competitive community.',
          ],
        },
  );
}
