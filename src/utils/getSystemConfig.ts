import { transformRowsIntoObject } from './transformRowsIntoObject';

export async function getSystemConfig<T extends string>(configNames: T[]) {
  const configs = await transformRowsIntoObject(configNames, 'systemConfig');
  return configs;
}
