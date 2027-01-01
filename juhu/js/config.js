/* Everything you may want to change without touching the rest of the app. */
(function (root, make) {
  var c = make();
  if (typeof module !== 'undefined' && module.exports) module.exports = c;
  root.JUHU_CONFIG = c;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  return {
    name: 'Juhu',
    minAge: 18,          // adults only
    freePerDay: 20,      // matches a free member can send each day
    proPrice: 15,        // euros
    proDays: 30,         // how long one payment lasts, no automatic renewal
    boostMinutes: 60,    // Pro: shown first for this long ...
    boostEveryDays: 7,   // ... once in this many days
    maxMessage: 500,
    guest: true,         // "Look around first" without signing up. Switch off before real people join.
    ink: '#24103F',      // text and dark areas
    colours: {           // every member picks one of these
      tomato: '#FF6A4D', orange: '#FF9A3D', sun: '#FFCB2E', lime: '#B9E34A',
      mint: '#35D39A', sky: '#45B9FF', lilac: '#B391FF', pink: '#FF86C8'
    }
  };
});
