import { AccessToken } from 'livekit-server-sdk';
import { config } from '../config';

export class LiveKitService {
  /**
   * Generates a LiveKit JWT token for room participation
   */
  public async generateToken(
    roomName: string,
    participantIdentity: string,
    participantName: string,
    isPublisher: boolean = false
  ): Promise<{ token: string; isDemoMode: boolean }> {
    try {
      if (config.livekitDemoMode) {
        // Return a functional mock token for local demo
        const mockToken = `demo_lk_${Buffer.from(
          JSON.stringify({ roomName, identity: participantIdentity, name: participantName, isPublisher, ts: Date.now() })
        ).toString('base64')}`;
        return { token: mockToken, isDemoMode: true };
      }

      const at = new AccessToken(config.livekitApiKey, config.livekitApiSecret, {
        identity: participantIdentity,
        name: participantName,
      });

      at.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: isPublisher,
        canSubscribe: true,
      });

      const token = await at.toJwt();

      return {
        token,
        isDemoMode: false,
      };
    } catch (error) {
      console.warn('[LiveKitService] Falling back to demo mode due to error:', error);
      return {
        token: `demo_fallback_${participantIdentity}_${Date.now()}`,
        isDemoMode: true,
      };
    }
  }
}

export const livekitService = new LiveKitService();
