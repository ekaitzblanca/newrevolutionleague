import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SiteLanguageService } from '../../services/site-language.service';

@Component({
  selector: 'app-donations-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './donations-page.component.html',
  styleUrls: ['../info-page.css', './donations-page.component.css'],
})
export class DonationsPageComponent {
  private readonly siteLanguage = inject(SiteLanguageService);

  readonly copy = computed(() =>
    this.siteLanguage.language() === 'es'
      ? {
          title: 'Apoya nuestro proyecto',
          subtitle: 'Juntos podemos hacer crecer NRL',
          paragraphs: [
            'New Revolution League es una iniciativa independiente y participar en la liga es gratis.',
            'Si queréis contribuir al proyecto, podéis hacerlo con una donación voluntaria y sin compromiso.',
            'Las aportaciones ayudarán a mejorar los premios de la liga y a reconocer el esfuerzo de los equipos.',
          ],
          closing: 'Toda aportación, por pequeña que sea, suma.',
          qrTitle: 'Escanea para donar',
          qrInstructions: 'Abre la cámara de tu móvil y apunta al código QR.',
          qrAlt: 'Código QR para donar a New Revolution League',
          note: 'Donar no es un requisito para participar en la competición.',
        }
      : {
          title: 'Support our project',
          subtitle: 'Together, we can help NRL grow',
          paragraphs: [
            'New Revolution League is an independent initiative, and entering the league is free.',
            'If you would like to help, you can make a voluntary donation with no obligation.',
            'Contributions will help improve league prizes and recognize the teams’ efforts.',
          ],
          closing: 'Every contribution makes a difference, no matter how small.',
          qrTitle: 'Scan to donate',
          qrInstructions: 'Open your phone’s camera and point it at the QR code.',
          qrAlt: 'QR code to donate to New Revolution League',
          note: 'You do not need to donate to take part in the competition.',
        },
  );
}
