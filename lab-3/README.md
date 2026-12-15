# Lab 3 · DOM and event handling

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

Open each HTML file directly in a browser. These three pages work offline. Each has its own script and all three use the same stylesheet. No server or package installation is required for the exercises.

## Demonstration

| Open | Try | Expected result |
| --- | --- | --- |
| [quantity.html](quantity.html) | Press + twice and − twice | 1 → 2 → 3 → 2 → 1. The subtotal returns to €629.99 and the minus button becomes disabled. |
| [search.html](search.html) | Enter “ CasTLe ”, then “xyz”, then clear | Two castle sets, a no-results message, then all ten sets. |
| [email.html](email.html) | Type saad@ and finish with example.com | Red guidance changes to a green check. Clearing restores the prompt. |

## How the code works

- **DOM.** The browser turns HTML into objects. Each script uses querySelector to get the element it needs. The defer attribute lets HTML finish parsing before the script runs.
- **Quantity.** The click handler sends +1 or −1 to the same function. Math.max keeps count at one or above. Disabling the minus button communicates that limit. Prices are multiplied as integer cents and converted to euros for display.
- **Search.** The input event fires on typing, pasting and clearing. trim removes surrounding spaces. Lowercasing both strings makes includes case-insensitive. filter returns a new array so clearing the input can show the original list. replaceChildren prevents duplicate rows.
- **Email.** The anchors ^ and $ check the entire string. The first group accepts parts of the name separated by single dots. The @ separates the name and domain. The domain allows subdomains, followed by a literal dot and at least two letters. The i flag ignores case. test returns a Boolean. This classroom pattern checks common formats only. It cannot verify inbox ownership.
- **Feedback.** textContent writes plain text. role="status" lets assistive technology announce changes. aria-invalid communicates an error without relying on colour.

## Repeatable checks

From the lab-3 folder with Node installed, run `node tests/drills.cjs`. The test uses a small stand-in for the DOM to call the actual handlers. It checks 15 cases. Use the table above for browser and keyboard checks. Use Tab and Enter to operate the quantity buttons.
