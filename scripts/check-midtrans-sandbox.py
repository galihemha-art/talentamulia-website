"""Check webhook reachability and signing only; never create or settle a payment."""
import argparse
import hashlib
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None  # Never forward a signed message to another origin.


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="https://talenta-mulia-hub.lovable.app")
    args = parser.parse_args()
    origin = urllib.parse.urlsplit(args.url)
    allowed = {
        "https://talenta-mulia-hub.lovable.app",
        "https://talentamulia.co.id",
        "https://project--3d9ec9b3-bcb6-448f-8e0f-d4e8bf37a9f6.lovable.app",
        "http://localhost:8080",
    }
    if args.url.rstrip("/") not in allowed or origin.username or origin.password:
        sys.exit("Alamat tidak diizinkan; gunakan alamat proyek tanpa pengalihan.")
    if os.environ.get("MIDTRANS_IS_PRODUCTION") != "false":
        sys.exit("Pemeriksaan hanya berjalan jika MIDTRANS_IS_PRODUCTION=false.")
    # Midtrans signs notifications with the Signature Secret Key when one is configured.
    key = os.environ.get("MIDTRANS_SIGNATURE_KEY", "") or os.environ.get("MIDTRANS_SERVER_KEY", "")
    if not key:
        sys.exit("MIDTRANS_SIGNATURE_KEY / MIDTRANS_SERVER_KEY belum tersedia dalam lingkungan aman.")
    body = {"order_id": "TM-00000000-PROBE", "status_code": "200", "gross_amount": "0.00"}
    endpoint = args.url.rstrip("/") + "/api/public/midtrans-webhook?sandbox_check=1"
    opener = urllib.request.build_opener(NoRedirect())

    def send(signature):
        payload = {**body, "signature_key": signature}
        req = urllib.request.Request(endpoint, data=json.dumps(payload).encode(),
                                     headers={"Content-Type": "application/json"}, method="POST")
        try:
            with opener.open(req, timeout=25) as response:
                return response.status, response.read(4096)
        except urllib.error.HTTPError as error:
            return error.code, b""
        except Exception:
            sys.exit("Pemeriksaan jaringan gagal; tidak ada pembayaran yang dimulai.")

    status, _ = send("0" * 128)
    if status != 403:
        sys.exit(f"Belum lolos: notifikasi bertanda tangan salah menghasilkan HTTP {status}, bukan 403.")
    signature = hashlib.sha512((body["order_id"] + body["status_code"] + body["gross_amount"] + key).encode()).hexdigest()
    status, raw = send(signature)
    try:
        result = json.loads(raw)
    except ValueError:
        result = None
    if status != 200 or result != {"ok": True, "mode": "sandbox", "diagnostic": True, "payment_updated": False}:
        sys.exit(f"Belum lolos: pesan uji tidak mendapat konfirmasi khusus Sandbox (HTTP {status}).")
    print("LULUS: webhook menolak tanda tangan salah dan menerima pesan uji Sandbox; tidak ada pesanan atau pembayaran diubah.")
    print("Ini bukan bukti pengiriman dari Midtrans atau pembayaran selesai. Periksa notifikasi transaksi Sandbox terpisah untuk itu.")


if __name__ == "__main__":
    main()