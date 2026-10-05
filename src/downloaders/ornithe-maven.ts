import { join } from 'node:path';
import { MappingNotFoundError } from '../utils/errors.js';
import { ensureDir } from '../utils/file-utils.js';
import { logger } from '../utils/logger.js';
import { paths } from '../utils/paths.js';
import { downloadFile, fetchJson } from './http-client.js';

const ORNITHE_META = 'https://meta.ornithemc.net/v3/versions/gen2';
const ORNITHE_MAVEN = 'https://maven.ornithemc.net/releases';

/**
 * Download the latest gen2 Feather build for a Minecraft version.
 * Returns the path to the merged Tiny v2 JAR (official, intermediary, named).
 */
export async function downloadFeatherMappings(minecraftVersion: string): Promise<string> {
  // Meta lists builds newest first, and returns [] for versions Feather doesn't cover
  const builds = await fetchJson<Array<{ version: string }>>(
    `${ORNITHE_META}/feather/${encodeURIComponent(minecraftVersion)}`,
  );
  const featherVersion = builds[0]?.version;
  if (!featherVersion) {
    throw new MappingNotFoundError(
      minecraftVersion,
      'feather',
      `No Feather mappings found for Minecraft ${minecraftVersion} (Feather covers versions up to 1.14.4)`,
    );
  }

  const url = `${ORNITHE_MAVEN}/net/ornithemc/feather-gen2/${featherVersion}/feather-gen2-${featherVersion}-mergedv2.jar`;
  const destination = join(paths.mappings(), `feather-${minecraftVersion}.jar`);
  ensureDir(paths.mappings());

  logger.info(`Downloading Feather mappings ${featherVersion} for Minecraft ${minecraftVersion}`);
  await downloadFile(url, destination);
  return destination;
}
