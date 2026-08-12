export const STATUS_VALUES = ["pending", "accepted", "blocked"] as const;

export type Status = (typeof STATUS_VALUES)[number];

export type StatusSnapshot = {
  status: Status;
  paused: boolean;
};

type StatusListener = (snapshot: StatusSnapshot) => void;

export class StatusService {
  private status: Status = "pending";
  private paused = false;
  private readonly listeners = new Set<StatusListener>();
  private readonly interval: ReturnType<typeof setInterval>;

  constructor(intervalMs = 60_000) {
    this.interval = setInterval(() => this.advance(), intervalMs);
  }

  getSnapshot(): StatusSnapshot {
    return { status: this.status, paused: this.paused };
  }

  pause(): StatusSnapshot {
    if (!this.paused) {
      this.paused = true;
      this.notifyListeners();
    }

    return this.getSnapshot();
  }

  resume(): StatusSnapshot {
    if (this.paused) {
      this.paused = false;
      this.notifyListeners();
    }

    return this.getSnapshot();
  }

  subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }

  stop(): void {
    clearInterval(this.interval);
  }

  private advance(): void {
    if (this.paused) {
      return;
    }

    const currentIndex = STATUS_VALUES.indexOf(this.status);
    this.status = STATUS_VALUES[(currentIndex + 1) % STATUS_VALUES.length];
    this.notifyListeners();
  }

  private notifyListeners(): void {
    const snapshot = this.getSnapshot();

    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}
