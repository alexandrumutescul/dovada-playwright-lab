// The placeholder step of the exercises in tests/features/exercises.feature. While a scenario still holds it, the
// scenario is marked fixme and reported as skipped: an empty exercise is not a pass. Replace it in each scenario with
// the exercise's own steps.
import { Given } from '../fixtures/fixtures.js';

Given('the steps of this exercise are still to be written', async ({ $test }) => {
  $test.fixme(
    true,
    'Replace this placeholder with the steps of the exercise from the lab sheet (README.md, section 4).',
  );
});
