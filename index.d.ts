export interface IslandOptions {
  /** Which screen edge the island sticks to. Default: 'top' */
  position?: 'top' | 'bottom';
  /** Distance from the edge in px when idle. Negative values hide it. Default: 12 */
  restOffset?: number;
  /** Distance from the edge in px while showing a message. Default: 12 */
  activeOffset?: number;
  /** Idle width in px. Default: 120 */
  width?: number;
  /** Idle height in px. Default: 34 */
  height?: number;
  /** Width in px while showing a message. Default: 320 */
  expandedWidth?: number;
  /** Height in px while showing a message. Default: 56 */
  expandedHeight?: number;
  /** How long a success/error message stays, in ms. Default: 2500 */
  duration?: number;
  /** Visual style. Default: 'ios' */
  theme?: 'ios' | 'samsung';
}

export interface PromiseMessages {
  loading?: string;
  success?: string;
  error?: string;
}

export interface Island {
  /** Show a spinner with a message. Stays until replaced. */
  loading(message?: string): void;
  /** Show a green tick, then auto-hide. */
  success(message?: string): void;
  /** Show a red cross, then auto-hide. */
  error(message?: string): void;
  /** Show loading, then success or error depending on the promise. */
  promise<T>(task: Promise<T>, messages?: PromiseMessages): Promise<T>;
  /** Collapse the island and clear any waiting messages. */
  hide(): void;
  /** Remove the island from the page. It re-appears on the next call. */
  destroy(): void;
}

export function createIsland(options?: IslandOptions): Island;