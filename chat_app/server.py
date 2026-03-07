import socket
from threading import Thread

def Send(client):
    while True:
        msg = input('->')
        msg = msg.encode('utf-8')
        client.send(msg)

def Reception(client):
    while True:
        requete_client = client.recv(1000000)
        requete_client = requete_client.decode('utf-8')
        print(requete_client)
        if not requete_client:
            print("CLOSE")
            break

Host = "127.0.0.1"
Port = 6390

# ✅ J'utilise 'server_socket' au lieu de 'socket'
server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server_socket.bind((Host, Port))
server_socket.listen(1)

client, ip = server_socket.accept()
print("Le client d'ip", ip, "s'est connecte")

envoi = Thread(target=Send, args=[client])
recep = Thread(target=Reception, args=[client])

envoi.start()
recep.start()
recep.join()

client.close()
server_socket.close()