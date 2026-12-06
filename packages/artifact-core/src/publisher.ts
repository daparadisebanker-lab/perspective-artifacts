/**
 * Typed pub/sub primitives — the PDK equivalent of DAT's `*Publisher`
 * pattern. Everything observable in the kit (session state, frames,
 * audio chunks, errors) is a Publisher. No polling, no callback flags.
 */

export type Unlisten = () => void;

export class Publisher<T> {
  private readonly listeners = new Set<(value: T) => void>();

  listen(listener: (value: T) => void): Unlisten {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Device-side only. Application code never emits. */
  emit(value: T): void {
    for (const listener of this.listeners) {
      listener(value);
    }
  }
}

/**
 * A publisher with a current value, replayed to new listeners —
 * used for state machines so late subscribers see where things stand.
 */
export class StatePublisher<T> extends Publisher<T> {
  constructor(private currentValue: T) {
    super();
  }

  get value(): T {
    return this.currentValue;
  }

  override listen(listener: (value: T) => void): Unlisten {
    listener(this.currentValue);
    return super.listen(listener);
  }

  override emit(value: T): void {
    if (value === this.currentValue) return;
    this.currentValue = value;
    super.emit(value);
  }

  /** Resolves the first time the state matches. */
  async waitFor(predicate: (value: T) => boolean): Promise<T> {
    if (predicate(this.currentValue)) return this.currentValue;
    return new Promise((resolve) => {
      const unlisten = super.listen((value) => {
        if (predicate(value)) {
          unlisten();
          resolve(value);
        }
      });
    });
  }
}
