# FoodRescue AI

**Predict surplus. Rescue food. Connect the township.**

FoodRescue AI helps a small bakery estimate how much food will be left before closing time. The baker can then offer it at a lower price, and nearby residents can reserve it before it is thrown away.

Built by team **404 Not Found**, Universiti Teknologi MARA, for the Sime Darby Property University Hackathon 2026.

**Live demo:** ADD-YOUR-VERCEL-LINK-HERE

## How it works

1. The merchant saves the current stock, sales so far, date and time.
2. A trained decision tree estimates how many items will be left.
3. Fixed rules suggest a quantity and a discount.
4. The merchant approves and publishes the offer.
5. A resident reserves items and collects them before closing.
6. The impact page counts only the food that was collected.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/Zhar-dy/FoodRescue-AI.git
cd FoodRescue-AI
npm ci
npm run dev
```

Open http://localhost:3000 in your browser.

To run the production version:

```bash
npm run build
npm start
```

The trained model is already included, so you do not need a Python server, an API key or a paid AI service.

> **Note:** Use the same browser for the merchant and resident screens. Data is saved in that browser and is not shared between devices.

## Try the demo

1. On the Merchant page, reset the demo. It starts with 18 buns in stock, 72 sold, on 2026-10-22 at 19:30.
2. Save the inventory and open Predictions. It shows 8 more expected sales and 10 leftovers.
3. Publish the offer: 10 buns at RM6 each.
4. On the resident page, reserve 2 buns. 8 are still available.
5. Confirm the pickup. Stock becomes 16, with 2 items rescued and RM12 recovered.

Change the inputs to see the forecast change:

| Sales so far | Time | Expected sales | Leftovers |
|---|---|---|---|
| 72 | 19:30 | 8 | 10 |
| 100 | 19:30 | 7 | 11 |
| 72 | 20:30 | 2 | 16 |

New offers are switched off at 21:00. If the sales number is outside the training range, the app uses a labelled average-based estimate instead.

## Model results

| Method | Mean absolute error |
|---|---|
| Decision tree | **2.30 items** |
| Time-average baseline | 2.85 items |

- Trained on 150 synthetic days and tested on the 30 days after them.
- The data covers one bakery product, with 2,160 hourly records over 180 days.
- Settings were chosen using a separate, earlier validation period.
- **These results come from synthetic data. They do not show accuracy for a real shop.**

More detail: [ML guide](docs/ml-guide.md) and [model and evaluation](docs/prediction.md).

## Tests

```bash
npm test
npm run lint
```

`npm test` checks the forecast, confirms that the Python and TypeScript models give the same results, and runs the full flow from inventory to impact.

## Limitations

- The discount, timing and 82% sell-through figures are our assumptions, not learned from data.
- Half-hour sales are estimated from hourly synthetic records.
- The 600 m distance is only an example.
- Revenue means the value of collected offers. No real payment is made.
- Not included yet: accounts, payments, notifications, real location, food-safety checks, automatic retraining, and sharing data between devices.

## Built with

Next.js, React, TypeScript, Tailwind CSS and scikit-learn.

## Credits

- Interface based on the [Shadcn Dashboard](https://shadcndashboard.dev/) template.
- ChatGPT/Codex assisted with implementation, code review and fixes, documentation, and generating the synthetic demo data. Our team is responsible for reviewing, testing and presenting the work.

## License

MIT. See [LICENSE](LICENSE).
