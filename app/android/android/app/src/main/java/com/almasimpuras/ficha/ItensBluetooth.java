package com.almasimpuras.ficha;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.os.Build;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.*;

/** Um pacote por conexão autenticada. Sem descoberta, localização ou serviço em segundo plano. */
@CapacitorPlugin(name="ItensBluetooth", permissions={
    @Permission(alias="conectar",strings={Manifest.permission.BLUETOOTH_CONNECT})
})
@SuppressLint("MissingPermission")
public class ItensBluetooth extends Plugin {
    private static final UUID SERVICO=UUID.fromString("9ad4c90c-90ef-4762-a819-0ce3896f33f5");
    private static final int LIMITE=32768;
    private final ScheduledExecutorService executor=Executors.newScheduledThreadPool(2);
    private volatile Sessao ativa;

    private static class Sessao {
        volatile boolean fechada;
        BluetoothSocket socket;
        BluetoothServerSocket servidor;
        synchronized void fechar(){
            fechada=true;
            try { if(servidor!=null) servidor.close(); } catch(IOException ignored){}
            try { if(socket!=null) socket.close(); } catch(IOException ignored){}
        }
        synchronized void usar(BluetoothSocket s) throws IOException {
            socket=s;
            if(fechada){s.close();throw new IOException();}
        }
        synchronized void usar(BluetoothServerSocket s) throws IOException {
            servidor=s;
            if(fechada){s.close();throw new IOException();}
        }
    }

    private boolean permitido(){
        return Build.VERSION.SDK_INT<31 || getPermissionState("conectar")==PermissionState.GRANTED;
    }
    @PluginMethod public void preparar(PluginCall call){
        if(!permitido()) requestPermissionForAlias("conectar",call,"lista");
        else lista(call);
    }
    private BluetoothAdapter adaptador() throws IOException {
        BluetoothManager m=getContext().getSystemService(BluetoothManager.class);
        BluetoothAdapter a=m==null?null:m.getAdapter();
        if(a==null || !a.isEnabled()) throw new IOException();
        return a;
    }
    @PermissionCallback private void lista(PluginCall call){
        if(!permitido()){call.reject("Permita a conexão com dispositivos próximos.");return;}
        try {
            JSArray nomes=new JSArray();
            for(BluetoothDevice d:adaptador().getBondedDevices()){
                nomes.put(new JSObject().put("nome",d.getName()).put("id",d.getAddress()));
            }
            call.resolve(new JSObject().put("aparelhos",nomes));
        }catch(Exception e){call.reject("Ative o Bluetooth e verifique as permissões do aplicativo.");}
    }
    @PluginMethod public void cancelar(PluginCall call){
        Sessao s=ativa;
        if(s!=null) s.fechar();
        call.resolve();
    }
    @PluginMethod public void transferir(PluginCall call){
        if(!permitido()){call.reject("Autorize o Bluetooth antes de continuar.");return;}
        if(ativa!=null && !ativa.fechada){call.reject("Já há uma entrega em andamento.");return;}
        final Sessao s=new Sessao();
        ativa=s;
        final String id=call.getString("destino"), texto=call.getString("texto");
        final ScheduledFuture<?> fim=executor.schedule(s::fechar,60,TimeUnit.SECONDS);
        executor.execute(()->{
            try {
                BluetoothAdapter a=adaptador();
                JSObject resultado=new JSObject();
                if(id==null){
                    s.usar(a.listenUsingRfcommWithServiceRecord("Almas Impuras",SERVICO));
                    s.usar(s.servidor.accept(60000));
                    BluetoothDevice origem=s.socket.getRemoteDevice();
                    if(origem.getBondState()!=BluetoothDevice.BOND_BONDED)throw new IOException();
                    DataInputStream in=new DataInputStream(s.socket.getInputStream());
                    int n=in.readInt();
                    if(n<1||n>LIMITE)throw new IOException();
                    byte[] bytes=new byte[n];
                    in.readFully(bytes);
                    resultado.put("texto",new String(bytes,StandardCharsets.UTF_8));
                    resultado.put("nome",origem.getName());
                    s.socket.getOutputStream().write(1);
                    s.socket.getOutputStream().flush();
                }else{
                    BluetoothDevice alvo=a.getRemoteDevice(id);
                    if(alvo.getBondState()!=BluetoothDevice.BOND_BONDED || texto==null)throw new IOException();
                    byte[] bytes=texto.getBytes(StandardCharsets.UTF_8);
                    if(bytes.length==0||bytes.length>LIMITE)throw new IOException();
                    s.usar(alvo.createRfcommSocketToServiceRecord(SERVICO));
                    s.socket.connect();
                    DataOutputStream out=new DataOutputStream(s.socket.getOutputStream());
                    out.writeInt(bytes.length);
                    out.write(bytes);
                    out.flush();
                    if(s.socket.getInputStream().read()!=1)throw new IOException();
                }
                call.resolve(resultado);
            }catch(Exception e){
                call.reject("A entrega não terminou. Confira o pareamento e abra Receber no outro celular.");
            }finally{
                fim.cancel(false);
                s.fechar();
            }
        });
    }
    @Override protected void handleOnDestroy(){
        Sessao s=ativa;
        if(s!=null)s.fechar();
        executor.shutdownNow();
    }
}
