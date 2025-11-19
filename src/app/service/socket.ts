import io, { Socket } from 'socket.io-client';



export interface SocketServiceCallbacks {
 
}
const SOCKET_URL = /* process.env.REACT_APP_SOCKET_URL || */ 'ws://localhost:4000' 

//||  ''; // Asegúrate que la URL es correcta y accesible

class SocketService implements SocketServiceCallbacks {
  private socket: Socket | null = null;

  onConnectionError?: (error: Error) => void;
  onConnectionSuccess?: () => void;
  onDisconnection?: (reason: string) => void;
  
  connect(token:string): void {

   
    if (!this.socket || !this.socket.connected) {
      console.log('Attempting to connect to WebSocket server...');
      this.socket = io(SOCKET_URL,{
        reconnectionAttempts: 2,
        reconnectionDelay: 3000,
        transports: ['websocket'], // Prefer WebSocket
         auth: {
          token
        } 
      })

      this.socket.on('connect', () => {
        console.log('Socket connected!!:', this.socket?.id);
         if(this.onConnectionSuccess){
          this.onConnectionSuccess()
        }
        
      }); 

      this.socket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
         if(this.onDisconnection){
          this.onDisconnection(reason)
        }
      });

      this.socket.on('connect_error', (error) => {
        if(this.onConnectionError){
          this.onConnectionError(error)
        }
        //console.error('Socket connection error:', error);
      });
 
    } else {
        console.log('Socket already connected or connection attempt in progress.');
    }
  }


 
  disconnect(): void {
    if (this.socket) {
      console.log('Disconnecting socket...');
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(eventName: string, callback: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.on(eventName, callback);
    } else {
      console.warn(`Socket not connected. Cannot listen to event: ${eventName}`);
    }
  }

  off(eventName: string, callback?: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.off(eventName, callback);
    }
  }

  emit(...args:any): void {
    if (this.socket) {
      this.socket.emit(args[0],args[1],args[2]);
    } else {
      console.warn(`Socket not connected. Cannot emit event: ${args[0]}`);
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

const socketService = new SocketService();
export default socketService; 