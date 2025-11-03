import { AppInfo } from '@prisma/client';
import { AppInfoAPI } from './app-info.create.scheme';

export const formatResponse = (appInfo: AppInfo): AppInfoAPI => ({
  name: appInfo.name,
  version: appInfo.version,
  blurHeight: appInfo.blurHeight,
  notification: {
    type: appInfo.notificationType,
    token: appInfo.notificationToken,
    permission: appInfo.notificationPermission,
  },
  location: {
    permission: appInfo.locationPermission,
    latitude: appInfo.locationLatitude,
    longitude: appInfo.locationLongitude,
    altitude: appInfo.locationAltitude,
  },
  device: {
    device: appInfo.device,
    name: appInfo.deviceName,
    type: appInfo.deviceType,
    model: appInfo.deviceModel,
  },
  os: {
    name: appInfo.osName,
    version: appInfo.osVersion,
  },
  createdAt: appInfo.createdAt,
  updatedAt: appInfo.updatedAt,
});
