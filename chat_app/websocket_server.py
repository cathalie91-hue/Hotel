import asyncio
import websockets
import socket
import threading
import json
from datetime import datetime

# ================== CONNEXION À VOTRE SERVEUR ==================
try:
    client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    client_socket.connect(('127.0.0.1', 6390))
    print("✅ Connecté au serveur Python (port 6390)")
except:
    print("❌ Impossible de se connecter au serveur. Vérifiez que server.py tourne !")
    exit(1)

# ================== CLIENTS WEBSOCKET ==================
websocket_clients = set()

# ================== STOCKAGE DES MESSAGES ==================
message_history = []  # Sauvegarde les 50 derniers messages

# ================== RECEPTION DES MESSAGES DU SERVEUR ==================
def receive_from_server():
    """Reçoit les messages du serveur socket et les envoie aux clients WebSocket"""
    while True:
        try:
            message = client_socket.recv(1024).decode('utf-8')
            if message:
                print(f"[SERVEUR] {message}")
                
                # Formater le message
                formatted_msg = {
                    'type': 'message',
                    'from': 'Réceptionniste' if 'Réceptionniste' in message else 'Patient',
                    'content': message,
                    'time': datetime.now().strftime('%H:%M')
                }
                
                # Sauvegarder dans l'historique
                message_history.append(formatted_msg)
                if len(message_history) > 50:
                    message_history.pop(0)
                
                # Diffuser à tous les clients WebSocket
                asyncio.run(broadcast_to_websockets(formatted_msg))
        except:
            break

# Démarrer le thread de réception
threading.Thread(target=receive_from_server, daemon=True).start()

# ================== ENVOI VERS LE SERVEUR ==================
def send_to_server(message):
    """Envoie un message au serveur socket Python"""
    try:
        client_socket.send(message.encode('utf-8'))
        return True
    except:
        return False

# ================== WEBSOCKET SERVER ==================
async def broadcast_to_websockets(data):
    """Envoie un message à tous les clients WebSocket"""
    if websocket_clients:
        message = json.dumps(data)
        await asyncio.gather(
            *[client.send(message) for client in websocket_clients],
            return_exceptions=True
        )

async def handle_websocket(websocket):
    """Gère les connexions WebSocket"""
    print(f"[WEBSOCKET] Nouveau client connecté")
    websocket_clients.add(websocket)
    
    try:
        # Envoyer l'historique des messages au nouveau client
        await websocket.send(json.dumps({
            'type': 'history',
            'messages': message_history[-20:]  # Derniers 20 messages
        }))
        
        # Envoyer confirmation
        await websocket.send(json.dumps({
            'type': 'system',
            'content': '✅ Connecté au serveur de communication',
            'time': datetime.now().strftime('%H:%M')
        }))
        
        # Recevoir les messages du navigateur
        async for message in websocket:
            data = json.loads(message)
            
            if data['type'] == 'message':
                # Envoyer à VOTRE serveur Python
                pseudo = data.get('pseudo', 'Patient')
                success = send_to_server(f"{pseudo}: {data['content']}")
                
                if success:
                    # Confirmation au navigateur
                    await websocket.send(json.dumps({
                        'type': 'sent',
                        'content': data['content'],
                        'time': datetime.now().strftime('%H:%M')
                    }))
                
    except websockets.exceptions.ConnectionClosed:
        print("[WEBSOCKET] Client déconnecté")
    finally:
        websocket_clients.remove(websocket)

async def main():
    async with websockets.serve(handle_websocket, "localhost", 8765):
        print("="*50)
        print("🚀 PONT WEBSOCKET DÉMARRÉ")
        print("📡 Connecté à votre serveur: 127.0.0.1:6390")
        print("🌐 Interface web: http://localhost:8766")
        print("="*50)
        await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(main())