# Stephen's club carts, before and after drop 14

Stephen's team sent three real UMD club questions to ChatGPT with Tapped connected (P1 Leatherbacks, P2 Food Science, P3 XR Labs). `carts.json` turns each into a cart with every input filled in, so the verdicts depend only on Tapped's rules. Prices are illustrative.

`before-after.md` is the `plan_funding` output for each cart on the data before drop 14 (`lookup-room`, e7c6889) and after it. Before, the cart takes the category the old examples pointed to (a LiPo battery was a `hardware_parts` example, a laptop an `equipment` example); after, the drop 14 category.

What changed:

- **P1.** The LiPo battery went from green on SGA to red, quoting the SORC Finance Manual's ban on hazardous or regulated materials. The club's polycarbonate sheet is no longer sent to the Dingman E-Fund, which funds startups. Covered: $255 before, $180 after.
- **P2.** Milk and whipped cream now fail on SORC's perishables ban, a reason a later date would not fix. Everything still fails for Dec 7. Covered: $0 both.
- **P3.** The VR headsets went from green on SGA to grey, because SORC's manual lists computers as prohibited while its purchase page says they may be approved. Unity still fails. Covered: $1,497 before, $0 after.

Two lines now name Pitch Dingman instead of the fund with the useful reason. That is request 11 in `docs/requests.md`.

To rerun: copy the repo with the product branch's `server/` into a folder holding a `before/data/` copy of the old data, then `node scripts/club-carts.ts docs/evidence/club-carts-2026-12-06/carts.json`.
