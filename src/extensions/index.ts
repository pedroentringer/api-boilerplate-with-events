import * as sensattaNewOrderGroupByDeliverySector from './sensatta/webhooks/new-order-group-by-delivery-sector';
import * as sensattaShipmentCanceled from './sensatta/webhooks/shipment-canceled';


export const webhookFunctions = {
  'sensatta': {
    'new-order-group-by-delivery-sector': sensattaNewOrderGroupByDeliverySector,
    'shipment-canceled': sensattaShipmentCanceled,
  },
};