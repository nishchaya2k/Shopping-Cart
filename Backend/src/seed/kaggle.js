/**
 * Downloads single files from a Kaggle dataset with the official Kaggle CLI,
 * so we never download the whole dataset.
 *
 * Setup (once): pip3 install kaggle, then put your API token in
 * ~/.kaggle/access_token (see the README).
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";

const run = promisify(execFile);

export const checkKaggleCli = async () => {
  try {
    await run("kaggle", ["--version"]);
  } catch {
    throw new Error(
      "The Kaggle CLI is not installed. Run: pip3 install kaggle  (see the README)"
    );
  }
};

/**
 * Downloads one file, e.g. "fashion-dataset/images/1163.jpg", into cacheDir
 * and returns where it was saved. Files already downloaded are reused.
 * Large files come zipped; --unzip takes care of that.
 */
export const downloadFile = async (dataset, filePath, cacheDir) => {
  // The CLI keeps the folder ("fashion-dataset/images/1163.jpg"),
  // older versions save just the file name ("1163.jpg")
  const places = [
    path.join(cacheDir, filePath),
    path.join(cacheDir, path.basename(filePath)),
  ];
  const findIt = async () => {
    for (const place of places) {
      if (await fs.stat(place).catch(() => null)) return place;
    }
    return null;
  };

  const cached = await findIt();
  if (cached) return cached;

  try {
    await run("kaggle", [
      "datasets",
      "download",
      dataset,
      "-f",
      filePath,
      "-p",
      cacheDir,
      "--unzip",
      "--quiet",
      "--force",
    ]);
  } catch (error) {
    const message = `${error.stderr || error.message}`.trim().split("\n").pop();
    const hint = /401|403|unauthori[sz]ed|credentials/i.test(message)
      ? " (check your Kaggle token in ~/.kaggle, see the README)"
      : "";
    throw new Error(`Kaggle download of ${filePath} failed: ${message}${hint}`);
  }

  const saved = await findIt();
  if (!saved) throw new Error(`Kaggle did not save ${filePath}`);
  return saved;
};
