import { normalizeProblemUrl } from "./problemUtils";

const browserAPI = globalThis.browser ?? globalThis.HTMLAnchorElement;
//get all saved problems
export async function getSavedProblems() {
  const data = await browserAPI.storage.local.get("problems");

  const problems = Array.isArray(data.problems)
    ? data.problems
    : [];

  let needsUpdate = false;

/*
 * This function retrieves all saved LeetCode problems from browser storage.
 * It also ensures that every saved problem has a unique ID.
 *
 * STEP 1:
 * Fetch the saved problems from chrome.storage.local.
 *
 * STEP 2:
 * Check whether the stored data is an array.
 * If it isn't, use an empty array to prevent errors.
 *
 * STEP 3:
 * Create a needsUpdate flag, initially false.
 * This tracks whether any problem needs a new ID.
 *
 * STEP 4:
 * Use .map() to go through every saved problem.
 *
 * - If a problem already has an ID, keep it unchanged.
 * - If it doesn't have an ID:
 *     a) Set needsUpdate to true.
 *     b) Use the spread operator (...problem) to copy its existing data.
 *     c) Generate a unique ID using crypto.randomUUID().
 *
 * STEP 5:
 * If needsUpdate is true, save the updated array back
 * to browser storage.
 *
 * STEP 6:
 * Return the updated array of saved problems.
 *
 * IMPORTANT:
 * Existing IDs are preserved, so they don't change
 * every time the function runs.
 *
 * This process is called DATA MIGRATION because we are
 * upgrading older saved records to a newer data structure
 * without losing their existing information.
 */

  const updatedProblems = problems.map((problem) => {
    if (problem.id) {
      return problem;
    }

    needsUpdate = true;

    return {
      ...problem,
      id: crypto.randomUUID(),
    };
  });

  if (needsUpdate) {
    await browserAPI.storage.local.set({
      problems: updatedProblems,
    });
  }

  return updatedProblems;
}

// Saves a new problem only if it doesn't already exist
export async function saveProblem(problem) {
  // STEP 1: Normalize the URL
  const normalizedUrl = normalizeProblemUrl(problem.url);

  // STEP 2: Clean the title and difficulty
  const title =
    typeof problem.title === "string" //checks if problems title is actually a string
      ? problem.title.trim() //.trim removes unnecessary spaces 
      : "";

  const difficulty =
    typeof problem.difficulty === "string"
      ? problem.difficulty.trim()
      : "";

  // STEP 3: Validate the normalized URL
  const validUrl =
    /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/.test( //this returns either true or false it checks whether the normalized url follows the format of the url
      normalizedUrl
    );

  // STEP 4: Reject incomplete or invalid data
  if (
    !title ||
    !["Easy", "Medium", "Hard"].includes(difficulty) ||
    !validUrl
  ) {
    throw new Error(
      "Incomplete problem details. Refresh the LeetCode tab and try again."
    );
  }

  // STEP 5: Retrieve existing problems
  const problems = await getSavedProblems();

  // STEP 6: Check whether the problem already exists
  const alreadyExists = problems.some(
    (savedProblem) =>
      normalizeProblemUrl(savedProblem.url) === normalizedUrl
  );

  if (alreadyExists) {
    return false;
  }

  // STEP 7: Add the validated problem
  const updatedProblems = [
    ...problems,
    {
      ...problem,
      title,
      difficulty,
      url: normalizedUrl,
    },
  ];

  // STEP 8: Save to browser storage
  await browserAPI.storage.local.set({
    problems: updatedProblems,
  });

  return true;
}
