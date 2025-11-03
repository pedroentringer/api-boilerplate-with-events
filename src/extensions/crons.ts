import * as sensattaUpdateSellers from './sensatta/crons/update-sellers';


export const cronsFunctions = {
  'sensatta': {
    'update-sellers': sensattaUpdateSellers,
  },
};