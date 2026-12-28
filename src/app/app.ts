import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DialogOutlet } from './ui/dialogs';
import { ToastOutlet } from './ui/toasts';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DialogOutlet, ToastOutlet],
  template: '<router-outlet /><app-dialogs /><app-toasts />',
})
export class App {}
