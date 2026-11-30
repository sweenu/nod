import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { api, errorMessage } from '../lib/api';
import { LoaderCircle, Mic, MicOff, Phone, PhoneOff } from './icons';
import { Button } from './ui';

type Live = {
  peer: RTCPeerConnection;
  stream: MediaStream;
  audio: HTMLAudioElement;
  callId?: string;
};

const hangUp = (callId: string) =>
  api(`/api/voice/calls/${encodeURIComponent(callId)}`, { method: 'DELETE' }).catch(() => {});

export type CallPhase = 'idle' | 'connecting' | 'live';

function VoiceCallOverlay({ children }: { children: ReactNode }) {
  const [container, setContainer] = useState<HTMLElement>(document.body);
  useLayoutEffect(() => {
    const update = () => {
      const dialogs = document.querySelectorAll<HTMLElement>(
        '.dialog-content[data-state="open"], dialog[open]',
      );
      setContainer(dialogs.item(dialogs.length - 1) ?? document.body);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-state', 'open'],
    });
    return () => observer.disconnect();
  }, []);
  return createPortal(
    <section
      className="voice-call-overlay"
      aria-label="Voice call controls"
      popover="manual"
      ref={(element) => element?.showPopover()}
    >
      {children}
    </section>,
    container,
  );
}

export function VoiceCallButton({
  threadId,
  microphoneId,
  disabled,
  onError,
  onPhase,
}: {
  threadId: string;
  microphoneId?: string;
  disabled: boolean;
  onError(message: string): void;
  onPhase(phase: CallPhase): void;
}) {
  const [phase, setPhase] = useState<CallPhase>('idle');
  const [muted, setMuted] = useState(false);
  const live = useRef<Live | null>(null);
  const attempt = useRef(0);
  useEffect(() => onPhase(phase), [phase, onPhase]);
  useEffect(() => () => onPhase('idle'), [onPhase]);

  function end() {
    const current = live.current;
    live.current = null;
    attempt.current++;
    setPhase('idle');
    setMuted(false);
    if (!current) return;
    current.peer.close();
    for (const track of current.stream.getTracks()) track.stop();
    current.audio.srcObject = null;
    if (current.callId) void hangUp(current.callId);
  }
  useEffect(() => end, []);

  function toggleMute() {
    if (!live.current || phase !== 'live') return;
    const next = !muted;
    for (const track of live.current.stream.getAudioTracks()) track.enabled = !next;
    setMuted(next);
  }

  async function start() {
    onError('');
    setPhase('connecting');
    const mine = ++attempt.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: microphoneId ? { deviceId: { exact: microphoneId } } : true,
      });
      if (attempt.current !== mine) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      const peer = new RTCPeerConnection();
      const audio = new Audio();
      audio.autoplay = true;
      const current: Live = { peer, stream, audio };
      live.current = current;
      peer.ontrack = (event) => {
        audio.srcObject = event.streams[0] ?? new MediaStream([event.track]);
      };
      peer.onconnectionstatechange = () => {
        if (live.current === current && ['failed', 'closed'].includes(peer.connectionState)) {
          end();
          onError('The voice call ended because the connection was lost.');
        }
      };
      for (const track of stream.getTracks()) peer.addTrack(track, stream);
      await peer.setLocalDescription(await peer.createOffer());
      const answer = await api<{ callId: string; sdp: string }>('/api/voice/calls', {
        method: 'POST',
        body: JSON.stringify({
          sdp: peer.localDescription!.sdp,
          threadId,
          language: navigator.language,
        }),
      });
      if (live.current !== current) return void hangUp(answer.callId);
      current.callId = answer.callId;
      await peer.setRemoteDescription({ type: 'answer', sdp: answer.sdp });
      if (live.current !== current) return;
      setPhase('live');
    } catch (cause) {
      if (attempt.current !== mine) return;
      end();
      onError(
        cause instanceof DOMException && cause.name === 'NotAllowedError'
          ? 'Allow microphone access to start a voice call.'
          : errorMessage(cause),
      );
    }
  }

  const calling = phase !== 'idle';
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`call-button${calling ? ' is-calling' : ''}`}
        aria-label="Voice call"
        title={calling ? 'End voice call' : 'Talk with Nod in a live voice call'}
        aria-pressed={calling}
        disabled={disabled && !calling}
        onClick={() => (calling ? end() : void start())}
      >
        {phase === 'connecting' ? (
          <LoaderCircle size={18} className="spin" />
        ) : calling ? (
          <PhoneOff size={18} />
        ) : (
          <Phone size={18} />
        )}
      </Button>
      {calling && (
        <VoiceCallOverlay>
          <div className="voice-call-status" role="status">
            {phase === 'connecting' ? (
              <LoaderCircle size={20} className="spin" />
            ) : (
              <Phone size={20} />
            )}
            <div>
              <strong>{phase === 'connecting' ? 'Connecting…' : 'On a call with Nod'}</strong>
              <span>
                {phase === 'connecting'
                  ? 'Getting your call ready'
                  : muted
                    ? 'Microphone muted'
                    : 'Microphone on'}
              </span>
            </div>
          </div>
          <div className="voice-call-actions">
            <Button
              type="button"
              variant={muted ? 'secondary' : 'outline'}
              className="voice-call-mute"
              aria-label="Mute microphone"
              aria-pressed={muted}
              title={muted ? 'Unmute microphone' : 'Mute microphone'}
              disabled={phase !== 'live'}
              onClick={toggleMute}
            >
              {muted ? <MicOff size={18} /> : <Mic size={18} />}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </Button>
            <Button type="button" variant="destructive" onClick={end}>
              <PhoneOff size={18} />
              <span>Hang up</span>
            </Button>
          </div>
        </VoiceCallOverlay>
      )}
    </>
  );
}
