/* eslint-disable @typescript-eslint/no-explicit-any */
import prisma from '@/databases/prisma';
import { PrismaClient } from '@prisma/client';

type Options = {
  name?: string;
  value?: string;
};

export async function transformRowsIntoObject<T extends string, R extends { [key in T]: any }>(
  names: T[],
  entity: keyof PrismaClient,
  options?: Options,
): Promise<R> {
  if (!names || !Array.isArray(names) || names.length === 0) {
    return {} as R;
  }

  const { name = 'name', value = 'value' } = options ?? {};

  try {
    const model = prisma[entity] as any;

    const entities = await model.findMany({
      where: {
        [name]: {
          in: names,
        },
      },
    });

    if (!entities || entities.length === 0) {
      return {} as R;
    }

    const converted: R = {} as R;

    for (const config of entities) {
      converted[config[name] as T] = config[value];
    }

    return converted;
  } catch (error) {
    return {} as R;
  }
}
