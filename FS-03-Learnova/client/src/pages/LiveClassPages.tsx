import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MessageSquare,
  Users,
  PhoneOff,
  Send,
  Shield,
  Sparkles,
  Info,
} from 'lucide-react';

export const LiveClassRoomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [liveClass, setLiveClass] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);

  // Participant state
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [chatOpen, setChatOpen] = useState(true);
  const [cameraPermissionError, setCameraPermissionError] = useState<string | null>(null);

  // Local media stream reference
  const userVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Initialize Real Camera & Mic on mount
  useEffect(() => {
    let active = true;

    async function initCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 } },
            audio: true,
          });

          if (!active) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }

          mediaStreamRef.current = stream;
          if (userVideoRef.current) {
            userVideoRef.current.srcObject = stream;
          }
          setCameraPermissionError(null);
        }
      } catch (err: any) {
        console.warn('Could not access user camera/microphone:', err);
        setCameraPermissionError(err.message || 'Camera permission denied or camera not found');
      }
    }

    initCamera();

    return () => {
      active = false;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Sync Video Track on Toggle
  useEffect(() => {
    if (mediaStreamRef.current) {
      const videoTracks = mediaStreamRef.current.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = cameraOn;
      });
    }
  }, [cameraOn]);

  // Sync Audio Track on Toggle
  useEffect(() => {
    if (mediaStreamRef.current) {
      const audioTracks = mediaStreamRef.current.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = micOn;
      });
    }
  }, [micOn]);

  // Chat messages
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    api
      .getLiveClassById(id)
      .then((res) => {
        if (res.success && res.liveClass) {
          setLiveClass(res.liveClass);
          setMessages(res.liveClass.chatMessages || []);
        }
      })
      .catch((err) => console.error(err));

    // Join room & generate token
    api
      .joinLiveClass(id)
      .then((res) => {
        if (res.success) {
          setToken(res.token);
          setIsDemoMode(res.isDemoMode);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !id) return;

    setSending(true);
    try {
      const res = await api.sendLiveChatMessage(id, newMessage);
      if (res.success && res.chatMessage) {
        setMessages((prev) => [...prev, res.chatMessage]);
        setNewMessage('');
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleLeaveSession = () => {
    navigate('/live');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-sm font-medium animate-pulse">Connecting to LiveKit Room...</p>
      </div>
    );
  }

  if (!liveClass) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Live class session not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Banner */}
      <div className="h-14 border-b border-slate-800 bg-slate-900/90 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
          <h2 className="text-sm font-bold truncate max-w-sm sm:max-w-md">{liveClass.title}</h2>
          <span className="text-xs text-slate-400">| Room: {liveClass.roomName}</span>
        </div>

        {/* LiveKit Mode Indicator */}
        <div className="flex items-center gap-2">
          {isDemoMode ? (
            <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
              <Info className="w-3 h-3" /> LiveKit Simulation Mode
            </span>
          ) : (
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> LiveKit Cloud Connected
            </span>
          )}
        </div>
      </div>

      {/* Conference Grid & Side Chat */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Main Video Stream Stage */}
        <div className="lg:col-span-8 bg-slate-900 p-4 flex flex-col justify-between">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 items-center justify-center">
            {/* Instructor Speaker Tile */}
            <div className="relative aspect-video bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs bg-brand-600 px-2 py-0.5 rounded-md font-semibold text-white">
                  Instructor (Host)
                </span>
                <span className="text-xs text-slate-400">1080p WebRTC</span>
              </div>

              {/* Avatar placeholder if camera simulation */}
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-600 to-accent-purple flex items-center justify-center text-white text-2xl font-bold mx-auto border-2 border-white/20 shadow-xl">
                  {liveClass.instructor?.firstName?.[0] || 'I'}
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-100">
                  {liveClass.instructor?.firstName} {liveClass.instructor?.lastName}
                </h4>
                <p className="text-[11px] text-slate-400">{liveClass.instructor?.headline || 'Keynote Speaker'}</p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400">
                  <Mic className="w-3.5 h-3.5" /> Speaking
                </span>
              </div>
            </div>

            {/* Current Learner Tile with Real Camera */}
            <div className="relative aspect-video bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between p-4 shadow-lg group">
              {/* Real Video Camera Stream */}
              <video
                ref={userVideoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                  cameraOn && !cameraPermissionError ? 'opacity-100 z-0' : 'opacity-0 -z-10'
                }`}
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md font-semibold text-slate-200 border border-slate-700/60 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${cameraOn ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                  You ({user?.firstName || 'Learner'})
                </span>
                <span className="text-xs text-slate-300 bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded border border-slate-700/60">
                  {cameraOn ? (cameraPermissionError ? 'Camera Off (No Perm)' : 'Live WebCam') : 'Camera Muted'}
                </span>
              </div>

              {/* Fallback Display if camera is off or permission denied */}
              {(!cameraOn || cameraPermissionError) && (
                <div className="relative z-10 text-center my-auto py-2">
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-white text-xl font-bold mx-auto border border-slate-700">
                    {user?.firstName?.[0] || 'U'}
                  </div>
                  <h4 className="mt-2 text-sm font-semibold text-slate-200">
                    {user?.firstName} {user?.lastName}
                  </h4>
                  {cameraPermissionError && (
                    <p className="text-[11px] text-amber-400 mt-1 max-w-xs mx-auto">
                      Note: Camera access was blocked or not detected in browser
                    </p>
                  )}
                </div>
              )}

              <div className="relative z-10 flex items-center justify-between text-xs text-slate-300 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-700/60 w-fit">
                <span className="flex items-center gap-1.5 font-medium">
                  {micOn ? (
                    <>
                      <Mic className="w-3.5 h-3.5 text-emerald-400" /> Mic Active
                    </>
                  ) : (
                    <>
                      <MicOff className="w-3.5 h-3.5 text-red-400" /> Mic Muted
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Floating Control Bar */}
          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-center gap-3">
            <button
              onClick={() => setMicOn(!micOn)}
              className={`p-3 rounded-xl transition ${
                micOn ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-red-600 text-white'
              }`}
              title={micOn ? 'Mute Mic' : 'Unmute Mic'}
            >
              {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>

            <button
              onClick={() => setCameraOn(!cameraOn)}
              className={`p-3 rounded-xl transition ${
                cameraOn ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-red-600 text-white'
              }`}
              title={cameraOn ? 'Stop Camera' : 'Start Camera'}
            >
              {cameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </button>

            <button
              onClick={() => setChatOpen(!chatOpen)}
              className={`p-3 rounded-xl transition ${
                chatOpen ? 'bg-brand-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
              title="Toggle Live Chat"
            >
              <MessageSquare className="w-5 h-5" />
            </button>

            <button
              onClick={handleLeaveSession}
              className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2"
            >
              <PhoneOff className="w-4 h-4" /> Leave Room
            </button>
          </div>
        </div>

        {/* Live Synchronized Chat */}
        {chatOpen && (
          <div className="lg:col-span-4 bg-slate-950 border-l border-slate-800 flex flex-col h-full">
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-4 h-4" /> Class Discussion ({messages.length})
              </h3>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">
                  No messages yet. Send a question to the instructor!
                </p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-brand-400">
                        {m.user?.firstName} {m.user?.lastName}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 bg-slate-900 p-2.5 rounded-lg border border-slate-800/80 leading-relaxed">
                      {m.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Ask or chat with peers..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="p-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-xl transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export const LiveClassCatalogPage: React.FC = () => {
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .getLiveClasses()
      .then((res) => {
        if (res.success && res.liveClasses) {
          setLiveClasses(res.liveClasses);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Interactive Live Classes</h1>
        <p className="text-slate-500 text-sm">
          Connect directly with industry leaders and master concepts with real-time feedback.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-48 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
          ))}
        </div>
      ) : liveClasses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <p className="text-sm text-slate-500">No scheduled live classes found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {liveClasses.map((lc) => (
            <div
              key={lc.id}
              className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-accent-orange bg-orange-50 px-2 py-0.5 rounded">
                    {lc.status}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {new Date(lc.startTime).toLocaleDateString()} at{' '}
                    {new Date(lc.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-lg leading-snug">{lc.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{lc.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs font-bold">
                    {lc.instructor?.firstName?.[0] || 'I'}
                  </div>
                  <span className="text-xs font-medium text-slate-700">
                    {lc.instructor?.firstName} {lc.instructor?.lastName}
                  </span>
                </div>

                <button
                  onClick={() => navigate(`/live/${lc.id}`)}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm"
                >
                  <Video className="w-3.5 h-3.5" /> Join Room
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
