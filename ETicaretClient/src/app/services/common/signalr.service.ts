import { Inject, Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {

  constructor(@Inject("baseSignalRUrl") private baseSignalRUrl: string) { }

  start(hubUrl: string) {
    hubUrl = this.baseSignalRUrl + hubUrl;
    
      const builder: HubConnectionBuilder = new HubConnectionBuilder();

      const hubConnection: HubConnection = builder //Bağlantı konfigürasyonu yapılır:
        .withUrl(hubUrl) //withUrl: Bağlanılacak adresi ayarlar.
        .withAutomaticReconnect() //İnternet veya sunucu kopmalarında otomatik yeniden bağlanma stratejisini etkinleştirir.
        .build(); //Yapılandırılan ayarlarla HubConnection nesnesini üretir.

      hubConnection.start()
        .then(() => console.log("Connected"))
        .catch(error => setTimeout(() => this.start(hubUrl), 2000));

    hubConnection.onreconnected(connectionId => console.log("Reconnected"));
    hubConnection.onreconnected(error => console.log("Reconnecting"));
    hubConnection.onclose(error => console.log("Close Reconnection"));
    return hubConnection;
  }

  /**
   * Sunucudaki bir SignalR metodunu (Hub üzerindeki metodu) tetiklemek için kullanılır.
   * @param procedureName Sunucuda çağrılacak metodun adı
   * @param message Sunucuya gönderilecek veri/parametre
   */
  invoke(hubUrl: string, procedureName: string, message: any, successCallBack?: (value) => void, errorCallBack?: (error) => void) {
    this.start(hubUrl).invoke(procedureName, message)
      .then(successCallBack)
      .catch(errorCallBack);
  }

  
  //Sunucudan (Hub) istemciye (Client) gönderilen anlık yayınları/mesajları dinlemek için kullanılır.
  on(hubUrl: string, procedureName: string, callBack:(...message : any) => void) {
    this.start(hubUrl).on(procedureName, callBack);
  }

}
