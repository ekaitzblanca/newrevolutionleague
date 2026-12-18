import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { leagueContact } from '../../league-contact';
import { SiteLanguageService } from '../../services/site-language.service';

@Component({
  selector: 'app-registrations-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './registrations-page.component.html',
  styleUrls: ['../info-page.css', './registrations-page.component.css'],
})
export class RegistrationsPageComponent {
  private readonly siteLanguage = inject(SiteLanguageService);

  readonly formUrl: string | null = null;
  readonly contact = leagueContact;

  readonly copy = computed(() =>
    this.siteLanguage.language() === 'es'
      ? {
          title: 'Inscripciones',
          introduction:
            'Para participar en la New Revolution League, deberéis completar el formulario de inscripción disponible en esta página.',
          requirements:
            'La inscripción deberá ser realizada por el mánager o responsable del equipo, siguiendo las indicaciones del formulario. Antes de iniciar el proceso, es imprescindible leer y aceptar el reglamento oficial de la competición.',
          form: 'Abrir formulario de inscripción',
          formUnavailable: 'El formulario de inscripción todavía no está disponible.',
          helpTitle: '¿Tienes alguna duda?',
          help:
            'Si tenéis alguna duda sobre el proceso de inscripción o el funcionamiento de la competición, podéis contactar con la organización a través de nuestro correo electrónico, mediante un mensaje directo en X (Twitter) o pidiendo un Tiquet en el canal correspondiente de nuestro servidor de discord.',
          closing: 'Estaremos encantados de ayudaros y os responderemos lo antes posible.',
          contactEmail: 'Correo electrónico',
        }
      : {
          title: 'Registration',
          introduction:
            'To take part in the New Revolution League, please complete the registration form on this page.',
          requirements:
            'The team manager or representative must register the team by following the instructions on the form. Before starting, you must read and accept the official competition rules.',
          form: 'Open registration form',
          formUnavailable: 'The registration form is not available yet.',
          helpTitle: 'Have a question?',
          help:
            'If you have questions about registration or how the competition works, you can contact the organizers by email, by direct message on X (Twitter), or by opening a ticket in the appropriate channel on our Discord server.',
          closing: 'We’ll be happy to help and will get back to you as soon as possible.',
          contactEmail: 'Email',
        },
  );
}
