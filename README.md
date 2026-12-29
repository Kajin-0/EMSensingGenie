# EM Sensing Genie

Photon Genie is a static, five-answer sensor finder. The browser selects the questions and scores the answers locally. No server-side database, account, tracking script, API key or runtime model is required.

## Run or deploy

Open `dist/index.html` locally or serve the contents of `dist/` on any static host. The downloadable CSV loads only on request.

Rebuild with Python 3 and run the tests with Node.js 22 or newer.

```sh
python3 compile.py
node test.cjs
node test-ui.cjs
python3 -m http.server 8080 --directory dist
```

## Catalog

- [Source catalog](source/Photon-Genie.csv) contains 631 hardware, series and research instrument entries. Each row has a reference. The band is the main application band and may cover only part of a device's response.
- [Model traits](source/traits.json) maps 367 identifiers to 2,863 typed values. Each model uses its catalog reference. Empty fields indicate unknown or inapplicable values. The original high-resolution genie artwork lives in the same directory.
- [Compiled CSV](dist/Photon-Genie.csv) joins both sources. Edit the source files and rebuild. Identifiers must be unique. Keep the reference aligned with every trait you add.
- [Model question definitions](dist/models.js) contain the display names and units. The three WebP files are compressed versions of the original generated portraits.

### Units

| Fields | Meaning |
|---|---|
| low, high, peak, filter, resolution | Response limits, peak, filter center and typical spectrometer FWHM in nm |
| width, height, diameter, tube | Active dimensions or tube diameter in mm |
| pitch | Pixel pitch in micrometers |
| horizontal, vertical, cells, pixels | Image dimensions in pixels, microcell count or spectrometer pixel count |
| fov, bits, channels, stages | Field of view in degrees, output bits, channel count, dynode stages |
| mhz, carrier | Typical cutoff in MHz and IR carrier in kHz |
| rise, transit, quench | Typical rise and transit times in ns, minimum quench time in ms |
| dark, leak, anode | Maximum dark counts per second, maximum dark current in pA and typical anode dark current after 30 minutes in nA |
| response, cap, breakdown | Typical responsivity in A/W at the specified wavelength, capacitance in pF and breakdown voltage in V |
| housing, package, window, cathode, electrode, cooling, view, agc, family | Categorical construction, operation and series labels |

Specifications may be measured at different wavelengths, temperatures, bias voltages and loads. Confirm conditions and compatibility in the linked technical documentation. The library includes historical hardware, series and scientific instruments. Inclusion does not imply availability, endorsement or suitability.

## How matching works

The family engine uses 104 regular questions plus one conditional band check across 81 groups. An equal prior per group avoids favoring a manufacturer with many package variants. Each definite answer adds or subtracts 1.56 from the log score. Tentative answers use half that weight. Don’t know carries zero weight. A question's selection priority is proportional to the product of the weight on each side of the split, adjusted to favor application questions.

The first guess requires at least four informative clues, positive support and 86% of normalized group weight. This is a heuristic threshold. It has no calibration against real customers.

Before committing to a group, the engine can ask an independent question if one answer carries a close decision. It also recalculates scores with one clue omitted at a time. A conflicting clue that suppresses a strong candidate can trigger a rephrased question. After 11 clues the engine can also simulate a reversal to select a follow-up. Only the user can change an answer. Each clue can be reviewed once, up to two per session. A negative answer about light followed by interest in heat gets an explicit infrared clarification. Uncertain searches pause after 20 group clues and every five thereafter, with links to plausible groups when available.

The second stage builds numeric thresholds and category questions from the known model traits. A definite mismatch removes the candidate from the shortlist. Probably and Probably not change rank without excluding a part. Missing values stay neutral. After seven model questions, the finder can show an example and offer additional questions. Model picks refer to the characterized subset. The waveguide path uses separate frequency intervals and retains overlapping models.

Keep going asks for more evidence. Try another model excludes a single example. Wrong guess excludes the group. Back restores the last state. Nothing is learned or transmitted across sessions.

## Regression coverage

Compared with ebdaf5d, the revised group finder produced the following results. Each error run flips one definite answer and then uses the catalog traits, including on rechecks. Counts include probes and rechecks. Runs stop at 25 prompts before model refinement.

| Scenario | Previous correct | Current correct | Previous mean prompts | Current mean prompts |
| --- | ---: | ---: | ---: | ---: |
| Consistent | 81/81 | 81/81 | 9.06 | 9.48 |
| Single error in first six distinct clues | 465/484 | 484/484 | 13.19 | 13.39 |
| Later errors shared by both versions | 147/233 | 198/233 | 16.06 | 14.52 |

The 17 early wrong guesses included four where only one catalog trait separated two groups. Before accepting a perfect match, the engine now checks close alternatives with at least 2% relative weight, at most four distinguishing traits and one contradicting answer. It prefers an unused distinguishing question. If no group fits all firm answers, it checks the clue whose removal restores the most groups, breaking ties by question order. For conflicting optical bands, a conditional question splits visible and UV from infrared and non-optical applications. This helps preserve the two-review limit. The original 86% threshold remains.

The later comparison matches by target group and flipped question from positions 7–15 in the baseline. Paths change with the engine. Across all 275 later errors in the current suite, 239 recovered, nine guessed incorrectly and 27 remained unresolved. The suite enforces mean prompt budgets of 9.5 for consistent answers and 13.5 for early mistakes. These are synthetic regression checks. They assume correct follow-ups and cannot establish performance with real users.

The baseline scoring tests without review using simulated consistent answers recovered 81 of 81 groups. Skipping every fourth answer recovered 70 of 81. Within known groups, 315 of 367 models reached a unique pick within seven questions and 52 remained unresolved. These are synthetic consistency checks using stored traits. They do not estimate real-world selection accuracy.

The tests also sweep 1,651 integer frequencies from 50 through 1,700 GHz, exercise missing values and tentative answers, and replay three fixed paths for two thermal arrays and a filtered InAsSb detector.

## Find by application

The default guide starts with the job and keeps the five-answer format. It ranks up to three relevant examples from 39 products and development boards in [guide.js](dist/guide.js). Each has a link, use case and practical limitation. The sensor library searches both collections. The CSV covers the technical catalog only.

Answers route the session to a task. Within a task, explicit constraints filter options and weighted preferences change the order. Tentative answers follow the corresponding branch and carry half weight in numerical comparisons. The order is a curated recommendation, with no probability, sales commission or live price data. Some tasks have only one suitable example. When a setup rules out the available options, the guide explains the conflict. The guide asks about physical constraints first. It enumerates yes/no completions of the remaining preferences and selects the question that reduces uncertainty about the leading product most. It can stop if the current pick wins at least 85% of those completions, rising to 96% after two or more uncertain clues. These fractions describe the decision rules only. Keep going requests another question where available. Try another approach revisits the job using concrete everyday examples while preserving setup preferences.

Identify a detector switches to the full technical finder. Both modes keep their own answers in memory until restart or page reload.

The application tests cover 27 specific scenarios, all binary paths including refinements, and skipped or tentative clues. The lightweight UI test uses a simulated DOM to check continuation, infrared correction, mode switching and undo. Hardware suitability still depends on actual site conditions.

### Additional reading

- [Raspberry Pi camera variants and infrared lighting](https://www.raspberrypi.com/products/camera-module-3/)
- [Reolink on window reflections at night](https://reolink.com/blog/security-cameras-through-behind-window-glass/)
- [FLIR on glass and thermal imaging](https://www.flir.com/discover/home-outdoor/can-thermal-imaging-see-through-walls/)
