import { Component, computed, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faArrowDown, faArrowRight, faArrowRightFromBracket, faBagShopping, faBars, faBasketShopping, faBoxOpen, faBullhorn,
  faCartPlus, faCheck, faCheckDouble, faChevronLeft, faChevronRight, faCircleUser, faClock, faComments, faFlag, faGear, faHouse, faLeaf, faLocationDot, faMagnifyingGlass,
  faMinus, faMoon, faPaperPlane, faPause, faPen, faPlay, faPlus, faReceipt, faSun, faTags, faTractor, faTrash, faTriangleExclamation,
  faTruck, faUsers, faWallet, faXmark,
} from '@fortawesome/free-solid-svg-icons';

const icons = {
  add: faPlus, alert: faTriangleExclamation, arrow: faArrowRight, back: faChevronLeft, basket: faBasketShopping, box: faBoxOpen,
  cart: faBagShopping, 'cart-add': faCartPlus, chat: faComments, check: faCheck, close: faXmark, edit: faPen, flag: faFlag,
  'check-double': faCheckDouble, clock: faClock, down: faArrowDown, forward: faChevronRight, user: faCircleUser,
  home: faHouse, leaf: faLeaf, megaphone: faBullhorn, menu: faBars, minus: faMinus, moon: faMoon, pause: faPause, pin: faLocationDot, play: faPlay,
  prices: faTags, receipt: faReceipt, search: faMagnifyingGlass, send: faPaperPlane, settings: faGear,
  'sign-out': faArrowRightFromBracket, sun: faSun, tractor: faTractor, trash: faTrash, truck: faTruck, users: faUsers, wallet: faWallet,
};
export type IconName = keyof typeof icons;

@Component({
  selector: 'app-icon',
  imports: [FaIconComponent],
  template: '<fa-icon [icon]="icon()" aria-hidden="true" />',
})
export class Icon {
  name = input.required<IconName>();
  protected icon = computed(() => icons[this.name()]);
}
