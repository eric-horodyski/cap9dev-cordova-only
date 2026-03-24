import React, { useState, useEffect } from 'react';
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonButton, IonItem, IonLabel, IonList, IonText
} from '@ionic/react';
import './Home.css';

// Cordova plugin globals
declare const navigator: any;
declare const window: any;

const Home: React.FC = () => {
  const [results, setResults] = useState<Record<string, string>>({});
  const [lifecycleLog, setLifecycleLog] = useState<string[]>([]);

  const addResult = (key: string, value: string) => {
    setResults(prev => ({ ...prev, [key]: value }));
  };

  const logEvent = (msg: string) => {
    setLifecycleLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);
  };

  useEffect(() => {
    const onDeviceReady = () => logEvent('deviceready');
    const onPause = () => logEvent('pause');
    const onResume = () => logEvent('resume');
    const onBackButton = () => logEvent('backbutton');

    document.addEventListener('deviceready', onDeviceReady);
    document.addEventListener('pause', onPause);
    document.addEventListener('resume', onResume);
    document.addEventListener('backbutton', onBackButton);

    return () => {
      document.removeEventListener('deviceready', onDeviceReady);
      document.removeEventListener('pause', onPause);
      document.removeEventListener('resume', onResume);
      document.removeEventListener('backbutton', onBackButton);
    };
  }, []);

  const takePhoto = () => {
    if (!navigator.camera) {
      addResult('Camera', 'cordova-plugin-camera: navigator.camera not available on web');
      return;
    }
    navigator.camera.getPicture(
      (imageData: string) => addResult('Camera', `Photo taken, data length: ${imageData.length}`),
      (err: string) => addResult('Camera', `Error: ${err}`),
      { quality: 50, destinationType: 0 }
    );
  };

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos: GeolocationPosition) => {
        addResult('Geolocation', `Lat: ${pos.coords.latitude.toFixed(4)}, Lon: ${pos.coords.longitude.toFixed(4)}`);
      },
      (err: GeolocationPositionError) => addResult('Geolocation', `Error: ${err.message}`)
    );
  };

  const checkNetwork = () => {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection) {
      addResult('Network', `Type: ${connection.type ?? connection.effectiveType ?? 'unknown'}`);
    } else {
      addResult('Network', 'cordova-plugin-network-information: navigator.connection not available on web');
    }
  };

  const getDeviceInfo = () => {
    const device = window.device;
    if (device) {
      addResult('Device', `${device.manufacturer} ${device.model} (${device.platform} ${device.version})`);
    } else {
      addResult('Device', 'cordova-plugin-device: window.device not available on web');
    }
  };

  const testFile = () => {
    if (!window.requestFileSystem) {
      addResult('File', 'cordova-plugin-file: requestFileSystem not available on web');
      return;
    }
    window.requestFileSystem(
      window.LocalFileSystem?.PERSISTENT ?? 1,
      0,
      (fs: any) => addResult('File', `FileSystem: ${fs.name}, root: ${fs.root.fullPath}`),
      (err: any) => addResult('File', `Error: ${err.code}`)
    );
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Cordova Only</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Cordova Only</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonList>
          <IonItem>
            <IonButton expand="block" onClick={takePhoto}>Camera (Cordova)</IonButton>
          </IonItem>
          <IonItem>
            <IonButton expand="block" onClick={getLocation}>Geolocation (Cordova)</IonButton>
          </IonItem>
          <IonItem>
            <IonButton expand="block" onClick={checkNetwork}>Network Info (Cordova)</IonButton>
          </IonItem>
          <IonItem>
            <IonButton expand="block" onClick={getDeviceInfo}>Device (Cordova)</IonButton>
          </IonItem>
          <IonItem>
            <IonButton expand="block" onClick={testFile}>File (Cordova)</IonButton>
          </IonItem>
        </IonList>

        <IonList>
          {Object.entries(results).map(([key, value]) => (
            <IonItem key={key}>
              <IonLabel>
                <h2>{key}</h2>
                <IonText color="medium"><p>{value}</p></IonText>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>

        {lifecycleLog.length > 0 && (
          <IonList>
            <IonItem>
              <IonLabel><h2>Cordova Lifecycle Events</h2></IonLabel>
            </IonItem>
            {lifecycleLog.map((entry, i) => (
              <IonItem key={i}>
                <IonText color="medium"><p>{entry}</p></IonText>
              </IonItem>
            ))}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Home;
