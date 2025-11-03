import path from 'path';
import autoload from '@fastify/autoload';
import fs from 'fs';
import { FastifyInstance } from 'fastify';

const autoLoadExtensionsApi = (server: FastifyInstance) => {
  const extensionsDir = path.join(__dirname);

  const extensions = fs.readdirSync(extensionsDir);

  for (const extensionName of extensions) {
    const apisDir = path.join(extensionsDir, extensionName, 'apis');

    if (!fs.existsSync(apisDir)) continue;

    server.register(autoload, {
      dir: apisDir,
      routeParams: true,
      dirNameRoutePrefix: true,
      options: {
        prefix: `/v1/extensions/${extensionName}`,
      },
    });
  }
};

export default autoLoadExtensionsApi;
