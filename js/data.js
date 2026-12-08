// Project Heat Shield — numbers and settings.
// Every figure here is copied from the Phase 0 report (7 Dec 2026) or a checked source.
// Change a number here and it changes on screen. Nothing else needs editing.
window.HSD = {

  // 'report'   = headline exactly as printed in the Phase 0 report (2.38 °C, 31 pairs, 21–26 Nov)
  // 'measured' = only the 17 pairs in the field notebook (PFHS-14 v1.3, Pilot_Pairs, 24–26 Nov)
  // Press E during the presentation to switch.
  // Sarang's ruling, 8 Dec 2026: the screen shows the report headline (2.38 °C).
  evidence: 'report',

  report: { sunlit: '2.38', pairs: '31', days: '21, 22, 24, 25 and 26 November', midday: '2.56' },

  // Field notebook pairs: [plot, date, unsprayed time, [unsprayed T1..T3], [sprayed T1..T3]]
  pairs: [
    ['S-1', '24 Nov', '09:42', [27.8, 27.2, 27.9], [24.2, 24.3, 24.5]],
    ['S-2', '24 Nov', '10:52', [25.9, 25.7, 26.3], [24.4, 24.0, 23.9]],
    ['S-3', '25 Nov', '08:36', [23.1, 22.8, 22.6], [20.1, 18.8, 19.3]],
    ['S-1', '25 Nov', '09:36', [27.5, 27.3, 27.4], [24.4, 25.8, 25.1]],
    ['S-2', '25 Nov', '09:43', [27.4, 26.9, 27.8], [24.5, 24.7, 24.9]],
    ['S-3', '25 Nov', '12:22', [29.2, 29.3, 29.5], [27.3, 27.5, 27.2]],
    ['S-1', '25 Nov', '12:35', [33.6, 33.8, 32.8], [31.7, 31.5, 31.3]],
    ['S-2', '25 Nov', '12:38', [31.5, 31.6, 32.1], [27.7, 27.4, 27.5]],
    ['S-2', '25 Nov', '17:22', [22.8, 22.5, 21.9], [22.5, 22.1, 21.1]],
    ['S-1', '25 Nov', '17:31', [22.5, 22.1, 22.9], [21.7, 22.3, 21.9]],
    ['S-3', '25 Nov', '18:06', [22.4, 22.6, 21.8], [23.0, 23.1, 22.4]],
    ['S-1', '26 Nov', '09:20', [24.7, 24.9, 24.5], [24.0, 24.1, 23.7]],
    ['S-2', '26 Nov', '09:25', [24.1, 24.9, 24.0], [23.5, 23.6, 23.3]],
    ['S-3', '26 Nov', '13:10', [29.0, 29.5, 29.0], [28.4, 27.9, 27.7]],
    ['S-2', '26 Nov', '15:20', [31.5, 31.2, 31.5], [29.9, 29.3, 29.5]],
    ['S-1', '26 Nov', '15:30', [32.5, 31.9, 31.8], [30.1, 29.7, 29.8]],
    ['S-3', '26 Nov', '17:37', [19.9, 20.2, 19.7], [19.8, 20.0, 20.1]]
  ],

  plots: [
    { id: 'S-1', place: 'Gondri', crop: 'ज्वारी', lat: 18.3040053, lon: 76.6590501, img: 'plot_1' },
    { id: 'S-2', place: 'Gondri', crop: 'ज्वारी', lat: 18.3038359, lon: 76.6594383, img: 'plot_2' },
    { id: 'S-3', place: 'Lodga', crop: 'ज्वारी', lat: 18.2987441, lon: 76.6665506, img: 'plot_3' },
    { id: 'C-1', place: 'Shivani Bk.', crop: 'हरभरा', lat: 18.3296520, lon: 76.6846400, img: 'plot_4' }
  ],

  marathwada: ['Aurangabad', 'Jalna', 'Bid', 'Latur', 'Osmanabad', 'Nanded', 'Parbhani', 'Hingoli'],

  zones: ['South Konkan coastal', 'North Konkan coastal', 'Western Ghat', 'Sub-montane', 'Western Maharashtra plain',
    'Western Maharashtra scarcity', 'Central Maharashtra plateau', 'Central Vidarbha', 'Eastern Vidarbha'],

  // Scenario table for scene 7 (arithmetic from the report's per-acre figures; not in the report).
  scenario: [
    { pct: 5, acre: '₹795', gain: '−₹155 to +₹495', state: '₹571 crore' },
    { pct: 10, acre: '₹1,590', gain: '+₹640 to +₹1,290', state: '₹1,142 crore' },
    { pct: 20, acre: '₹3,180', gain: '+₹2,230 to +₹2,880', state: '₹2,284 crore' }
  ],

  video: 'assets/video/taran.mp4'
};
