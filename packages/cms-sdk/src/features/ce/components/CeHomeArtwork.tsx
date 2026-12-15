import React from 'react';
import {usePalette} from '../../../theme/context';
import {SvgXml} from 'react-native-svg';

const illustration = `<svg viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClip">
      <rect width="720" height="290" rx="18" ry="18" />
    </clipPath>

    <!-- Soft Horizon Hills & City Silhouette -->
    <linearGradient id="hillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#dcd4fc" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#ebe5ff" stop-opacity="0.15" />
    </linearGradient>

    <!-- Cloud Fill -->
    <linearGradient id="cloudFill" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#d5cbfa" stop-opacity="0.7" />
      <stop offset="100%" stop-color="#e5dfff" stop-opacity="0.3" />
    </linearGradient>

    <!-- Ground Strip -->
    <linearGradient id="groundStrip" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#eae3ff" />
      <stop offset="100%" stop-color="#f7f5ff" />
    </linearGradient>

    <!-- Store Wall -->
    <linearGradient id="storeWall" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7f6be3" />
      <stop offset="100%" stop-color="#5340b5" />
    </linearGradient>

    <!-- Red Awning -->
    <linearGradient id="redAwning" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ff3b5c" />
      <stop offset="100%" stop-color="#d41e42" />
    </linearGradient>

    <!-- Pink Location Pin -->
    <linearGradient id="pinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ff2e63" />
      <stop offset="100%" stop-color="#d6184c" />
    </linearGradient>

    <!-- Scooter Body Purple -->
    <linearGradient id="scooterPurple" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5e3fd6" />
      <stop offset="100%" stop-color="#311a8c" />
    </linearGradient>

    <!-- Cash Box Purple -->
    <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5938cf" />
      <stop offset="100%" stop-color="#2e1885" />
    </linearGradient>

    <!-- Helmet Purple -->
    <linearGradient id="helmetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8b5cf6" />
      <stop offset="100%" stop-color="#4c28b8" />
    </linearGradient>

    <!-- Rider Orange Jacket -->
    <linearGradient id="jacketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff8c24" />
      <stop offset="100%" stop-color="#ea580c" />
    </linearGradient>

    <!-- Bank Navy/Indigo -->
    <linearGradient id="bankIndigo" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#392499" />
      <stop offset="100%" stop-color="#211269" />
    </linearGradient>


  </defs>

  <g clip-path="url(#cardClip)">




    <!-- ==================== BACKGROUND SILHOUETTES ==================== -->
    <!-- Soft Rolling Hills & Skyline -->
    <path d="M 0 245 L 0 185 Q 55 155 110 175 Q 175 95 255 150 Q 320 120 395 160 L 420 160 L 420 95 L 444 95 L 444 135 L 465 135 L 465 112 L 490 112 L 490 155 Q 550 75 635 120 Q 685 145 720 175 L 720 245 Z" fill="url(#hillGrad)" />

    <!-- Left Cloud -->
    <path d="M 165 76 C 158 76, 155 68, 161 63 C 165 59, 171 60, 174 62 C 178 48, 198 45, 207 55 C 213 52, 221 54, 224 60 C 232 60, 238 66, 237 73 C 236 76, 232 76, 226 76 Z" fill="url(#cloudFill)" />

    <!-- Right Cloud -->
    <path d="M 426 80 C 421 80, 419 74, 423 70 C 426 67, 430 68, 433 69 C 436 58, 452 56, 459 64 C 464 62, 470 64, 472 68 C 478 68, 483 73, 482 78 C 481 80, 478 80, 473 80 Z" fill="url(#cloudFill)" />

    <!-- Ground Base -->
    <rect x="0" y="242" width="720" height="48" fill="url(#groundStrip)" />
    <line x1="0" y1="242" x2="720" y2="242" stroke="#dcd3fc" stroke-width="1.5" />

    <!-- ==================== 1. LEFT STOREFRONT ==================== -->
    <g transform="translate(46, 148)">
      <!-- Store Base -->
      <rect x="0" y="88" width="98" height="8" rx="4" fill="#4633a3" />
      <!-- Store Wall -->
      <rect x="8" y="34" width="82" height="54" fill="url(#storeWall)" />

      <!-- Left Window -->
      <rect x="16" y="44" width="28" height="36" rx="2" fill="#2d1d7a" />
      <rect x="19" y="47" width="22" height="30" rx="1" fill="#c7d8ff" />
      <path d="M 19 77 L 26 62 L 32 70 L 36 64 L 41 77 Z" fill="#5e4bc2" opacity="0.7" />

      <!-- Right Window -->
      <rect x="54" y="44" width="28" height="36" rx="2" fill="#2d1d7a" />
      <rect x="57" y="47" width="22" height="30" rx="1" fill="#c7d8ff" />
      <path d="M 57 77 L 64 62 L 70 70 L 74 64 L 79 77 Z" fill="#5e4bc2" opacity="0.7" />

      <!-- Striped Awning Slant -->
      <polygon points="12,12 86,12 96,34 2,34" fill="#ffffff" />
      <polygon points="12,12 24,12 18,34 2,34" fill="url(#redAwning)" />
      <polygon points="37,12 49,12 49,34 34,34" fill="url(#redAwning)" />
      <polygon points="62,12 74,12 80,34 65,34" fill="url(#redAwning)" />
      <polygon points="82,12 86,12 96,34 88,34" fill="url(#redAwning)" />

      <!-- Scalloped Flaps -->
      <path d="M 2 34 L 18 34 L 18 38 A 8 7 0 0 1 2 38 Z" fill="url(#redAwning)" />
      <path d="M 18 34 L 34 34 L 34 38 A 8 7 0 0 1 18 38 Z" fill="#ffffff" />
      <path d="M 34 34 L 49 34 L 49 38 A 7.5 7 0 0 1 34 38 Z" fill="url(#redAwning)" />
      <path d="M 49 34 L 65 34 L 65 38 A 8 7 0 0 1 49 38 Z" fill="#ffffff" />
      <path d="M 65 34 L 80 34 L 80 38 A 7.5 7 0 0 1 65 38 Z" fill="url(#redAwning)" />
      <path d="M 80 34 L 96 34 L 96 38 A 8 7 0 0 1 80 38 Z" fill="#ffffff" />
    </g>

    <!-- ==================== ROUTE 1: STORE TO SCOOTER ==================== -->
    <g>
      <line x1="154" y1="234" x2="218" y2="234" stroke="#4f2ec9" stroke-width="2.5" stroke-dasharray="6,5" stroke-linecap="round" />
      <polyline points="212,229 220,234 212,239" fill="none" stroke="#4f2ec9" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />

      <circle cx="176" cy="234" r="8" fill="#ff2e63" opacity="0.25" />
      <circle cx="176" cy="234" r="4" fill="#ff2e63" />

      <!-- Pickup Pin -->
      <g transform="translate(176, 224)">
        <path d="M 0 0 C -8 -12, -16 -20, -16 -30 A 16 16 0 1 1 16 -30 C 16 -20, 8 -12, 0 0 Z" fill="url(#pinGrad)" />
        <circle cx="0" cy="-30" r="6" fill="#ffffff" />
      </g>
    </g>

    <!-- ==================== 2. CENTER RIDER & CASH PICKUP SCOOTER ==================== -->
    <g transform="translate(205, 76)">
      <!-- Ground Shadow Under Wheels -->
      <ellipse cx="145" cy="194" rx="115" ry="7" fill="#311a8c" opacity="0.14" />

      <!-- Rear Wheel -->
      <g transform="translate(65, 166)">
        <circle cx="0" cy="0" r="27" fill="#1e0f5c" />
        <circle cx="0" cy="0" r="18" fill="#4f35bd" />
        <circle cx="0" cy="0" r="12" fill="#e6e0ff" />
        <circle cx="0" cy="0" r="5" fill="#1e0f5c" />
      </g>

      <!-- Front Wheel -->
      <g transform="translate(212, 166)">
        <circle cx="0" cy="0" r="27" fill="#1e0f5c" />
        <circle cx="0" cy="0" r="18" fill="#4f35bd" />
        <circle cx="0" cy="0" r="12" fill="#e6e0ff" />
        <circle cx="0" cy="0" r="5" fill="#1e0f5c" />
      </g>

      <!-- Front Fork & Fender -->
      <path d="M 192 106 L 212 166" stroke="#3c21a8" stroke-width="9" stroke-linecap="round" />
      <path d="M 183 154 A 30 30 0 0 1 236 146 L 222 158 A 18 18 0 0 0 190 162 Z" fill="#4c2ec4" />

      <!-- Scooter Main Chassis & Rear Body -->
      <path d="M 38 148 Q 42 120 75 118 L 118 118 L 125 148 L 172 148 L 182 95 Q 196 92 204 106 L 194 162 Q 186 168 172 168 L 106 168 Q 96 168 92 156 L 44 156 Z" fill="url(#scooterPurple)" />

      <!-- Floorboard Accent -->
      <rect x="108" y="156" width="66" height="8" rx="4" fill="#221169" />

      <!-- Headlight Cowl -->
      <path d="M 184 82 L 204 82 Q 212 84 212 94 Q 212 104 202 106 L 182 104 Z" fill="#4c2ec4" />
      <ellipse cx="211" cy="94" rx="3" ry="8" fill="#dbeafe" />

      <!-- Seat -->
      <path d="M 80 112 Q 105 106 132 114 L 130 122 L 78 122 Z" fill="#1b0d54" />

      <!-- Rider Pants / Leg -->
      <path d="M 102 112 L 138 112 Q 148 112 148 124 L 146 154 L 134 154 L 134 128 L 98 128 Z" fill="#261475" />
      <!-- Rider Shoe -->
      <path d="M 132 152 L 154 152 Q 160 152 160 158 L 132 158 Z" fill="#140842" />

      <!-- Rider Backpack -->
      <rect x="86" y="64" width="22" height="44" rx="10" fill="url(#redAwning)" />
      <path d="M 96 64 Q 112 68 114 96" fill="none" stroke="#b91c1c" stroke-width="3" stroke-linecap="round" />

      <!-- Rider Torso (Orange Jacket) -->
      <path d="M 104 62 Q 124 58 134 74 L 136 114 L 100 114 Z" fill="url(#jacketGrad)" />

      <!-- Rider Arm & Hand -->
      <path d="M 122 72 L 152 94 L 184 94" fill="none" stroke="#ff8c24" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="186" cy="94" r="5" fill="#f7b292" />
      <!-- Handlebar Grip -->
      <rect x="178" y="90" width="12" height="6" rx="3" fill="#1b0d54" />

      <!-- Rider Head & Face -->
      <g transform="translate(132, 34)">
        <path d="M 4 -8 L 22 -8 Q 27 2 22 14 Q 14 20 4 16 Z" fill="#f7b292" />
        <circle cx="19" cy="1" r="1.8" fill="#2d1a6e" />
        <path d="M 17 8 Q 20 10 22 8" fill="none" stroke="#c97a5b" stroke-width="1.5" stroke-linecap="round" />
        <!-- Helmet Shell -->
        <path d="M -18 2 A 23 23 0 1 1 25 -6 L 14 -6 Q 8 -6 8 4 L 8 14 Q 16 14 23 14 Q 18 24 4 24 A 23 23 0 0 1 -18 2 Z" fill="url(#helmetGrad)" />
        <!-- Helmet Visor Trim -->
        <path d="M 11 -12 L 26 -7" stroke="#c4b5fd" stroke-width="2.5" stroke-linecap="round" />
        <!-- Ear Pivot -->
        <circle cx="2" cy="4" r="3.5" fill="#3b1d9e" />
      </g>

      <!-- CASH PICKUP Carrier Box -->
      <g transform="translate(4, 62)">
        <rect x="0" y="0" width="84" height="58" rx="6" fill="url(#boxGrad)" />
        <path d="M 0 12 L 84 12" stroke="#7c5ce6" stroke-width="2" />
        <rect x="2" y="2" width="80" height="8" rx="4" fill="#6b4ce0" opacity="0.55" />
        <text x="42" y="33" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="800" letter-spacing="0.8">CASH</text>
        <text x="42" y="48" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="800" letter-spacing="0.8">PICKUP</text>
      </g>
    </g>

    <!-- ==================== ROUTE 2: SCOOTER TO BANK ==================== -->
    <g>
      <line x1="432" y1="186" x2="546" y2="186" stroke="#311a8c" stroke-width="3" stroke-dasharray="8,6" stroke-linecap="round" />
      <polyline points="537,178 548,186 537,194" fill="none" stroke="#311a8c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />

      <circle cx="490" cy="186" r="6" fill="#ff2e63" />

      <!-- Destination Pin -->
      <g transform="translate(490, 174)">
        <path d="M 0 0 C -9 -14, -18 -23, -18 -34 A 18 18 0 1 1 18 -34 C 18 -23, 9 -14, 0 0 Z" fill="url(#pinGrad)" />
        <circle cx="0" cy="-34" r="7" fill="#ffffff" />
      </g>
    </g>

    <!-- ==================== 3. RIGHT BANK BUILDING ==================== -->
    <g transform="translate(558, 128)">
      <!-- Pediment -->
      <polygon points="58,0 116,34 0,34" fill="url(#bankIndigo)" />
      <polygon points="58,7 102,31 14,31" fill="#261578" stroke="#6249c9" stroke-width="1.2" />

      <!-- Architrave Banner -->
      <rect x="6" y="34" width="104" height="20" rx="2" fill="#2c1985" />
      <text x="58" y="48.5" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800" letter-spacing="1.4">BANK</text>

      <!-- Inner Back Wall -->
      <rect x="12" y="54" width="92" height="48" fill="#d8d0fa" />

      <!-- 5 Classical Pillars -->
      <g fill="url(#bankIndigo)">
        <rect x="14" y="54" width="9" height="48" rx="1" />
        <rect x="34" y="54" width="9" height="48" rx="1" />
        <rect x="53.5" y="54" width="9" height="48" rx="1" />
        <rect x="73" y="54" width="9" height="48" rx="1" />
        <rect x="93" y="54" width="9" height="48" rx="1" />
      </g>

      <!-- Pillar Flutes -->
      <g stroke="#6249c9" stroke-width="1" opacity="0.75">
        <line x1="18.5" y1="57" x2="18.5" y2="99" />
        <line x1="38.5" y1="57" x2="38.5" y2="99" />
        <line x1="58" y1="57" x2="58" y2="99" />
        <line x1="77.5" y1="57" x2="77.5" y2="99" />
        <line x1="97.5" y1="57" x2="97.5" y2="99" />
      </g>

      <!-- Stepped Foundation Base -->
      <rect x="6" y="102" width="104" height="6" rx="2" fill="#392499" />
      <rect x="0" y="108" width="116" height="7" rx="3" fill="#211269" />
    </g>
  </g>
<metadata><c2pa:manifest>AAAWgmp1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZcanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYTpkNGQyNTk2Zi0wYjgzLTQyYzAtOWYwOS1hOTRkZTI5NjJjOTIAAAADl2p1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALxqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaEqch4UOAqhz0MQvVZkVGFMAAABwY2JvcqNpZGM6Zm9ybWF0bWltYWdlL3N2Zyt4bWxqaW5zdGFuY2VJRHgseG1wOmlpZDpiMDVlNDhiYy03YmNiLTQ3NzMtYmY3Mi03NWQ4Y2JkYzcyM2VscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNoe4t2ZeAkbVQgm1XQCbcANAAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggGMiyGRqXQ+ypsuUh1+PbP3PQ2ToQehv2N4zPIUDJox+kZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaOzk1pGb+iR9s57SxY4hmWMAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIBXuxV7WsjvywO8rCPHRcBDgqrRxvXWaKHsCNA0sDvkyZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GTT3Zmxlbmd0aBkeBAAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmQ0ZDI1OTZmLTBiODMtNDJjMC05ZjA5LWE5NGRlMjk2MmM5Mi9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOmE2MjQyNzVhLWM4OGUtNDQ0Zi05ZjU0LWM3M2VjY2Y4MzQ4OXJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCAYyLIZGpdD7Kmy5SHX49s/c9DZOhB6G/Y3jM8hQMmjH6JjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFgg9EFQyTyknnUubpCU+jX26wBLL9Fa8+Qa2UiR/m7xYX+iY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggJ3gfSAUAAvS5AfawWg8SSwRizTZOVo1omJSUCz5k4YB0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQIPAvPZmWOLHZIG7MXoFaQSmb11dlUjFiu8Fj0HILv/l389tJw7sge1zSBRpQyOddhgXw8IH17Wx52w6A2KOYeA=</c2pa:manifest></metadata></svg>`;

function mix(from: string, to: string, weight: number) {
  return '#' + [1, 3, 5].map(i => {
    const start = parseInt(from.slice(i, i + 2), 16);
    const end = parseInt(to.slice(i, i + 2), 16);
    return Math.round(start + (end - start) * weight).toString(16).padStart(2, '0');
  }).join('');
}

export const CeHomeArtwork = React.memo(function CeHomeArtwork() {
  const p = usePalette();
  const xml = React.useMemo(() => illustration.replace(/#[0-9a-f]{6}/gi, color => {
    const red = parseInt(color.slice(1, 3), 16);
    const blue = parseInt(color.slice(5), 16);
    // Retint the original violet shades, retaining the warm jacket, pins and skin tones.
    if (blue <= red) return color;
    if (red > 180) return mix(p.background, p.accent, (255 - red) / 235);
    if (red < 85) return mix(p.primary, p.accent, (red - 20) / 65);
    return mix(p.accent, p.surface, (red - 85) / 150);
  }), [p.primary, p.accent, p.background, p.surface]);
  return <SvgXml xml={xml} width="100%" height="100%" />;
});
