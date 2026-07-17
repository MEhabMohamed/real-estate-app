import { execSync } from 'child_process';

try {
  const output = execSync(
    `gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=real-estate-service" --limit=20 --format="value(textPayload)"`,
    { encoding: 'utf8' }
  );
  console.log("Logs:\n", output);
} catch (err) {
  console.error("Failed to read logs:", err.message);
  if (err.stdout) console.log("Stdout:", err.stdout);
  if (err.stderr) console.error("Stderr:", err.stderr);
}
