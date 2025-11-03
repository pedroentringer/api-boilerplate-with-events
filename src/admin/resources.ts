/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

export const getAdminCustomResources = async () => {
  const { ComponentLoader } = await import('adminjs');
  const importExportFeature = await import('@adminjs/import-export');

  const componentLoader = new ComponentLoader();

  const importExport = importExportFeature.default({ componentLoader });

  const pages = {};

  return { componentLoader, pages, features: [importExport] };
};
