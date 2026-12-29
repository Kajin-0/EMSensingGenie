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

The family engine uses 104 regular questions, one conditional band check and 11 secondary questions across 81 groups. An equal prior per group avoids favoring a manufacturer with many package variants. Each definite answer adds or subtracts 1.56 from the log score. Tentative answers use half that weight. Don’t know carries zero weight. A question's selection priority is proportional to the product of the weight on each side of the split, adjusted to favor application questions.

The first guess requires at least four informative clues, positive support and 86% of normalized group weight. This is a heuristic threshold. It has no calibration against real customers.

Before committing to a group, the engine can ask an independent question if one answer carries a close decision. It also recalculates scores with one clue omitted at a time. A conflicting clue that suppresses a strong candidate can trigger a rephrased question. After 11 clues the engine can also simulate a reversal to select a follow-up. Only the user can change an answer. Each clue can be reviewed once, up to two per session. A negative answer about light followed by interest in heat gets an explicit infrared clarification. Uncertain searches pause after 20 group clues and every five thereafter, with links to plausible groups when available.

The second stage builds numeric thresholds and category questions from the known model traits. A definite mismatch removes the candidate from the shortlist. Probably and Probably not change rank without excluding a part. Missing values stay neutral. After seven model questions, the finder can show an example and offer additional questions. Model picks refer to the characterized subset. The waveguide path uses separate frequency intervals and retains overlapping models.

Keep going asks for more evidence. Try another model excludes a single example. Wrong guess excludes the group. Back restores the last state. Nothing is learned or transmitted across sessions.

## Regression coverage

The family finder uses up to two reviews. When firm answers conflict, it compares groups that disagree on exactly one unconfirmed clue. It prefers a fresh question when it separates those explanations at least as evenly as a recheck. For close alternatives it chooses a question separating the most competing weight. Groups differing by just one trait may require confirming that trait. A corrected, fully consistent match can stop at the original 86% threshold.

After two reviews with matching definite answers, the engine doubles the weight of the confirmed clues when the history is entirely definite. A changed or uncertain review disables this boost. After nine clues, up to three new questions can separate remaining groups with at most one mismatch. The finder keeps its 86% threshold.

Each synthetic error flips one answer and then follows catalog traits. The 25-prompt budget counts reviews and probes before model refinement. Comparison with 49458f2 follows.

| Scenario | Previous correct | Current correct | Previous mean prompts | Current mean prompts |
| --- | ---: | ---: | ---: | ---: |
| Consistent | 81/81 | 81/81 | 9.48 | 9.48 |
| Early mistake | 484/484 | 484/484 | 12.75 | 12.67 |
| Late mistake, frozen prefix from 18ada9a | 264/275 | 275/275 | 13.16 | 12.85 |
| Late mistake, fresh conversation | 262/271 | 271/271 | 13.19 | 12.91 |

These developer benchmarks assume accurate follow-ups. Repeated misunderstandings can reinforce an incorrect guess. This is not real-world accuracy or product validation.

To reproduce the fixed replay in a checkout with the baseline commit, run

```sh
git show 18ada9a0189da29559e2d84947836cc80ddb814a:dist/engine.js > previous-engine.cjs
node replay.cjs previous-engine.cjs
```

The baseline scoring tests without review using simulated consistent answers recovered 81 of 81 groups. Skipping every fourth answer recovered 70 of 81. Within known groups, 315 of 367 models reached a unique pick within seven questions and 52 remained unresolved. These are synthetic consistency checks using stored traits. They do not estimate real-world selection accuracy.

The tests also sweep 1,651 integer frequencies from 50 through 1,700 GHz, exercise missing values and tentative answers, and replay three fixed paths for two thermal arrays and a filtered InAsSb detector.

## Find by application

The default guide starts with the job and keeps the five-answer format. It ranks up to three relevant examples from 41 products and development boards in [guide.js](dist/guide.js). Each has a link, use case and practical limitation. The sensor library searches both collections. The CSV covers the technical catalog only.

The guide normalizes application weights after each answer. Hand-set priors and log likelihood weights represent relative support and have no calibration against customers. Specific clues such as remote commands can overturn an earlier brightness or motion interpretation. Physical constraints and product scoring apply within the selected application. Unresolved UV versus visible brightness prompts a recheck and can end without a recommendation. Within a task, explicit constraints filter options and weighted preferences change the order. Tentative answers follow the corresponding branch and carry half weight in numerical comparisons. The order is a curated recommendation, with no probability, sales commission or live price data. Some tasks have only one suitable example. When a setup rules out the available options, the guide explains the conflict. The guide asks about physical constraints first. It enumerates yes/no completions of the remaining preferences and selects the question that reduces uncertainty about the leading product most. It can stop if the current pick wins at least 85% of those completions, rising to 96% after two or more uncertain clues. These fractions describe the decision rules only. Keep going requests another question where available. Try another approach revisits the job using concrete everyday examples while preserving setup preferences.

Identify a detector switches to the full technical finder. Both modes keep their own answers in memory until restart or page reload.

The application tests cover 32 original scenarios and seven overlapping applications, all binary paths including refinements, and skipped or tentative clues. The lightweight UI test uses a simulated DOM to check continuation, infrared correction, mode switching and undo. Hardware suitability still depends on actual site conditions.

### Additional reading

- [Raspberry Pi camera variants and infrared lighting](https://www.raspberrypi.com/products/camera-module-3/)
- [Reolink on window reflections at night](https://reolink.com/blog/security-cameras-through-behind-window-glass/)
- [FLIR on glass and thermal imaging](https://www.flir.com/discover/home-outdoor/can-thermal-imaging-see-through-walls/)
