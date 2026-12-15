# Santa Express CI

Pull requests targeting `main` run `npm test` to check types, build the game and run Playwright in Chrome. The Pages artifact upload and deployment should both be skipped.

Pushes to `main` publish the tested build after these checks pass.
