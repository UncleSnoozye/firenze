"""Petit serveur local du jeu.

Par defaut il ne repond qu'a ce PC (127.0.0.1). Le bouton « Jouer a deux » du menu l'ouvre au reseau local : il ecoute alors aussi
sur les adresses privees de ce PC (192.168.x.x, 10.x.x.x, 172.16-31.x.x), jamais ailleurs, et n'y sert que les fichiers du jeu.
Les deux pages se parlent par /duo (WebSocket) ; le serveur ne fait que transmettre leurs messages, il n'en garde rien.
"""
import base64, hashlib, http.server, ipaddress, json, os, socket, struct, sys, threading, webbrowser
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PORT = 8768
URL = f'http://localhost:{PORT}/'
PUBLIC = ('/js/', '/vendor/', '/assets/', '/data/')  # ce que l'autre PC a le droit de lire


# ---------------------------------------------------------------- la partie a deux
class Joueur:
    def __init__(self, sock):
        self.s, self.v, self.qui, self.tampon = sock, threading.Lock(), None, b''

    def envoie(self, data, op=1):
        if isinstance(data, str): data = data.encode()
        n = len(data)
        t = bytes([0x80 | op]) + (bytes([n]) if n < 126 else b'\x7e' + struct.pack('!H', n) if n < 65536 else b'\x7f' + struct.pack('!Q', n))
        try:
            with self.v: self.s.sendall(t + data)
        except OSError:
            pass

    def dis(self, **k): self.envoie(json.dumps(k))

    def lis(self, n):
        while len(self.tampon) < n:
            b = self.s.recv(65536)
            if not b: raise ConnectionError
            self.tampon += b
        r, self.tampon = self.tampon[:n], self.tampon[n:]
        return r

    def message(self):
        """Le prochain message (code, octets). Un silence de 12 s declenche un ping, deux silences ferment la liaison."""
        muet = 0
        while len(self.tampon) < 2:
            try:
                b = self.s.recv(65536)
                if not b: raise ConnectionError
                self.tampon += b
            except TimeoutError:
                muet += 1
                if muet > 2: raise ConnectionError
                self.envoie(b'', 9)
        a, b = self.lis(2)
        n = b & 127
        if n == 126: n = struct.unpack('!H', self.lis(2))[0]
        elif n == 127: n = struct.unpack('!Q', self.lis(8))[0]
        if not b & 128 or n > 60000: raise ConnectionError  # un navigateur masque toujours, et nos messages sont petits
        m = self.lis(4)
        d = self.lis(n)
        cle = (m * (n // 4 + 1))[:n]
        return a & 15, (int.from_bytes(d, 'big') ^ int.from_bytes(cle, 'big')).to_bytes(n, 'big') if n else b''


class Salle:
    """Deux places, Jules et Marie. Le premier arrive donne l'heure aux deux."""
    def __init__(self): self.L, self.v = [], threading.Lock()

    def autre(self, j): return next((q for q in self.L if q is not j), None)

    def etat(self):
        for j in self.L: j.dis(s='role', qui=j.qui, maitre=j is self.L[0], deux=len(self.L) == 2)

    def entre(self, j, veut):
        with self.v:
            if len(self.L) > 1: return False
            pris = self.L[0].qui if self.L else None
            j.qui = veut if veut in ('jules', 'marie') and veut != pris else 'marie' if pris == 'jules' else 'jules'
            self.L.append(j)
            self.etat()
            return True

    def sort(self, j):
        with self.v:
            if j in self.L:
                self.L.remove(j)
                self.etat()

    def echange(self):
        with self.v:
            if len(self.L) == 2:
                a, b = self.L
                a.qui, b.qui = b.qui, a.qui
            elif self.L:
                self.L[0].qui = 'marie' if self.L[0].qui == 'jules' else 'jules'
            self.etat()


SALLE = Salle()
LAN = {}  # adresse -> serveur ouvert au reseau local
VERROU = threading.Lock()


def adresses():
    """Adresses privees de ce PC, celle de la connexion principale d'abord. Aucun paquet n'est envoye."""
    L = []
    for cible in ('192.168.255.254', '10.255.255.254', '172.31.255.254', '192.0.2.1'):
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect((cible, 9))
            L.append(s.getsockname()[0])
        except OSError:
            pass
        finally:
            s.close()
    try:
        L += socket.gethostbyname_ex(socket.gethostname())[2]
    except OSError:
        pass
    principale = max(set(L), key=L.count) if L else None
    prive = [ipaddress.ip_network(r) for r in ('192.168.0.0/16', '10.0.0.0/8', '172.16.0.0/12')]
    ok = [a for a in dict.fromkeys(L) if any(ipaddress.ip_address(a) in r for r in prive)]
    return sorted(ok, key=lambda a: a != principale)


def ouvrir_lan(ips=None):
    with VERROU:
        for ip in ips or adresses():
            if ip in LAN: continue
            try:
                s = S((ip, PORT), Invite)
            except OSError:
                continue
            LAN[ip] = s
            threading.Thread(target=s.serve_forever, daemon=True).start()
    return list(LAN)


def fermer_lan():
    with VERROU:
        for s in LAN.values():
            s.shutdown()
            s.server_close()
        LAN.clear()
    for j in list(SALLE.L):
        if j.distant:
            j.dis(s='ferme'); j.envoie(b'', 8); SALLE.sort(j)  # le navigateur raccroche de lui-meme, la place est rendue tout de suite
            try: j.s.shutdown(socket.SHUT_RDWR)
            except OSError: pass


# ---------------------------------------------------------------- les fichiers
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'; timeout = 60  # connexions gardees ouvertes : beaucoup moins d'appels
    distant = False
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp', '.bin': 'application/octet-stream'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()

    def log_message(self, *a): pass

    def hotes(self): return {f'localhost:{PORT}', f'127.0.0.1:{PORT}'}

    def chez_nous(self):
        """La demande vient bien de la page du jeu, pas d'un autre site ouvert dans le navigateur."""
        h, o = self.headers.get('Host', ''), self.headers.get('Origin')
        return h in self.hotes() and (o is None or o == 'http://' + h)

    def json(self, d, code=200):
        b = json.dumps(d).encode()
        self.send_response(code); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def infos(self): return {'hote': not self.distant, 'ouvert': bool(LAN), 'adresses': [f'http://{a}:{PORT}' for a in LAN], 'joueurs': [j.qui for j in SALLE.L]}

    def do_GET(self):
        p = self.path.split('?')[0]
        if p == '/duo': return self.duo()
        if p == '/lan': return self.json(self.infos()) if self.chez_nous() else self.send_error(403)
        super().do_GET()

    def do_POST(self):
        p = self.path.split('?')[0]
        self.close_connection = True
        if self.distant or not self.chez_nous() or self.headers.get('X-Firenze') != '1': return self.send_error(403)
        if p == '/lan/ouvrir': ouvrir_lan()
        elif p == '/lan/fermer': fermer_lan()
        else: return self.send_error(404)
        self.json(self.infos())

    def duo(self):
        cle = self.headers.get('Sec-WebSocket-Key')
        self.close_connection = True
        if not cle or not self.chez_nous(): return self.send_error(403)
        a = base64.b64encode(hashlib.sha1((cle + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()).decode()
        self.wfile.write(f'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {a}\r\n\r\n'.encode())
        self.wfile.flush()
        s = self.connection
        s.settimeout(12); s.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        j = Joueur(s); j.distant = self.distant
        if not SALLE.entre(j, 'marie' if 'qui=marie' in self.path else 'jules' if 'qui=jules' in self.path else ''):
            j.dis(s='plein'); j.envoie(b'', 8); return
        try:
            while True:
                op, d = j.message()
                if op == 8: break
                if op == 9: j.envoie(d, 10)
                elif op in (1, 2):  # texte, ou octets pour les mouvements de la foule
                    if op == 1 and d == b'echange': SALLE.echange()
                    else:
                        q = SALLE.autre(j)
                        if q: q.envoie(d, op)
        except OSError:
            pass
        finally:
            SALLE.sort(j)


class Invite(H):
    """Ce que voit l'autre PC : la page du jeu et ses fichiers, rien d'autre."""
    distant = True

    def hotes(self): return {f'{self.server.server_address[0]}:{PORT}'}

    def permis(self):
        p = self.path.split('?')[0]
        return self.headers.get('Host', '') in self.hotes() and '..' not in p and '%' not in p and '\\' not in p and (p in ('/', '/index.html') or p.startswith(PUBLIC))

    def do_GET(self):
        if self.path.split('?')[0] in ('/duo', '/lan') or self.permis(): super().do_GET()
        else: self.send_error(404)

    def do_HEAD(self):
        if self.permis(): super().do_HEAD()
        else: self.send_error(404)

    def list_directory(self, path): self.send_error(404)


class S(http.server.ThreadingHTTPServer):
    allow_reuse_address = False; request_queue_size = 512; daemon_threads = True  # file d'attente large : le jeu demande des dizaines de fichiers d'un coup
    def handle_error(self, *a): pass


if __name__ == '__main__':
    ouvrir = '--ouvrir' in sys.argv
    try:
        s = S(('127.0.0.1', PORT), H)
    except OSError:
        print('Le jeu est deja lance :', URL)
        if ouvrir: webbrowser.open(URL)
        sys.exit()
    print('Firenze :', URL, ' (fermer cette fenetre pour arreter)')
    if ouvrir: webbrowser.open(URL)
    s.serve_forever()
