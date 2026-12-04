# Lab 5 implementation audit

- The initial guidance suggested locating a SwipeDeck repo. The local Lab 4 materials instead identify SwipeDeck as a separate homework and contain a short code contract. The Reels implementation uses the code contract for the interaction design.
- The example observer checked only isIntersecting. A threshold callback can fire on the way down while the video still intersects the viewport. The implementation also checks intersectionRatio so it pauses below 75%.
- The Forum repo stores its message schema in server/message-store.js. The Reel schema uses its own collection and the API follows the existing Express app and MongoDB startup pattern.
- The first browser run caught a missing JSX runtime configuration that the production build alone did not catch. Vite now uses the automatic JSX runtime. Both browser viewport checks passed on the rebuilt bundle.
