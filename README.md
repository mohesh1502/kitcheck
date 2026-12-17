# KitCheck

[Open the workshop planner](https://mohesh1502.github.io/kitcheck/) or open index.html locally. The included synthetic brief describes a workshop for 17 students. Five groups share five pairs of scissors. Each student needs three sheets and each group needs another sheet. Fifty sheets leave a shortfall of six. Show evidence to trace each subtotal to its numbered request.

The browser runs a small TF-IDF nearest-example classifier over a fixed inventory. It uses similarity and a margin threshold to select a material or request clarification. A separate calculator rounds up group counts, aggregates quantities by item and compares them with stock. When stock is low, the planner searches for the largest feasible group without changing fixed requests or sharing ratios. The review step blocks export on unresolved requests. Everything stays in the browser. Similarity scores are not probabilities. This planner expects simple English quantities and does not place orders.

Choose Try ambiguity, check supplies, then change “some glue” to “3 glue sticks” and check again to enable a JSON export. Run `node --test planner.test.cjs` to verify the client logic. The separate Python reference calculator accepts structured input via `python -B kitcheck.py` and has tests via `python -B -m unittest`. Neon High assisted with the test brief and Codex wrote this implementation.
