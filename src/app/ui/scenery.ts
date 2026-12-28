import { Component } from '@angular/core';

/** The farm at sunrise: the picture on the home page and beside the sign-in form. */
@Component({
  selector: 'app-scenery',
  template: `
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd27a" /><stop offset="1" stop-color="#fff0c9" /></linearGradient>
        <clipPath id="field"><path d="M0 395C180 335 420 350 800 420V600H0Z" /></clipPath>
      </defs>
      <rect width="800" height="600" fill="url(#sky)" />
      <circle cx="560" cy="215" r="86" fill="#fff8e4" />
      <path d="M0 300C140 235 250 255 370 285S640 215 800 265V600H0Z" fill="#a9cf8c" />
      <path d="M0 350C200 285 330 345 500 325S720 290 800 315V600H0Z" fill="#6bac5f" />
      <g fill="#2f7d45"><circle cx="690" cy="280" r="30" /></g>
      <g fill="#7a4a2a"><path d="M686 304h8v26h-8z" /></g>
      <g>
        <path d="M520 262l52-34 52 34v66H520Z" fill="#c8472f" /><path d="M572 228l52 34v66h-52Z" fill="#a63723" />
        <path d="M510 266l62-42 62 42-6 8-56-37-56 37Z" fill="#6d2417" /><path d="M556 288h32v40h-32z" fill="#fff0c9" />
      </g>
      <path d="M0 395C180 335 420 350 800 420V600H0Z" fill="#1f6b3a" />
      <g clip-path="url(#field)" fill="none" stroke="#3f9a52" stroke-width="13" stroke-linecap="round">
        <path d="M330 352C250 420 120 500-40 560" /><path d="M365 354C320 430 230 530 120 620" /><path d="M400 357C390 440 350 540 300 620" />
        <path d="M435 361C460 440 480 540 490 620" /><path d="M470 366C540 440 620 530 690 620" /><path d="M505 372C620 430 740 500 860 570" />
      </g>
      <g>
        <path d="M588 520h164l-18 76H606Z" fill="#d9943f" /><path d="M670 520h82l-18 76h-64Z" fill="#bd7a2b" /><path d="M580 508h180v18H580Z" fill="#eab161" />
        <g fill="#d8412c"><circle cx="616" cy="492" r="25" /><circle cx="664" cy="484" r="28" /><circle cx="714" cy="491" r="25" /></g>
        <g fill="#ef6a50"><circle cx="608" cy="484" r="8" /><circle cx="655" cy="474" r="9" /><circle cx="706" cy="483" r="8" /></g>
        <g fill="#1f6b3a"><path d="M616 470l-9-8 9 3 2-9 3 9 9-3-8 8Z" /><path d="M664 459l-9-8 9 3 2-9 3 9 9-3-8 8Z" /><path d="M714 469l-9-8 9 3 2-9 3 9 9-3-8 8Z" /></g>
        <path d="M580 508h180v18H580Z" fill="#eab161" />
      </g>
    </svg>`,
  styles: ':host { display: block; } svg { display: block; width: 100%; height: 100%; }',
})
export class Scenery {}
