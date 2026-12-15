# UI automation with Playwright: Swag Labs

A Playwright suite that automates the regression checks a manual tester would repeat on every release of an e-commerce flow: sign in, browse and sort the catalogue, build a cart, and place an order. It runs against [Swag Labs](https://www.saucedemo.com), the demo storefront Sauce Labs publishes for testing practice.

This repo continues the work in [manual-testing-portfolio](https://github.com/Gsj0/manual-testing-portfolio): the same storefront was tested by hand, seven defects were written up, and this suite automates the checks that should never regress plus three of those defects, encoded so the suite tells you when they are fixed.

**Last local run: 23 tests, 20 passing, 3 expected failures, 40.6s** on 13 December 2026 with Playwright 1.66.0 against Chrome.

## What is covered

| Area | File | Tests | What they prove |
| --- | --- | --- | --- |
| Login and access control | `tests/01-auth.spec.js` | 6 | A valid user gets in. A locked-out user and a wrong password are both refused with the exact message. An empty form is refused. The inventory page cannot be reached without a session. Logging out really ends the session. |
| Catalogue and sorting | `tests/02-catalog.spec.js` | 6 | Six products, each with a name, a formatted price and an image. Default order is A to Z. All three sort options reorder the grid, checked against the numbers and the names rather than the label. No cart badge before anything is added. |
| Cart | `tests/03-cart.spec.js` | 3 | Two products land in the cart at their catalogue prices with a badge of 2. Removing one leaves the other and updates the badge. The cart survives a reload. |
| Checkout | `tests/04-checkout.spec.js` | 5 | Each required field is enforced and named in the error. The summary totals add up: item sum = subtotal, tax = 8% of subtotal, total = subtotal + tax. A complete order reaches the confirmation page and empties the cart. |
| Known defects | `tests/05-known-defects.spec.js` | 3 | The three open defects below, written as tests that are expected to fail. |

### Why the sorting tests check values

A dropdown that says "Price (low to high)" is not evidence that the list is sorted. `02-catalog.spec.js` reads every price, converts it to a number and asserts the sequence is monotonic, and does the same for names on the Z to A option. This is the check that catches the `problem_user` defect where the label changes and the grid does not.

### Why the checkout totals test computes the numbers

The summary shows three figures. The test reads the item prices from the overview page, sums them, and checks subtotal, tax (8%) and total against that sum. A price list that is internally inconsistent fails here even when every individual element looks right.

## Known defects encoded in the suite

These tests use Playwright's `test.fail()`. The suite stays green while a defect is open. If the defect is fixed the test is reported as "expected to fail, but passed", which is the signal to delete the annotation and keep the assertion as a normal regression test.

| ID | Defect | Evidence | Test |
| --- | --- | --- | --- |
| BUG-005 | `problem_user` sorting does not reorder the grid | Selecting price low to high leaves the order at `$29.99, $9.99, $15.99, $49.99, $7.99, $15.99` | `05-known-defects.spec.js` |
| BUG-006 | `visual_user` catalogue price differs from the price charged | Backpack shows `$99.24` in the catalogue and `$29.99` in the cart | `05-known-defects.spec.js` |
| BUG-008 | An empty cart can be taken through checkout and ordered | Deep-linking to `checkout-step-one.html` with an empty cart renders the form, accepts it, shows a `$0.00` total and places the order | `05-known-defects.spec.js` |

BUG-005 and BUG-006 are the same defects reported from the manual session. BUG-008 was found while automating the checkout path: the cart page hides checkout when the cart is empty, but the checkout URL has no guard of its own.

## How to run it

```bash
npm ci
npx playwright install chromium   # skip if you already have Chrome; the config uses it locally
npm test
npm run report                    # opens the HTML report from the last run
```

By default the local run uses the installed Chrome (`channel: 'chrome'`). In CI it uses Playwright's own Chromium, so a clean machine only needs the browser install step.

Run a single file or a single test:

```bash
npx playwright test tests/04-checkout.spec.js
npx playwright test -g "totals add up"
```

## CI

`.github/workflows/playwright.yml` runs the suite on every push to `main`, on pull requests, on a nightly schedule and on demand. It installs Chromium, runs the tests, and uploads the HTML report and the JSON results as build artifacts. Traces and screenshots are kept on failure, so a red run can be opened and stepped through instead of guessed at.

## Design notes

- **Selectors are the app's own test attributes** (`data-test="..."`) wherever they exist, not CSS chains or visible text. Text changes with copy edits; test attributes are the contract.
- **Each test starts from a fresh browser context** and logs in through the form, so no test depends on state left by another. The only shared setup is the login helper.
- **No arbitrary waits except one.** BUG-005 needs a short pause because the grid re-renders after the sort event; everything else relies on Playwright's auto-waiting assertions.
- **Assertions are on values, not presence.** Prices are parsed to numbers, totals are recomputed, names are compared as sorted lists. "The element exists" is not a test result.

## Limits

- One browser (Chromium/Chrome). No Firefox or WebKit project yet, and no mobile viewport.
- No visual regression and no accessibility assertions; those are separate disciplines and are not faked here.
- The target is a demo app with deliberate defects. The suite proves the flow works for a standard user and that the known defects are still present, nothing more.
- The API layer behind the storefront is not tested here; the storefront has no public API.

## Links

- Repository: https://github.com/Gsj0/ui-testing-playwright
- Write-up: https://dev.to/usifz/what-automating-a-demo-storefront-taught-me-that-manual-testing-missed-3a45
- More writing: https://dev.to/usifz
- X: https://x.com/usifZcs
- Tags: #QA #TestAutomation #Playwright #JavaScript
