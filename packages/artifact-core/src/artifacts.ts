import { Publisher, StatePublisher } from "./publisher";
import { DeviceSession } from "./device-session";
import type { ArtifactAdapter } from "./adapter";
import type { DeviceSelector } from "./selectors";
import type { DeviceInfo } from "./types";

/**
 * Artifacts — the PDK entry point (DAT's `Wearables.shared`).
 *
 * Adapters register themselves (WebArtifact at app boot, DATArtifact
 * after Meta registration, MockArtifact in tests); everything else asks
 * this registry for devices and sessions and never sees an adapter type.
 */
class ArtifactsRegistry {
  readonly devices = new StatePublisher<DeviceInfo[]>([]);
  readonly errors = new Publisher<Error>();

  private adapters = new Map<DeviceInfo["id"], ArtifactAdapter>();
  private configured = false;

  configure(): void {
    if (this.configured) throw new Error("Artifacts.configure() called twice");
    this.configured = true;
  }

  register(adapter: ArtifactAdapter): void {
    this.assertConfigured();
    this.adapters.set(adapter.info.id, adapter);
    this.publishDevices();
  }

  unregister(id: DeviceInfo["id"]): void {
    this.adapters.delete(id);
    this.publishDevices();
  }

  createSession(selector: DeviceSelector): DeviceSession {
    this.assertConfigured();
    const info = selector.select(this.devices.value);
    if (!info) throw new Error("No artifact matches the selector");
    const adapter = this.adapters.get(info.id);
    if (!adapter) throw new Error(`Adapter for ${info.id} disappeared`);
    return new DeviceSession(adapter);
  }

  /** Test-only: reset the singleton between test cases. */
  reset(): void {
    this.adapters.clear();
    this.configured = false;
    this.publishDevices();
  }

  private publishDevices(): void {
    this.devices.emit([...this.adapters.values()].map((adapter) => adapter.info));
  }

  private assertConfigured(): void {
    if (!this.configured) {
      throw new Error("Call Artifacts.configure() at app launch first");
    }
  }
}

export const Artifacts = new ArtifactsRegistry();
