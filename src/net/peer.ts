import type { Role } from './protocol.ts';

const STUN_URL = 'stun:stun.l.google.com:19302';
const GATHER_TIMEOUT_MS = 10_000;

export interface PeerEvents {
  onOpen(channel: RTCDataChannel): void;
  onClose(): void;
  onMessage(data: unknown): void;
  onState(name: string, state: string): void;
}

export interface SelectedPair {
  local: { type: string; address?: string };
  remote: { type: string; address?: string };
  protocol: string;
}

export class Peer {
  readonly pc: RTCPeerConnection;
  private channel: RTCDataChannel | null = null;
  private closed = false;
  private readonly events: PeerEvents;

  private readonly gatherMs: number;

  /** gatherMs：等 STUN 找位址最多幾毫秒（測試頁用 10 秒，遊戲用 3 秒就夠） */
  constructor(role: Role, useStun: boolean, events: PeerEvents, gatherMs = GATHER_TIMEOUT_MS) {
    this.events = events;
    this.gatherMs = gatherMs;
    this.pc = new RTCPeerConnection({ iceServers: useStun ? [{ urls: STUN_URL }] : [] });
    const report = (name: string, state: () => string) => () => {
      if (!this.closed) events.onState(name, state());
    };
    this.pc.addEventListener('iceconnectionstatechange', report('ICE', () => this.pc.iceConnectionState));
    this.pc.addEventListener('connectionstatechange', report('連線', () => this.pc.connectionState));
    this.pc.addEventListener('icecandidateerror', (event) => {
      if (!this.closed) events.onState('STUN 錯誤', `${event.errorCode} ${event.errorText}`);
    });
    if (role === 'host') this.attach(this.pc.createDataChannel('game', { ordered: true }));
    else this.pc.addEventListener('datachannel', (event) => this.attach(event.channel));
  }

  async createOffer(): Promise<RTCSessionDescription> {
    await this.pc.setLocalDescription(await this.pc.createOffer());
    return this.gathered();
  }

  async createAnswer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescription> {
    await this.pc.setRemoteDescription(offer);
    await this.pc.setLocalDescription(await this.pc.createAnswer());
    return this.gathered();
  }

  acceptAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
    return this.pc.setRemoteDescription(answer);
  }

  send(data: string): boolean {
    if (this.channel?.readyState !== 'open') return false;
    this.channel.send(data);
    return true;
  }

  get isOpen(): boolean {
    return this.channel?.readyState === 'open';
  }

  async selectedPair(): Promise<SelectedPair | null> {
    const stats = new Map<string, Record<string, any>>();
    (await this.pc.getStats()).forEach((value, key) => stats.set(key, value));
    const all = [...stats.values()];
    const transport = all.find((s) => s.type === 'transport' && s.selectedCandidatePairId);
    const pair = transport
      ? stats.get(transport.selectedCandidatePairId)
      : all.find((s) => s.type === 'candidate-pair' && s.state === 'succeeded' && (s.selected || s.nominated));
    const local = pair && stats.get(pair.localCandidateId);
    const remote = pair && stats.get(pair.remoteCandidateId);
    if (!local || !remote) return null;
    const side = (c: Record<string, any>) => ({ type: c.candidateType as string, address: c.address ?? c.ip });
    return { local: side(local), remote: side(remote), protocol: local.protocol };
  }

  close(): void {
    this.closed = true;
    this.channel?.close();
    this.pc.close();
  }

  private attach(channel: RTCDataChannel): void {
    this.channel = channel;
    channel.addEventListener('open', () => !this.closed && this.events.onOpen(channel));
    channel.addEventListener('close', () => !this.closed && this.events.onClose());
    channel.addEventListener('message', (event) => !this.closed && this.events.onMessage(event.data));
  }

  /** 等 ICE gathering 完成。STUN 連不上時最多等 gatherMs，用已經找到的 candidate 繼續。 */
  private async gathered(): Promise<RTCSessionDescription> {
    if (this.pc.iceGatheringState !== 'complete') {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          this.events.onState('ICE gathering', '逾時，用目前找到的位址繼續');
          resolve();
        }, this.gatherMs);
        this.pc.addEventListener('icegatheringstatechange', () => {
          if (this.pc.iceGatheringState !== 'complete') return;
          clearTimeout(timer);
          resolve();
        });
      });
    }
    return this.pc.localDescription!;
  }
}
