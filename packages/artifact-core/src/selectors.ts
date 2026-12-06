import type { DeviceInfo } from "./types";

/**
 * Device selectors — DAT's AutoDeviceSelector / SpecificDeviceSelector,
 * reduced to their essence: a strategy for picking one artifact from
 * whatever is currently available.
 */
export interface DeviceSelector {
  select(devices: DeviceInfo[]): DeviceInfo | null;
}

/** Pick the first available artifact, optionally filtered. */
export function autoSelector(filter?: (device: DeviceInfo) => boolean): DeviceSelector {
  return {
    select(devices) {
      const candidates = filter ? devices.filter(filter) : devices;
      return candidates[0] ?? null;
    },
  };
}

/** Pin to one artifact by identifier. */
export function specificSelector(id: DeviceInfo["id"]): DeviceSelector {
  return {
    select(devices) {
      return devices.find((device) => device.id === id) ?? null;
    },
  };
}
