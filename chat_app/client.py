import socket
from threading import Thread

def Send(sock):
    while True:
        msg = input('->')
        msg = msg.encode('utf-8')
        sock.send(msg)

def Reception(sock):
    while True:
        requete_server = sock.recv(500)
        requete_server = requete_server.decode("utf-8")
        print(requete_server)

Host = "127.0.0.1"
Port = 6390

# ✅ J'utilise 'client_socket' au lieu de 'socket'
client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
client_socket.connect((Host, Port))

envoi = Thread(target=Send, args=[client_socket])
recep = Thread(target=Reception, args=[client_socket])

envoi.start()
recep.start()