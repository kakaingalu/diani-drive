// Typed event bus (ARCHITECTURE.md). Lower layers emit; UI and audio listen.
type Handler<T> = (payload: T) => void;

export class EventBus<M> {
  private readonly handlers = new Map<keyof M, Array<Handler<never>>>();

  on<K extends keyof M>(type: K, handler: Handler<M[K]>): () => void {
    const list = this.handlers.get(type) ?? [];
    list.push(handler);
    this.handlers.set(type, list);
    return () => {
      const current = this.handlers.get(type);
      if (current) {
        const index = current.indexOf(handler);
        if (index >= 0) current.splice(index, 1);
      }
    };
  }

  emit<K extends keyof M>(type: K, payload: M[K]): void {
    for (const handler of this.handlers.get(type) ?? []) {
      (handler as Handler<M[K]>)(payload);
    }
  }

  clear(): void {
    this.handlers.clear();
  }
}
